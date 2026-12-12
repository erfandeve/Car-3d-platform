"use client";
/* eslint-disable react-hooks/immutability -- اشیای Three.js در useFrame به‌صورت امری تغییر می‌کنند (الگوی استاندارد R3F) */

import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useCarZone, useHero } from "./heroStore";
import { EngineBay, Hot, WheelRig, damp, useHotFn, useInteract, useKit, usePaint } from "./parts";
import type { HeroCar } from "./zones";

/**
 * خودروی سه‌بعدی از فایل GLB (دنا، سایپا ۱۱۱).
 * فایل‌ها با scripts/prepare-model.mjs به دستگاه مختصات هیرو (+x جلو) چرخانده و به بخش‌های
 * body / hood / wheel_* تقسیم شده‌اند. مختصات بخش‌ها (zones.ts) برای خودرویی ۴٫۳ متری نوشته شده؛
 * car.scale آن‌ها را برای خودروهای کوچک‌تر مقیاس می‌کند.
 */
type Part = { meshes: THREE.Mesh[]; box: THREE.Box3 };

const WHEELS = {
  wheel_fl: { side: 1 as const, front: true },
  wheel_fr: { side: -1 as const, front: true },
  wheel_rl: { side: 1 as const, front: false },
  wheel_rr: { side: -1 as const, front: false },
};
const PAINT = "Car paint;";

function usePreparedCar(car: HeroCar, paint: THREE.Material) {
  const { scene } = useGLTF(car.model.url, false, true);
  const prepared = useMemo(() => {
    scene.updateMatrixWorld(true);
    const glass = new THREE.MeshPhysicalMaterial({ name: "HeroGlass", color: "#0c1016", metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false, envMapIntensity: 1.4 });
    const parts: Record<string, Part> = {};
    const lamps: THREE.MeshStandardMaterial[] = [];
    const seen = new Set<THREE.Material>();
    for (const name of ["body", "hood", ...Object.keys(WHEELS)]) {
      const meshes: THREE.Mesh[] = [];
      scene.getObjectByName(name)?.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const mesh = o as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (car.model.glass.includes(mat.name)) mesh.material = glass;
        else if (!seen.has(mat)) {
          seen.add(mat);
          if (mat.transparent) mat.depthWrite = false;
          mat.envMapIntensity = 1.2;
          if (car.model.lamps.includes(mat.name)) lamps.push(mat);
        }
        meshes.push(mesh);
      });
      const box = new THREE.Box3();
      meshes.forEach((m) => {
        m.geometry.computeBoundingBox();
        box.union(m.geometry.boundingBox!.clone().applyMatrix4(m.matrixWorld));
      });
      parts[name] = { meshes, box };
    }
    lamps.forEach((l) => {
      l.emissive = new THREE.Color("#f2f6ff");
      l.emissiveIntensity = 0;
    });
    return { parts, lamps };
  }, [scene, car]);
  const materialFor = (mesh: THREE.Mesh) => ((mesh.material as THREE.Material).name === PAINT ? paint : (mesh.material as THREE.Material));
  return { ...prepared, materialFor };
}

function PartMeshes({ part, materialFor, outline }: { part: Part; materialFor: (m: THREE.Mesh) => THREE.Material; outline?: boolean }) {
  return part.meshes.map((mesh) => (
    <mesh key={mesh.uuid} geometry={mesh.geometry} material={materialFor(mesh)} matrix={mesh.matrixWorld} matrixAutoUpdate={false}>
      {outline && <Hot on />}
    </mesh>
  ));
}

