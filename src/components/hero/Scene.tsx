"use client";
/* eslint-disable react-hooks/immutability -- اشیای Three.js در useFrame به‌صورت امری تغییر می‌کنند (الگوی استاندارد R3F) */

import * as THREE from "three";
import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CameraControls, CameraControlsImpl, ContactShadows, Environment, Grid, Lightformer, useGLTF } from "@react-three/drei";
import { GlbCar } from "./GlbCar";
import { useHero } from "./heroStore";
import { HERO_CARS, place, subZoneById, toWorld, zoneById, type View } from "./zones";
import { markerRegistry } from "./Markers";
import { damp } from "./parts";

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

        {HERO_CARS.map((c) => (
          <group key={c.id} position={c.offset} rotation-y={c.rotY} scale={[1, 1, c.mirror ? -1 : 1]}>
            <GlbCar car={c} />
          </group>
        ))}
        <MarkerProjector />

        <ContactShadows position={[0, 0.002, 0]} scale={13} blur={2.2} opacity={0.85} far={1.6} resolution={512} frames={1} color="#000000" />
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
const OVERVIEW_TARGET = new THREE.Vector3(0, 0.6, 0);
const UP = new THREE.Vector3(0, 1, 0);

/**
 * نمای کلی: دوربین طوری عقب می‌رود که هر دو خودروی رو‌به‌روی هم در نوار میانی کادر جا شوند
 * (بالای کادر متن معرفی و پایین آن دکمه‌ها است). روی موبایل دوربین کمی بالاتر است.
 */
function overviewView(width: number, height: number, fov: number) {
  const desktop = width >= 1024;
  const dir = (desktop ? new THREE.Vector3(1, 0.4, 1) : new THREE.Vector3(1, 0.55, 1)).normalize();
  // نوار عمودی آزاد بین متن بالا و دکمه‌های پایین
  const band = desktop ? { h: 0.29, center: 0.61 } : { h: 0.32, center: 0.56 };
  const forward = dir.clone().negate();
  const right = new THREE.Vector3().crossVectors(forward, UP).normalize();
  const camUp = new THREE.Vector3().crossVectors(right, forward).normalize();
  const tanV = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const tanH = tanV * (width / height);
  let dist = 0;
  const p = new THREE.Vector3();
  for (const c of HERO_CARS) {
    for (let i = 0; i < 8; i++) {
      p.fromArray(
        toWorld(c, [
          i & 1 ? c.box.max[0] : c.box.min[0],
          i & 2 ? c.box.max[1] : c.box.min[1],
          i & 4 ? c.box.max[2] : c.box.min[2],
        ]),
      ).sub(OVERVIEW_TARGET);
      const depth = p.dot(dir);
      dist = Math.max(dist, Math.abs(p.dot(right)) / (tanH * (desktop ? 0.84 : 0.68)) + depth, Math.abs(p.dot(camUp)) / (tanV * band.h) + depth);
    }
  }
  dist *= 1.04;
  const position = OVERVIEW_TARGET.clone().addScaledVector(dir, dist);
  return {
    view: { position: position.toArray(), target: OVERVIEW_TARGET.toArray() } as View,
    // جابه‌جایی عمودی کادر تا خودروها در نوار میانی بنشینند
    fy: -(band.center - 0.5) * 2 * dist * tanV,
    azimuth: Math.atan2(dir.x, dir.z),
    dist,
  };
}

function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const controls = useRef<CameraControlsImpl>(null);
  const car = useHero((s) => s.car);
  const zoneId = useHero((s) => s.zone);
  const subId = useHero((s) => s.sub);
  const size = useThree((s) => s.size);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const lastInteract = useRef(0);
  const intro = useRef(true);
  const baseAzimuth = useRef(0);
  const sway = useRef(0);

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
    const item = sub ?? zone;
    const desktop = size.width >= 1024;
    let view: View;
    let fx = 0;
    let fy: number;
    if (item) {
      view = place(car, item).camera;
      const [px, py, pz] = view.position;
      const [tx, ty, tz] = view.target;
      // روی موبایل عمودی میدان دید افقی تنگ است؛ دوربین عقب‌تر می‌رود
      const k = desktop ? 1 : 1.5;
      view = { target: view.target, position: [tx + (px - tx) * k, ty + (py - ty) * k, tz + (pz - tz) * k] };
      const dist = Math.hypot(px - tx, py - ty, pz - tz) * k;
      // جابه‌جایی کادر برای جا دادن پنل محصولات: دسکتاپ پنل سمت راست، موبایل پنل پایین
      // (قطعه در مرکز نیمه‌ی بالای صفحه می‌نشیند)
      fx = desktop ? dist * 0.2 : 0;
      fy = desktop ? 0 : dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 0.5;
      c.minDistance = 0.8;
      c.maxDistance = 6;
    } else {
      const o = overviewView(size.width, size.height, camera.fov);
      view = o.view;
      fy = o.fy;
      baseAzimuth.current = o.azimuth;
      c.minDistance = o.dist * 0.7;
      c.maxDistance = o.dist * 1.3;
    }
    const [px, py, pz] = view.position;
    const [tx, ty, tz] = view.target;
    const animate = !(intro.current && reducedMotion);
    if (intro.current) {
      intro.current = false;
      c.setLookAt(tx + (px - tx) * 1.6, py * 1.8, tz + (pz - tz) * 1.6, tx, ty, tz, false);
    }
    c.setLookAt(px, py, pz, tx, ty, tz, animate);
    c.setFocalOffset(fx, fy, 0, animate);
    lastInteract.current = performance.now();
  }, [car, zoneId, subId, size.width, size.height, camera, reducedMotion]);

  // نوسان آرام دوربین در نمای کلی (دو خودرو جای خود را حفظ می‌کنند)
  useFrame((_, dt) => {
    const c = controls.current;
    if (!c || reducedMotion || zoneId) return;
    if (performance.now() - lastInteract.current < 3500) return;
    sway.current += dt;
    c.normalizeRotations();
    const target = baseAzimuth.current + Math.sin(sway.current * 0.3) * 0.12;
    c.azimuthAngle = damp(c.azimuthAngle, target, 0.8, dt);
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

HERO_CARS.forEach((c) => useGLTF.preload(c.model.url, false, true));
