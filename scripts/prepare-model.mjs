/**
 * Bereitet ein Fahrzeugmodell (Dena, Saipa 111 …) für den Hero vor:
 *  - dekodiert Draco, dreht das Modell in das Koordinatensystem des 405 (+x = Front, +z = Fahrerseite)
 *  - backt alle Knoten-Transformationen in die Geometrie
 *  - gruppiert in body / hood / wheel_fl|fr|rl|rr; der einfache Motorraum des Modells entfällt
 *    (der Hero nutzt seinen eigenen, interaktiven Motorraum)
 *  - quantisiert und komprimiert mit EXT_meshopt_compression (kein Draco-Decoder im Browser nötig)
 *
 * Erwartet: Karosserie (+z = Front), Knoten „Hood“, Räder unter „Tire…“-Knoten oder als rim…, tire…, cover…,
 * optional „EngineBay“.
 *
 *  node scripts/prepare-model.mjs <eingabe.glb> <public/models/name.glb>
 */
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { join, prune, quantize, reorder, transformMesh, weld, dedup } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import draco3d from "draco3dgltf";

const [input, output] = process.argv.slice(2);
if (!input || !output) throw new Error("Aufruf: node scripts/prepare-model.mjs <eingabe.glb> <ausgabe.glb>");
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    "draco3d.decoder": await draco3d.createDecoderModule(),
    "meshopt.encoder": MeshoptEncoder,
    "meshopt.decoder": MeshoptDecoder,
  });
const doc = await io.read(input);
const root = doc.getRoot();
const scene = root.listScenes()[0];

// Drehung um +90° um Y: (x, y, z) → (z, y, -x)
const R = [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1];
const mul = (a, b) => {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
};

const isBay = (n) => {
  for (let p = n; p; p = p.getParentNode()) if (p.getName() === "EngineBay") return true;
  return false;
};
const isHood = (n) => n.getName() === "Hood";
const isWheel = (n) => {
  for (let p = n; p; p = p.getParentNode()) if (/^(rim|tire|cover)/i.test(p.getName())) return true;
  return false;
};

const groups = { body: [], hood: [], wheel_fl: [], wheel_fr: [], wheel_rl: [], wheel_rr: [] };
const used = new Set();
for (const node of root.listNodes()) {
  const mesh = node.getMesh();
  if (!mesh || isBay(node)) continue;
  const m = used.has(mesh) ? mesh.clone() : mesh;
  used.add(m);
  transformMesh(m, mul(R, node.getWorldMatrix()));
  let key = "body";
  if (isHood(node)) key = "hood";
  else if (isWheel(node)) {
    let cx = 0, cz = 0, n = 0;
    const pos = m.listPrimitives()[0].getAttribute("POSITION");
    const v = [0, 0, 0];
    for (let i = 0; i < pos.getCount(); i++) { pos.getElement(i, v); cx += v[0]; cz += v[2]; n++; }
    key = `wheel_${cx / n > 0 ? "f" : "r"}${cz / n > 0 ? "l" : "r"}`;
  }
  groups[key].push(m);
}

for (const n of scene.listChildren()) scene.removeChild(n);
for (const node of root.listNodes()) node.dispose();
const car = doc.createNode("car");
scene.addChild(car);
for (const [name, meshes] of Object.entries(groups)) {
  const g = doc.createNode(name);
  car.addChild(g);
  meshes.forEach((mesh, i) => g.addChild(doc.createNode(`${name}_${i}`).setMesh(mesh)));
  console.log(name, meshes.length);
}

await doc.transform(prune(), dedup(), weld(), join({ keepNamed: true }), prune(), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }), reorder({ encoder: MeshoptEncoder }));
for (const e of root.listExtensionsUsed()) if (e.extensionName === "KHR_draco_mesh_compression") e.dispose();
doc.createExtension(ALL_EXTENSIONS.find((E) => E.EXTENSION_NAME === "EXT_meshopt_compression")).setRequired(true).setEncoderOptions({ method: "filter" });
await io.write(output, doc);
console.log("geschrieben:", output);
