"use client";
/* eslint-disable react-hooks/immutability -- اشیای Three.js در useFrame به‌صورت امری تغییر می‌کنند (الگوی استاندارد R3F) */

import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Outlines, useGLTF } from "@react-three/drei";
import { useHero } from "./heroStore";

/**
 * مدل سه‌بعدی پژو ۴۰۵ (public/models/peugeot-405.glb).
 * فایل خام با scripts/optimize-car.mjs سبک‌سازی و به بخش‌های hood / wheel_* / body تقسیم شده است.
 * مدل: «Peugeot 405 GLX 1987» از Mpgs Studios — مجوز CC-BY-4.0.
 */
export const CAR_URL = "/models/peugeot-405.glb";
const ACCENT = "#ee5a17";

/** محور چرخ‌ها در مختصات مدل (+x جلو، +z سمت دیده‌شده) */
const WHEELS = {
  wheel_fl: { x: 1.33, side: 1 as const, front: true },
  wheel_fr: { x: 1.33, side: -1 as const, front: true },
  wheel_rl: { x: -1.26, side: 1 as const, front: false },
  wheel_rr: { x: -1.26, side: -1 as const, front: false },
};
const WY = 0.3; // ارتفاع مرکز چرخ
const WZ = 0.72; // فاصله‌ی مرکز چرخ از محور طولی

class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(private r: number, private h: number, private turns: number) {
    super();
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const a = t * Math.PI * 2 * this.turns;
    return target.set(Math.cos(a) * this.r, t * this.h, Math.sin(a) * this.r);
  }
}

/* ───────────────────────── متریال‌ها ───────────────────────── */
function useMaterials(paint: string) {
  const m = useMemo(
    () => ({
      paint: new THREE.MeshPhysicalMaterial({ color: paint, metalness: 0.6, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 }),
      black: new THREE.MeshStandardMaterial({ color: "#111215", roughness: 0.55, metalness: 0.25 }),
      matte: new THREE.MeshStandardMaterial({ color: "#1b1d22", roughness: 0.85 }),
      rubber: new THREE.MeshStandardMaterial({ color: "#151517", roughness: 0.92 }),
      metal: new THREE.MeshStandardMaterial({ color: "#6a707a", metalness: 0.85, roughness: 0.35 }),
      disc: new THREE.MeshStandardMaterial({ color: "#9ea4ac", metalness: 0.9, roughness: 0.45 }),
      accent: new THREE.MeshStandardMaterial({ color: ACCENT, metalness: 0.35, roughness: 0.35 }),
      battery: new THREE.MeshStandardMaterial({ color: "#23262c", roughness: 0.6 }),
      red: new THREE.MeshStandardMaterial({ color: "#c62828", roughness: 0.4 }),
      yellow: new THREE.MeshStandardMaterial({ color: "#f6c344", roughness: 0.4 }),
      coolant: new THREE.MeshPhysicalMaterial({ color: "#d9f2ea", transparent: true, opacity: 0.75, roughness: 0.15 }),
      well: new THREE.MeshStandardMaterial({ color: "#0c0d10", roughness: 0.9, side: THREE.BackSide }),
    }),
    // متریال‌ها یک‌بار ساخته می‌شوند؛ رنگ بدنه جداگانه به‌روزرسانی می‌شود
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useEffect(() => {
    m.paint.color.set(paint);
  }, [m, paint]);
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  return m;
}

/* ───────────────────────── تعامل ───────────────────────── */
function useInteract() {
  const select = useHero((s) => s.select);
  const hover = useHero((s) => s.hover);
  return useMemo(
    () => ({
      click: (zone: string, sub?: string) => (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (e.delta > 6) return; // درگ بود نه کلیک
        select(zone, sub ?? null);
      },
      over: (id: string) => (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        hover(id);
        document.body.style.cursor = "pointer";
      },
      out: () => {
        hover(null);
        document.body.style.cursor = "";
      },
    }),
    [select, hover],
  );
}

const damp = (cur: number, target: number, lambda: number, dt: number) =>
  THREE.MathUtils.damp(cur, target, lambda, Math.min(dt, 0.05));

function Hot({ on }: { on: boolean }) {
  return on ? <Outlines thickness={0.012} color={ACCENT} screenspace={false} /> : null;
}

/* ───────────────────────── آماده‌سازی GLB ───────────────────────── */
type Part = { meshes: THREE.Mesh[]; box: THREE.Box3 };

function usePreparedCar(paint: THREE.Material) {
  const { scene } = useGLTF(CAR_URL, false, true);
  const parts = useMemo(() => {
    // کوانتیزه‌سازی مقیاس/جابجایی را روی گره‌ها نگه می‌دارد؛ ماتریس جهانی هر مش لازم است
    scene.updateMatrixWorld(true);
    const out: Record<string, Part> = {};
    const lamps: THREE.MeshStandardMaterial[] = [];
    const seen = new Set<THREE.Material>();
    for (const name of ["body", "hood", ...Object.keys(WHEELS)]) {
      const node = scene.getObjectByName(name);
      const meshes: THREE.Mesh[] = [];
      node?.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const mesh = o as THREE.Mesh;
        const mat = mesh.material as THREE.MeshPhysicalMaterial;
        if (!seen.has(mat)) {
          seen.add(mat);
          // انتقال (transmission) پرهزینه است؛ شیشه‌ها با شفافیت ساده رندر می‌شوند
          if (mat.transmission > 0) {
            mat.transmission = 0;
            mat.transparent = true;
            mat.opacity = Math.min(mat.opacity, 0.55);
          }
          if (mat.transparent) mat.depthWrite = false;
          mat.envMapIntensity = 1.2;
          if (mat.name === "Material.001" || mat.name === "Material.005" || mat.name === "WhiteGlass") lamps.push(mat);
        }
        meshes.push(mesh);
      });
      const box = new THREE.Box3();
      meshes.forEach((m) => {
        m.geometry.computeBoundingBox();
        box.union(m.geometry.boundingBox!.clone().applyMatrix4(m.matrixWorld));
      });
      out[name] = { meshes, box };
    }
    lamps.forEach((l) => {
      l.emissive = new THREE.Color("#fff4dc");
      l.emissiveIntensity = 0;
    });
    return { parts: out, lamps };
  }, [scene]);
  const materialFor = (mesh: THREE.Mesh) =>
    (mesh.material as THREE.Material).name === "Car_Paint" ? paint : (mesh.material as THREE.Material);
  return { ...parts, materialFor };
}

