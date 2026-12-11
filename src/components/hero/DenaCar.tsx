"use client";
/* eslint-disable react-hooks/immutability -- اشیای Three.js در useFrame به‌صورت امری تغییر می‌کنند (الگوی استاندارد R3F) */

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useCarZone, useHero } from "./heroStore";
import { EngineBay, WheelRig, damp, useHotFn, useInteract, useKit, usePaint } from "./parts";
import { PartMeshes, type Part } from "./Car405";

/**
 * مدل سه‌بعدی دنا (public/models/dena.glb).
 * فایل با scripts/prepare-dena.mjs به دستگاه مختصات ۴۰۵ (+x جلو) چرخانده و به بخش‌های
 * body / hood / wheel_* تقسیم شده است.
 */
export const DENA_URL = "/models/dena.glb";
const CAR = "dena" as const;

/**
 * گروه بیرونی صحنه این خودرو را در جهت z قرینه می‌کند تا رو به ۴۰۵ باشد. اینجا قرینه‌سازی خنثی می‌شود
 * تا پلاک و آرم برعکس نشوند؛ چون بدنه متقارن است، سمت دیده‌شده همان سمت ‎-z‎ مدل است.
 */
const UNMIRROR: [number, number, number] = [1, 1, -1];

const WHEELS = {
  wheel_fl: { side: 1 as const, front: true },
  wheel_fr: { side: -1 as const, front: true },
  wheel_rl: { side: 1 as const, front: false },
  wheel_rr: { side: -1 as const, front: false },
};
/** چرخی که رو به بیننده است و در بخش «چرخ و ترمز» بیرون کشیده می‌شود */
const EXPLODED = "wheel_fr";
const LAMPS = ["Car light emitter cold", "Material.001", "Material.011"];

function usePreparedDena(paint: THREE.Material) {
  const { scene } = useGLTF(DENA_URL, false, true);
  const prepared = useMemo(() => {
    scene.updateMatrixWorld(true);
    const glass = new THREE.MeshPhysicalMaterial({ name: "DenaGlass", color: "#0c1016", metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false, envMapIntensity: 1.4 });
    const parts: Record<string, Part> = {};
    const lamps: THREE.MeshStandardMaterial[] = [];
    const seen = new Set<THREE.Material>();
    for (const name of ["body", "hood", ...Object.keys(WHEELS)]) {
      const meshes: THREE.Mesh[] = [];
      scene.getObjectByName(name)?.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const mesh = o as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat.name === "Glass.001") mesh.material = glass;
        else if (!seen.has(mat)) {
          seen.add(mat);
          if (mat.transparent) mat.depthWrite = false;
          mat.envMapIntensity = 1.2;
          if (LAMPS.includes(mat.name)) lamps.push(mat);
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
  }, [scene]);
  const materialFor = (mesh: THREE.Mesh) =>
    (mesh.material as THREE.Material).name === "Car paint;" ? paint : (mesh.material as THREE.Material);
  return { ...prepared, materialFor };
}

export function DenaCar() {
  const zone = useCarZone(CAR);
  const kit = useKit();
  const paint = usePaint(CAR, { metalness: 0.7, roughness: 0.28, clearcoatRoughness: 0.03 });
  const it = useInteract(CAR);
  const hot = useHotFn(CAR);
  const { parts, lamps, materialFor } = usePreparedDena(paint);

  // لولای کاپوت: لبه‌ی عقب و بالای کاپوت (نزدیک شیشه جلو)
  const hinge = useMemo(() => {
    const b = parts.hood.box;
    return new THREE.Vector3(b.min.x, b.max.y - 0.02, 0);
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

  useFrame((_, dt) => {
    if (hood.current) hood.current.rotation.z = damp(hood.current.rotation.z, engineOpen ? 0.95 : 0, 4, dt);
    if (bayLight.current) bayLight.current.intensity = damp(bayLight.current.intensity, engineOpen ? 6 : 0, 4, dt);
    for (const l of lamps) l.emissiveIntensity = damp(l.emissiveIntensity, lightsOn ? 12 : 0.1, 5, dt);
    beams.current?.children.forEach((c) => {
      const l = c as THREE.SpotLight;
      if (l.isSpotLight) l.intensity = damp(l.intensity, lightsOn ? 40 : 0, 5, dt);
    });
  });

  /** بخش کلیک‌شده از روی نقطه‌ی برخورد روی بدنه تعیین می‌شود */
  const zoneAt = (p: THREE.Vector3, mat: THREE.Material): string | null => {
    if (p.x > 1.8 && p.y > 0.58 && p.y < 0.85) return "lights";
    if (mat.name === "DenaGlass" && p.x > 0.4 && p.y > 0.95) return "glass";
    if (p.x < -2.0 && p.y < 0.55) return "exhaust";
    if (p.x > 0.95 && p.y > 0.75) return "engine";
    return null;
  };
  const local = new THREE.Vector3();
  const hit = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    e.eventObject.parent!.worldToLocal(local.copy(e.point));
    return zoneAt(local, (e.object as THREE.Mesh).material as THREE.Material);
  };

  return (
    <group scale={UNMIRROR}>
      <group
        onClick={(e) => {
          const z = hit(e);
          if (z) it.click(z)(e);
          else it.pick(e);
        }}
        onPointerMove={(e) => {
          e.stopPropagation();
          const z = hit(e);
          const id = z ? `${CAR}:${z}` : null;
          if (useHero.getState().hovered !== id) useHero.getState().hover(id);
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

      <EngineBay m={kit} it={it} active={engineOpen} hot={hot} />
      <pointLight ref={bayLight} position={[1.5, 1.3, 0]} intensity={0} distance={2.2} color="#fff2e0" />

      <group ref={beams}>
        {beamTargets.map((t, i) => (
          <primitive key={`t${i}`} object={t} />
        ))}
        {beamTargets.map((t, i) => (
          <spotLight key={i} position={[2.3, 0.72, (i ? -1 : 1) * 0.6]} target={t} angle={0.35} penumbra={0.6} distance={8} intensity={0} color="#e8f1ff" />
        ))}
      </group>

      {(Object.keys(WHEELS) as (keyof typeof WHEELS)[]).map((k) => {
        const c = parts[k].box.getCenter(new THREE.Vector3());
        return (
          <WheelRig key={k} center={[c.x, c.y, c.z]} {...WHEELS[k]} explode={zone === "wheel" && k === EXPLODED} zone={zone} m={kit} it={it} hot={hot}>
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

useGLTF.preload(DENA_URL, false, true);