export function GlbCar({ car }: { car: HeroCar }) {
  const id = car.id;
  const zone = useCarZone(id);
  const setReady = useHero((s) => s.setReady);
  const kit = useKit();
  const paint = usePaint(id, { metalness: 0.7, roughness: 0.28, clearcoatRoughness: 0.03 });
  const it = useInteract(id);
  const hot = useHotFn(id);
  const { parts, lamps, materialFor } = usePreparedCar(car, paint);

  useEffect(() => setReady(), [setReady]);

  /**
   * گروه بیرونی صحنه خودروی سمت راست را در جهت z قرینه می‌کند تا رو به خودروی دیگر باشد. اینجا قرینه‌سازی
   * خنثی می‌شود تا پلاک و آرم برعکس نشوند؛ چون بدنه متقارن است، سمت دیده‌شده سمت ‎-z‎ مدل می‌شود.
   */
  const unmirror: [number, number, number] = [1, 1, car.mirror ? -1 : 1];
  const exploded = car.mirror ? "wheel_fr" : "wheel_fl";

  const hinge = useMemo(() => {
    const b = parts.hood.box;
    return new THREE.Vector3(b.min.x, b.max.y - 0.02, 0);
  }, [parts]);
  const front = useMemo(() => parts.body.box.max.x, [parts]);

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

  useFrame((_, dt) => {
    if (hood.current) hood.current.rotation.z = damp(hood.current.rotation.z, engineOpen ? 0.95 : 0, 4, dt);
    if (bayLight.current) bayLight.current.intensity = damp(bayLight.current.intensity, engineOpen ? 6 : 0, 4, dt);
    for (const l of lamps) l.emissiveIntensity = damp(l.emissiveIntensity, lightsOn ? 12 : 0.1, 5, dt);
    beams.current?.children.forEach((c) => {
      const l = c as THREE.SpotLight;
      if (l.isSpotLight) l.intensity = damp(l.intensity, lightsOn ? 40 : 0, 5, dt);
    });
  });

  /** بخش کلیک‌شده از روی نقطه‌ی برخورد روی بدنه (در مختصات مرجعِ مقیاس‌نشده) */
  const [sx, sy] = car.scale;
  const zoneAt = (p: THREE.Vector3, mat: THREE.Material): string | null => {
    const x = p.x / sx;
    const y = p.y / sy;
    if (x > 1.8 && y > 0.5 && y < 0.85) return "lights";
    if (mat.name === "HeroGlass" && x > 0.4 && y > 0.95) return "glass";
    if (x < -2.0 && y < 0.55) return "exhaust";
    if (x > 0.95 && y > 0.75) return "engine";
    return null;
  };
  const local = new THREE.Vector3();
  const hit = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    e.eventObject.parent!.worldToLocal(local.copy(e.point));
    return zoneAt(local, (e.object as THREE.Mesh).material as THREE.Material);
  };

  return (
    <group scale={unmirror}>
      <group
        onClick={(e) => {
          const z = hit(e);
          if (z) it.click(z)(e);
          else it.pick(e);
        }}
        onPointerMove={(e) => {
          e.stopPropagation();
          const z = hit(e);
          const hid = z ? `${id}:${z}` : null;
          if (useHero.getState().hovered !== hid) useHero.getState().hover(hid);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={it.out}
      >
        <PartMeshes part={parts.body} materialFor={materialFor} />
      </group>

      <group position={hinge.toArray()}>
        <group ref={hood}>
          <group position={hinge.clone().negate().toArray()} onClick={it.click("engine")} onPointerOver={it.over("engine")} onPointerOut={it.out}>
            <PartMeshes part={parts.hood} materialFor={materialFor} outline={hot("engine") && !engineOpen} />
          </group>
        </group>
      </group>

      <group scale={car.scale}>
        <EngineBay m={kit} it={it} active={engineOpen} hot={hot} />
      </group>
      <pointLight ref={bayLight} position={[hinge.x + 0.55, 1.3, 0]} intensity={0} distance={2.2} color="#fff2e0" />

      <group ref={beams}>
        {beamTargets.map((t, i) => (
          <primitive key={`t${i}`} object={t} />
        ))}
        {beamTargets.map((t, i) => (
          <spotLight key={i} position={[front, 0.65, (i ? -1 : 1) * 0.55]} target={t} angle={0.35} penumbra={0.6} distance={8} intensity={0} color="#e8f1ff" />
        ))}
      </group>

      {(Object.keys(WHEELS) as (keyof typeof WHEELS)[]).map((k) => {
        const c = parts[k].box.getCenter(new THREE.Vector3());
        return (
          <WheelRig key={k} center={[c.x, c.y, c.z]} {...WHEELS[k]} explode={zone === "wheel" && k === exploded} zone={zone} m={kit} it={it} hot={hot}>
            {(outline) => (
              <group position={[-c.x, -c.y, -c.z]}>
                <PartMeshes part={parts[k]} materialFor={materialFor} outline={outline} />
              </group>
            )}
          </WheelRig>
        );
      })}
    </group>
  );
}