function PartMeshes({ part, materialFor, outline }: { part: Part; materialFor: (m: THREE.Mesh) => THREE.Material; outline?: boolean }) {
  return part.meshes.map((mesh) => (
    <mesh
      key={mesh.uuid}
      geometry={mesh.geometry}
      material={materialFor(mesh)}
      matrix={mesh.matrixWorld}
      matrixAutoUpdate={false}
      castShadow
    >
      {outline && <Hot on />}
    </mesh>
  ));
}

/* ───────────────────────── مدل ───────────────────────── */
export function CarModel() {
  const paint = useHero((s) => s.paint);
  const zone = useHero((s) => s.zone);
  const sub = useHero((s) => s.sub);
  const hovered = useHero((s) => s.hovered);
  const setReady = useHero((s) => s.setReady);
  const m = useMaterials(paint);
  const it = useInteract();
  const { parts, lamps, materialFor } = usePreparedCar(m.paint);

  useEffect(() => setReady(), [setReady]);

  // لولای کاپوت: لبه‌ی عقب و بالای کاپوت (نزدیک شیشه جلو)
  const hinge = useMemo(() => {
    const b = parts.hood.box;
    return new THREE.Vector3(b.min.x, b.max.y - 0.01, 0);
  }, [parts]);

  const beamTargets = useMemo(
    () =>
      [1, -1].map((s) => {
        const o = new THREE.Object3D();
        o.position.set(6, 0, s * 0.9);
        return o;
      }),
    [],
  );
  const hood = useRef<THREE.Group>(null);
  const bayLight = useRef<THREE.PointLight>(null);
  const beams = useRef<THREE.Group>(null);

  const engineOpen = zone === "engine";
  const lightsOn = zone === "lights";
  const hot = (id: string) => hovered === id || sub === id;

  useFrame((_, dt) => {
    if (hood.current) hood.current.rotation.z = damp(hood.current.rotation.z, engineOpen ? 0.95 : 0, 4, dt);
    if (bayLight.current) bayLight.current.intensity = damp(bayLight.current.intensity, engineOpen ? 6 : 0, 4, dt);
    for (const l of lamps) l.emissiveIntensity = damp(l.emissiveIntensity, lightsOn ? 3.5 : 0.15, 5, dt);
    if (beams.current) {
      beams.current.children.forEach((c) => {
        const l = c as THREE.SpotLight;
        if (l.isSpotLight) l.intensity = damp(l.intensity, lightsOn ? 40 : 0, 5, dt);
      });
    }
  });

  /** کلیک روی بدنه: بخش بر اساس نقطه‌ی برخورد تعیین می‌شود */
  const zoneAt = (p: THREE.Vector3, mat: THREE.Material): string | null => {
    if (p.x > 1.9 && p.y > 0.5 && p.y < 0.85) return "lights";
    if (mat.name === "Glass" && p.x > 0.15) return "glass";
    if (p.x < -1.85 && p.y < 0.5) return "exhaust";
    if (p.x > 0.95 && p.y > 0.75) return "engine";
    return null;
  };
  const bodyHandlers = {
    onClick: (e: ThreeEvent<MouseEvent>) => {
      const z = zoneAt(e.point, (e.object as THREE.Mesh).material as THREE.Material);
      if (z) it.click(z)(e);
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      const z = zoneAt(e.point, (e.object as THREE.Mesh).material as THREE.Material);
      if (z !== hovered) useHero.getState().hover(z);
      document.body.style.cursor = z ? "pointer" : "";
    },
    onPointerOut: it.out,
  };

  return (
    <group>
      {/* ── بدنه */}
      <group {...bodyHandlers}>
        <PartMeshes part={parts.body} materialFor={materialFor} />
      </group>

      {/* ── کاپوت (حول لولا باز می‌شود) */}
      <group position={hinge.toArray()}>
        <group ref={hood}>
          <group
            position={hinge.clone().negate().toArray()}
            onClick={it.click("engine")}
            onPointerOver={it.over("engine")}
            onPointerOut={it.out}
          >
            <PartMeshes part={parts.hood} materialFor={materialFor} outline={hovered === "engine" && !engineOpen} />
          </group>
        </group>
      </group>

      <EngineBay m={m} it={it} active={engineOpen} hot={hot} />
      <pointLight ref={bayLight} position={[1.5, 1.3, 0]} intensity={0} distance={2.2} color="#fff2e0" />

      {/* ── نور چراغ‌ها */}
      <group ref={beams}>
        {beamTargets.map((t, i) => (
          <primitive key={`t${i}`} object={t} />
        ))}
        {beamTargets.map((t, i) => (
          <spotLight key={i} position={[2.2, 0.66, (i ? -1 : 1) * 0.6]} target={t} angle={0.35} penumbra={0.6} distance={8} intensity={0} color="#e8f1ff" />
        ))}
      </group>

      {/* ── چرخ‌ها */}
      {(Object.keys(WHEELS) as (keyof typeof WHEELS)[]).map((k) => (
        <Wheel
          key={k}
          part={parts[k]}
          materialFor={materialFor}
          {...WHEELS[k]}
          explode={zone === "wheel" && k === "wheel_fl"}
          m={m}
          it={it}
          zone={zone}
          hot={hot}
        />
      ))}
    </group>
  );
}

