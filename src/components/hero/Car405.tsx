"use client";
/* eslint-disable react-hooks/immutability -- اشیای Three.js در useFrame به‌صورت امری تغییر می‌کنند (الگوی استاندارد R3F) */

import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useCarZone, useHero } from "./heroStore";
import { EngineBay, Hot, WheelRig, damp, useHotFn, useInteract, useKit, usePaint } from "./parts";

/**
 * مدل سه‌بعدی پژو ۴۰۵ (public/models/peugeot-405.glb).
 * فایل خام با scripts/optimize-car.mjs سبک‌سازی و به بخش‌های hood / wheel_* / body تقسیم شده است.
 * مدل: «Peugeot 405 GLX 1987» از Mpgs Studios — مجوز CC-BY-4.0.
 */
export const CAR_URL = "/models/peugeot-405.glb";
const CAR = "peugeot-405" as const;

const WHEELS = {
  wheel_fl: { side: 1 as const, front: true },
  wheel_fr: { side: -1 as const, front: true },
  wheel_rl: { side: 1 as const, front: false },
  wheel_rr: { side: -1 as const, front: false },
};

export type Part = { meshes: THREE.Mesh[]; box: THREE.Box3 };

function usePreparedCar(paint: THREE.Material) {
  const { scene } = useGLTF(CAR_URL, false, true);
  const prepared = useMemo(() => {
    // کوانتیزه‌سازی مقیاس/جابجایی را روی گره‌ها نگه می‌دارد؛ ماتریس جهانی هر مش لازم است
    scene.updateMatrixWorld(true);
    const parts: Record<string, Part> = {};
    const lamps: THREE.MeshStandardMaterial[] = [];
    const seen = new Set<THREE.Material>();
    for (const name of ["body", "hood", ...Object.keys(WHEELS)]) {
      const meshes: THREE.Mesh[] = [];
      scene.getObjectByName(name)?.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const mesh = o as THREE.Mesh;
        const mat = mesh.material as THREE.MeshPhysicalMaterial;
        if (!seen.has(mat)) {
          seen.add(mat);
          // transmission پرهزینه است؛ شیشه‌ها با شفافیت ساده رندر می‌شوند
          if (mat.transmission > 0) {
            mat.transmission = 0;
            mat.transparent = true;
            mat.opacity = Math.min(mat.opacity, 0.55);
          }
          if (mat.transparent) mat.depthWrite = false;
          mat.envMapIntensity = 1.2;
          if (["Material.001", "Material.005", "WhiteGlass"].includes(mat.name)) lamps.push(mat);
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
      l.emissive = new THREE.Color("#fff4dc");
      l.emissiveIntensity = 0;
    });
    return { parts, lamps };
  }, [scene]);
  const materialFor = (mesh: THREE.Mesh) =>
    (mesh.material as THREE.Material).name === "Car_Paint" ? paint : (mesh.material as THREE.Material);
  return { ...prepared, materialFor };
}

export function PartMeshes({ part, materialFor, outline }: { part: Part; materialFor: (m: THREE.Mesh) => THREE.Material; outline?: boolean }) {
  return part.meshes.map((mesh) => (
    <mesh key={mesh.uuid} geometry={mesh.geometry} material={materialFor(mesh)} matrix={mesh.matrixWorld} matrixAutoUpdate={false}>
      {outline && <Hot on />}
    </mesh>
  ));
}

export function Car405() {
  const zone = useCarZone(CAR);
  const setReady = useHero((s) => s.setReady);
  const kit = useKit();
  const paint = usePaint(CAR, { metalness: 0.6, roughness: 0.3, clearcoatRoughness: 0.04 });
  const it = useInteract(CAR);
  const hot = useHotFn(CAR);
  const { parts, lamps, materialFor } = usePreparedCar(paint);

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

  useFrame((_, dt) => {
    if (hood.current) hood.current.rotation.z = damp(hood.current.rotation.z, engineOpen ? 0.95 : 0, 4, dt);
    if (bayLight.current) bayLight.current.intensity = damp(bayLight.current.intensity, engineOpen ? 6 : 0, 4, dt);
    for (const l of lamps) l.emissiveIntensity = damp(l.emissiveIntensity, lightsOn ? 3.5 : 0.15, 5, dt);
    beams.current?.children.forEach((c) => {
      const l = c as THREE.SpotLight;
      if (l.isSpotLight) l.intensity = damp(l.intensity, lightsOn ? 40 : 0, 5, dt);
    });
  });

  /** مدل یکپارچه است؛ بخش کلیک‌شده از روی نقطه‌ی برخورد تعیین می‌شود */
  const zoneAt = (p: THREE.Vector3, mat: THREE.Material): string | null => {
    if (p.x > 1.9 && p.y > 0.5 && p.y < 0.85) return "lights";
    if (mat.name === "Glass" && p.x > 0.15) return "glass";
    if (p.x < -1.85 && p.y < 0.5) return "exhaust";
    if (p.x > 0.95 && p.y > 0.75) return "engine";
    return null;
  };
  const local = new THREE.Vector3();
  const hit = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    // نقطه‌ی برخورد به مختصات محلی خودرو برگردانده می‌شود
    e.eventObject.parent!.worldToLocal(local.copy(e.point));
    return zoneAt(local, (e.object as THREE.Mesh).material as THREE.Material);
  };

  return (
    <group>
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

      {/* کاپوت (حول لولا باز می‌شود) */}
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
          <spotLight key={i} position={[2.2, 0.66, (i ? -1 : 1) * 0.6]} target={t} angle={0.35} penumbra={0.6} distance={8} intensity={0} color="#e8f1ff" />
        ))}
      </group>

      {(Object.keys(WHEELS) as (keyof typeof WHEELS)[]).map((k) => {
        const c = parts[k].box.getCenter(new THREE.Vector3());
        return (
          <WheelRig
            key={k}
            center={[c.x, c.y, c.z]}
            {...WHEELS[k]}
            explode={zone === "wheel" && k === "wheel_fl"}
            zone={zone}
            m={kit}
            it={it}
            hot={hot}
          >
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

useGLTF.preload(CAR_URL, false, true);
