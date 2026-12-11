"use client";

/**
 * قطعات مشترک دو خودروی هیرو: متریال‌ها، تعامل، محفظه‌ی موتور و چرخ قابل جدا شدن.
 */
import * as THREE from "three";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import { useHero } from "./heroStore";
import type { CarId, Vec3 } from "./zones";

export const ACCENT = "#ee5a17";

export class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(private r: number, private h: number, private turns: number) {
    super();
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const a = t * Math.PI * 2 * this.turns;
    return target.set(Math.cos(a) * this.r, t * this.h, Math.sin(a) * this.r);
  }
}

export const damp = (cur: number, target: number, lambda: number, dt: number) =>
  THREE.MathUtils.damp(cur, target, lambda, Math.min(dt, 0.05));

export function Hot({ on }: { on: boolean }) {
  return on ? <Outlines thickness={0.012} color={ACCENT} screenspace={false} /> : null;
}

/* ───────────────────────── متریال‌ها ───────────────────────── */
export function useKit() {
  const m = useMemo(
    () => ({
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
    [],
  );
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  return m;
}
export type Kit = ReturnType<typeof useKit>;

/** رنگ بدنه‌ی هر خودرو جداگانه از استور خوانده می‌شود */
export function usePaint(car: CarId, opts: THREE.MeshPhysicalMaterialParameters) {
  const color = useHero((s) => s.paints[car]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.05, ...opts }), []);
  useEffect(() => {
    mat.color.set(color);
  }, [mat, color]);
  useEffect(() => () => mat.dispose(), [mat]);
  return mat;
}

/* ───────────────────────── تعامل ───────────────────────── */
export function useInteract(car: CarId) {
  const select = useHero((s) => s.select);
  const hover = useHero((s) => s.hover);
  const setCar = useHero((s) => s.setCar);
  return useMemo(
    () => ({
      car,
      click: (zone: string, sub?: string) => (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (e.delta > 6) return; // درگ بود نه کلیک
        select(zone, sub ?? null, car);
      },
      /** کلیک روی بدنه: فقط همین خودرو را فعال می‌کند */
      pick: (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        setCar(car);
      },
      over: (id: string) => (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        hover(`${car}:${id}`);
        document.body.style.cursor = "pointer";
      },
      out: () => {
        hover(null);
        document.body.style.cursor = "";
      },
    }),
    [car, select, hover, setCar],
  );
}
export type It = ReturnType<typeof useInteract>;

/** آیا یک قطعه برجسته (hover یا انتخاب‌شده) است */
export function useHotFn(car: CarId) {
  const hovered = useHero((s) => s.hovered);
  const sub = useHero((s) => (s.car === car ? s.sub : null));
  return (id: string) => hovered === `${car}:${id}` || sub === id;
}

/* ───────────────────────── موتور ───────────────────────── */
export function EngineBay({ m, it, active, hot }: { m: Kit; it: It; active: boolean; hot: (id: string) => boolean }) {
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

/**
 * چرخ با قابلیت جدا شدن: نمای چرخ (children) حول مرکز می‌چرخد و بیرون می‌آید؛
 * دیسک، کالیپر و کمک‌فنر فقط در حالت جدا شده نمایش داده می‌شوند.
 */
export function WheelRig({
  center,
  side,
  front,
  explode,
  zone,
  m,
  it,
  hot,
  children,
}: {
  center: Vec3;
  side: 1 | -1;
  front: boolean;
  explode: boolean;
  zone: string | null;
  m: Kit;
  it: It;
  hot: (id: string) => boolean;
  children: (outline: boolean) => ReactNode;
}) {
  const moving = useRef<THREE.Group>(null);
  const inWheel = zone === "wheel";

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

  const outline = (hot("wheel") && !inWheel) || (explode && hot("tire"));

  return (
    <group position={center}>
      <group ref={moving} {...handlers("tire")}>
        {children(outline)}
      </group>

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
          <mesh material={m.well} position={[0, 0.005, -side * 0.08]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 0.26, 32, 1, true, Math.PI - 1.95, 3.9]} />
          </mesh>
        </>
      )}
    </group>
  );
}