useGLTF.preload(CAR_URL, false, true);

type M = ReturnType<typeof useMaterials>;
type It = ReturnType<typeof useInteract>;

/* ───────────────────────── موتور ───────────────────────── */
function EngineBay({ m, it, active, hot }: { m: M; it: It; active: boolean; hot: (id: string) => boolean }) {
  const hoses = useMemo(() => {
    const a = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.93, 0.72, 0.38),
      new THREE.Vector3(1.75, 0.76, 0.34),
      new THREE.Vector3(1.6, 0.7, 0.2),
    ]);
    const b = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.93, 0.5, -0.3),
      new THREE.Vector3(1.75, 0.47, -0.18),
      new THREE.Vector3(1.62, 0.52, -0.1),
    ]);
    const intake = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.03, 0.66, 0.26),
      new THREE.Vector3(1.08, 0.75, 0.12),
      new THREE.Vector3(1.16, 0.74, 0.0),
    ]);
    return [a, b, intake].map((c, i) => new THREE.TubeGeometry(c, 24, i === 2 ? 0.045 : 0.028, 12, false));
  }, []);
  useEffect(() => () => hoses.forEach((h) => h.dispose()), [hoses]);

  // قطعات فقط وقتی کاپوت باز است قابل کلیک‌اند
  const bind = (id: string) =>
    active ? { onClick: it.click("engine", id), onPointerOver: it.over(id), onPointerOut: it.out } : {};

  return (
    <group>
      {/* کف محفظه */}
      <mesh material={m.matte} position={[1.43, 0.43, 0]}>
        <boxGeometry args={[1.12, 0.02, 1.22]} />
      </mesh>

      {/* بلوک موتور */}
      <group {...bind("engine-block")}>
        <mesh material={m.metal} position={[1.38, 0.56, 0]}>
          <boxGeometry args={[0.46, 0.24, 0.6]} />
          <Hot on={hot("engine-block")} />
        </mesh>
        <mesh material={m.accent} position={[1.38, 0.71, 0]}>
          <boxGeometry args={[0.36, 0.07, 0.52]} />
        </mesh>
        {[-0.18, -0.06, 0.06, 0.18].map((z) => (
          <mesh key={z} material={m.black} position={[1.38, 0.752, z]}>
            <cylinderGeometry args={[0.026, 0.026, 0.02, 16]} />
          </mesh>
        ))}
        {[-0.18, -0.06, 0.06, 0.18].map((z) => (
          <mesh key={`i${z}`} material={m.metal} position={[1.2, 0.68, z]} rotation={[0, 0, 0.9]}>
            <cylinderGeometry args={[0.025, 0.025, 0.18, 12]} />
          </mesh>
        ))}
      </group>

      {/* درپوش روغن */}
      <mesh material={m.yellow} position={[1.25, 0.762, -0.2]} {...bind("engine-oil")}>
        <cylinderGeometry args={[0.04, 0.04, 0.035, 20]} />
        <Hot on={hot("engine-oil")} />
      </mesh>

      {/* باتری */}
      <group position={[1.74, 0.56, -0.4]} {...bind("battery")}>
        <mesh material={m.battery}>
          <boxGeometry args={[0.24, 0.2, 0.17]} />
          <Hot on={hot("battery")} />
        </mesh>
        <mesh material={m.accent} position={[0, 0.02, 0.0855]}>
          <boxGeometry args={[0.2, 0.05, 0.002]} />
        </mesh>
        <mesh material={m.red} position={[0.07, 0.115, 0.04]}>
          <cylinderGeometry args={[0.018, 0.018, 0.03, 12]} />
        </mesh>
        <mesh material={m.black} position={[-0.07, 0.115, 0.04]}>
          <cylinderGeometry args={[0.018, 0.018, 0.03, 12]} />
        </mesh>
      </group>

      {/* جعبه فیلتر هوا */}
      <group position={[1.03, 0.6, 0.42]} {...bind("air-filter")}>
        <mesh material={m.black}>
          <boxGeometry args={[0.26, 0.14, 0.28]} />
          <Hot on={hot("air-filter")} />
        </mesh>
        <mesh material={m.metal} position={[0, 0.075, 0]}>
          <boxGeometry args={[0.22, 0.01, 0.24]} />
        </mesh>
      </group>

      {/* رادیاتور + مخزن آب */}
      <group {...bind("radiator")}>
        <mesh material={m.matte} position={[1.95, 0.6, 0]}>
          <boxGeometry args={[0.05, 0.3, 1.0]} />
          <Hot on={hot("radiator")} />
        </mesh>
        {Array.from({ length: 12 }).map((_, i) => (
          <mesh key={i} material={m.metal} position={[1.922, 0.6, -0.44 + i * 0.08]}>
            <boxGeometry args={[0.004, 0.27, 0.012]} />
          </mesh>
        ))}
        <mesh material={m.coolant} position={[1.72, 0.58, 0.38]}>
          <boxGeometry args={[0.12, 0.16, 0.12]} />
        </mesh>
        <mesh material={m.black} position={[1.72, 0.675, 0.38]}>
          <cylinderGeometry args={[0.03, 0.03, 0.03, 16]} />
        </mesh>
      </group>

      {hoses.map((g, i) => (
        <mesh key={i} geometry={g} material={m.rubber} />
      ))}
    </group>
  );
}

