/**
 * Turns the raw Sketchfab Peugeot 405 GLB (≈115 MB, 3.9M triangles) into a
 * web-ready hero model:
 *  - bakes the Z-up Sketchfab transform into Y-up, front = +X, ground = y 0
 *  - welds + simplifies with meshoptimizer
 *  - splits the merged-by-material meshes into named, animatable parts
 *    (hood, wheel_fl / wheel_fr / wheel_rl / wheel_rr, body)
 *  - joins by material, quantizes and meshopt-compresses
 *
 * Usage: node scripts/optimize-car.mjs <input.glb> [output.glb]
 */
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import {
  compactPrimitive,
  dedup,
  join,
  prune,
  quantize,
  reorder,
  simplify,
  weld,
} from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from "meshoptimizer";

const [input, output = "public/models/peugeot-405.glb"] = process.argv.slice(2);
if (!input) throw new Error("usage: node scripts/optimize-car.mjs <input.glb> [output.glb]");

const RATIO = Number(process.env.RATIO ?? 0.07);
const ERROR = Number(process.env.ERROR ?? 0.0006);
const GROUND = 0.92; // lowest tyre point in source units

// Wheel axes in the final frame (front = +x).
export const WHEELS = {
  wheel_fl: [1.33, 0.3, 1],
  wheel_fr: [1.33, 0.3, -1],
  wheel_rl: [-1.26, 0.3, 1],
  wheel_rr: [-1.26, 0.3, -1],
};
const WHEEL_R = 0.318;
const WHEEL_INNER_Z = 0.5;

// Hood: the outer skin + its black inner liner. The crown height falls roughly
// linearly from y≈0.99 at the windscreen (x≈1.0) to y≈0.83 at the nose (x≈1.85);
// the liner sits ~3 cm below it, the shut lines are at |z|≈0.71.
const hoodTop = (x) => 0.99 - (x - 1.0) * 0.2;
const HOOD = { xMin: 0.9, xMinLiner: 1.0, xMax: 1.9, yMin: 0.78, zMax: 0.705, below: 0.075, above: 0.04 };

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
await MeshoptSimplifier.ready;

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });

const doc = await io.read(input);
const root = doc.getRoot();
const scene = root.listScenes()[0];
const buffer = root.listBuffers()[0];

// 1. Bake Sketchfab Z-up → three.js Y-up, flip so the nose points at +x.
//    (x, y, z) → (-x, z + GROUND, y)   — a proper rotation, winding preserved.
const seen = new Set();
for (const mesh of root.listMeshes()) {
  for (const prim of mesh.listPrimitives()) {
    for (const sem of ["POSITION", "NORMAL"]) {
      const acc = prim.getAttribute(sem);
      if (!acc || seen.has(acc)) continue;
      seen.add(acc);
      const a = acc.getArray();
      for (let i = 0; i < a.length; i += 3) {
        const x = a[i], y = a[i + 1], z = a[i + 2];
        a[i] = -x;
        a[i + 1] = sem === "POSITION" ? z + GROUND : z;
        a[i + 2] = y;
      }
      acc.setArray(a);
    }
  }
}
for (const node of root.listNodes()) node.setMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

// 2. Clean + simplify.
await doc.transform(
  dedup(),
  weld(),
  simplify({ simplifier: MeshoptSimplifier, ratio: RATIO, error: ERROR }),
);

// 3. Split triangles into parts.
const paintName = "Car_Paint";
const skipWheel = new Set(["Car_Paint", "Glass", "RedGlass", "WhiteGlass"]);
function classify(mat, cx, cy, cz) {
  const skin = mat === paintName, liner = mat === "Car_Textured_Rough_Plastic";
  if (
    (skin || liner) &&
    cx > (skin ? HOOD.xMin : HOOD.xMinLiner) && cx < HOOD.xMax && cy > HOOD.yMin &&
    Math.abs(cz) < HOOD.zMax &&
    cy - hoodTop(cx) > -HOOD.below && cy - hoodTop(cx) < HOOD.above
  )
    return "hood";
  if (!skipWheel.has(mat) && Math.abs(cz) > WHEEL_INNER_Z) {
    for (const [name, [wx, wy, side]] of Object.entries(WHEELS)) {
      if (Math.sign(cz) !== side) continue;
      if (Math.hypot(cx - wx, cy - wy) < WHEEL_R) return name;
    }
  }
  return "body";
}

const parts = new Map(); // name -> Mesh
const partMesh = (name) => {
  if (!parts.has(name)) parts.set(name, doc.createMesh(name));
  return parts.get(name);
};

for (const mesh of root.listMeshes()) {
  for (const prim of mesh.listPrimitives()) {
    const mat = prim.getMaterial()?.getName() ?? "";
    const pos = prim.getAttribute("POSITION").getArray();
    const idx = prim.getIndices().getArray();
    const buckets = new Map();
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const cx = (pos[a] + pos[b] + pos[c]) / 3;
      const cy = (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 3;
      const cz = (pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3;
      const k = classify(mat, cx, cy, cz);
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(idx[t], idx[t + 1], idx[t + 2]);
    }
    for (const [k, list] of buckets) {
      const p = prim.clone();
      const ia = doc.createAccessor().setType("SCALAR").setBuffer(buffer)
        .setArray(list.length > 65535 ? new Uint32Array(list) : new Uint32Array(list));
      p.setIndices(ia);
      compactPrimitive(p);
      partMesh(k).addPrimitive(p);
    }
  }
}

// Replace the scene graph with one node per part.
for (const n of scene.listChildren()) scene.removeChild(n);
for (const node of root.listNodes()) node.dispose();
for (const mesh of root.listMeshes()) if (![...parts.values()].includes(mesh)) mesh.dispose();
const car = doc.createNode("peugeot_405");
scene.addChild(car);
for (const [name, mesh] of parts) car.addChild(doc.createNode(name).setMesh(mesh));

await doc.transform(
  prune(),
  join({ keepNamed: true }),
  weld(),
  prune(),
  quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }),
  reorder({ encoder: MeshoptEncoder }),
);

doc.createExtension(ALL_EXTENSIONS.find((E) => E.EXTENSION_NAME === "EXT_meshopt_compression"))
  .setRequired(true)
  .setEncoderOptions({ method: "filter" });

await io.write(output, doc);

let tris = 0;
for (const [name, mesh] of parts) {
  let t = 0;
  for (const p of mesh.listPrimitives()) t += p.getIndices().getCount() / 3;
  tris += t;
  console.log(name.padEnd(10), String(t).padStart(8), "tris", mesh.listPrimitives().length, "prims");
}
console.log("total", tris, "→", output);
