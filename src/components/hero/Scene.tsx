"use client";
/* eslint-disable react-hooks/immutability -- اشیای Three.js در useFrame به‌صورت امری تغییر می‌کنند (الگوی استاندارد R3F) */

import * as THREE from "three";
import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CameraControls, CameraControlsImpl, ContactShadows, Environment, Grid, Lightformer } from "@react-three/drei";
import { CarModel } from "./CarModel";
import { useHero } from "./heroStore";
import { OVERVIEW, subZoneById, zoneById } from "./zones";
import { markerRegistry } from "./Markers";

const { ACTION } = CameraControlsImpl;

export default function Scene({ active, reducedMotion }: { active: boolean; reducedMotion: boolean }) {

  return (
    <Canvas
      shadows={false}
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 32, near: 0.1, far: 60, position: [11, 5, 11] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
      aria-hidden
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 8, 4]} intensity={1.6} />
        <directionalLight position={[-6, 3, -5]} intensity={0.9} color="#ffb48a" />

        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={2.4} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
          <Lightformer form="rect" intensity={1.4} position={[-7, 2, 0]} rotation-y={Math.PI / 2} scale={[14, 1.2, 1]} />
          <Lightformer form="rect" intensity={1.4} position={[7, 2, 0]} rotation-y={-Math.PI / 2} scale={[14, 1.2, 1]} />
          <Lightformer form="rect" intensity={1} position={[0, 1.5, 9]} scale={[12, 2, 1]} />
          <Lightformer form="ring" color="#ee5a17" intensity={2} position={[0, 2.5, -9]} scale={5} />
        </Environment>

        <CarModel />
        <MarkerProjector />

        <ContactShadows position={[0, 0.002, 0]} scale={10} blur={2.2} opacity={0.85} far={1.6} resolution={512} frames={1} color="#000000" />
        <Grid
          position={[0, 0, 0]}
          args={[30, 30]}
          cellSize={0.5}
          cellThickness={0.6}
          cellColor="#2a2d34"
          sectionSize={2.5}
          sectionThickness={1}
          sectionColor="#3b2a22"
          fadeDistance={16}
          fadeStrength={1.6}
          infiniteGrid
        />
        <CameraRig reducedMotion={reducedMotion} />
      </Suspense>
    </Canvas>
  );
}

/* ───────────────────────── دوربین ───────────────────────── */
function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const controls = useRef<CameraControlsImpl>(null);
  const zoneId = useHero((s) => s.zone);
  const subId = useHero((s) => s.sub);
  const size = useThree((s) => s.size);
  const gl = useThree((s) => s.gl);
  const lastInteract = useRef(0);
  const intro = useRef(true);

  // تنظیم کنترل‌ها: بدون زوم با اسکرول (اسکرول صفحه آزاد بماند)، بدون pan
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    c.mouseButtons.wheel = ACTION.NONE;
    c.mouseButtons.right = ACTION.NONE;
    c.mouseButtons.middle = ACTION.NONE;
    c.touches.two = ACTION.NONE;
    c.touches.three = ACTION.NONE;
    c.smoothTime = reducedMotion ? 0.05 : 0.55;
    c.draggingSmoothTime = 0.12;
    // روی موبایل اسکرول عمودی صفحه حفظ می‌شود و درگ افقی خودرو را می‌چرخاند
    gl.domElement.style.touchAction = "pan-y";
    const onStart = () => (lastInteract.current = performance.now());
    c.addEventListener("controlstart", onStart);
    c.addEventListener("control", onStart);
    return () => {
      c.removeEventListener("controlstart", onStart);
      c.removeEventListener("control", onStart);
    };
  }, [gl, reducedMotion]);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const zone = zoneById(zoneId);
    const sub = subZoneById(zone, subId);
    const view = sub?.camera ?? zone?.camera ?? OVERVIEW;
    const [px, py, pz] = view.position;
    const [tx, ty, tz] = view.target;
    const dist = Math.hypot(px - tx, py - ty, pz - tz);
    const desktop = size.width >= 1024;
    // جابه‌جایی کادر برای جا دادن متن/پنل (RTL: پنل سمت راست است)
    const fx = desktop ? dist * (zone ? 0.2 : 0.16) : 0;
    const fy = desktop ? 0 : zone ? -dist * 0.2 : dist * 0.05;

    const animate = !(intro.current && reducedMotion);
    if (intro.current) {
      intro.current = false;
      c.setLookAt(px * 1.7, py * 1.9, pz * 1.7, tx, ty, tz, false);
    }
    c.setLookAt(px, py, pz, tx, ty, tz, animate);
    c.setFocalOffset(fx, fy, 0, animate);
    lastInteract.current = performance.now();

    c.minDistance = zone ? 0.8 : 4.5;
    c.maxDistance = zone ? 6 : 11;
  }, [zoneId, subId, size.width, reducedMotion]);

  // چرخش آرام خودکار در نمای کلی
  useFrame((_, dt) => {
    const c = controls.current;
    if (!c || reducedMotion || zoneId) return;
    if (performance.now() - lastInteract.current < 3500) return;
    c.azimuthAngle += dt * 0.12;
  });

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minPolarAngle={0.25}
      maxPolarAngle={Math.PI / 2 - 0.06}
      dollySpeed={0}
      truckSpeed={0}
    />
  );
}

/* ───────────────────────── نشانگرها ───────────────────────── */
const tmpV = new THREE.Vector3();
const tmpD = new THREE.Vector3();
const tmpN = new THREE.Vector3();

/** تبدیل موقعیت سه‌بعدی نشانگرها به مختصات صفحه در هر فریم */
function MarkerProjector() {
  useFrame(({ camera, size }) => {
    markerRegistry.forEach(({ el, pos, normal }) => {
      tmpV.set(pos[0], pos[1], pos[2]);
      let visible = true;
      if (normal) {
        tmpD.copy(camera.position).sub(tmpV).normalize();
        visible = tmpD.dot(tmpN.set(normal[0], normal[1], normal[2]).normalize()) > -0.05;
      }
      tmpV.project(camera);
      if (tmpV.z > 1) visible = false;
      const x = (tmpV.x * 0.5 + 0.5) * size.width;
      const y = (-tmpV.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.opacity = visible ? "1" : "0";
      el.style.pointerEvents = visible ? "auto" : "none";
      const btn = el.firstElementChild as HTMLElement | null;
      if (btn) btn.tabIndex = visible ? 0 : -1;
    });
  });
  return null;
}