/* ───────────────────────── چرخ ───────────────────────── */
const springGeo = new THREE.TubeGeometry(new Helix(0.075, 0.38, 6), 160, 0.012, 8, false);

function Wheel({
  part,
  materialFor,
  x,
  side,
  front,
  explode,
  m,
  it,
  zone,
  hot,
}: {
  part: Part;
  materialFor: (m: THREE.Mesh) => THREE.Material;
  x: number;
  side: 1 | -1;
  front: boolean;
  explode?: boolean;
  m: M;
  it: It;
  zone: string | null;
  hot: (id: string) => boolean;
}) {
  const moving = useRef<THREE.Group>(null);
  const inWheel = zone === "wheel";
  const hovered = useHero((s) => s.hovered);
  // مرکز واقعی چرخ از هندسه‌ی مدل
  const c = useMemo(() => part.box.getCenter(new THREE.Vector3()), [part]);

  useFrame((_, dt) => {
    const g = moving.current;
    if (!g) return;
    g.position.z = damp(g.position.z, explode ? side * 0.52 : 0, 3.5, dt);
    if (explode) g.rotation.z += dt * 0.35;
    else g.rotation.z = damp(g.rotation.z, 0, 3, dt);
  });

  const handlers = (id?: string) =>
    inWheel && explode && id
      ? { onClick: it.click("wheel", id), onPointerOver: it.over(id), onPointerOut: it.out }
      : { onClick: it.click("wheel"), onPointerOver: it.over("wheel"), onPointerOut: it.out };

  const wheelHot = (hovered === "wheel" && !inWheel) || (!!explode && hot("tire"));

  return (
    <group position={[c.x || x, c.y || WY, c.z || side * WZ]}>
      <group ref={moving} {...handlers("tire")}>
        <group position={[-c.x, -c.y, -c.z]}>
          <PartMeshes part={part} materialFor={materialFor} outline={wheelHot} />
        </group>
      </group>

      {/* دیسک، کالیپر و کمک‌فنر فقط وقتی چرخ جدا شده دیده می‌شوند */}
      {explode && (
        <>
          <group {...handlers("brakes")}>
            <mesh material={m.disc} position={[0, 0, side * 0.1]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.022, 40]} />
              <Hot on={hot("brakes")} />
            </mesh>
            <mesh material={m.accent} position={[0.09, 0.11, side * 0.104]} rotation={[0, 0, -0.7]}>
              <boxGeometry args={[0.07, 0.12, 0.07]} />
            </mesh>
            <mesh material={m.metal} position={[0, 0, side * 0.116]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.02, 24]} />
            </mesh>
          </group>
          {front && (
            <group position={[0, 0.06, -side * 0.12]} {...handlers("suspension")}>
              <mesh geometry={springGeo} material={m.accent}>
                <Hot on={hot("suspension")} />
              </mesh>
              <mesh material={m.metal} position={[0, 0.2, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 0.42, 12]} />
              </mesh>
            </group>
          )}
          {/* داخل گلگیر */}
          <mesh material={m.well} position={[0, 0.005, -side * 0.08]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 0.26, 32, 1, true, Math.PI - 1.95, 3.9]} />
          </mesh>
        </>
      )}
    </group>
  );
}
