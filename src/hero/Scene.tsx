"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { PerspectiveCamera } from "three";
import { FrameWorld } from "./FrameWorld";
import { CAMERA, film } from "./layout";

const FOV = (2 * Math.atan(0.5 / CAMERA) * 180) / Math.PI;

function Frames({ phone, active, near, onReady }: { phone: boolean; active: boolean; near: boolean; onReady: () => void }) {
  const [world] = useState(() => new FrameWorld(phone));
  const get = useThree((s) => s.get);
  const height = useThree((s) => s.size.height);

  // World units are CSS pixels, so WebGL frames line up with the HTML reel window.
  useEffect(() => {
    const camera = get().camera as PerspectiveCamera;
    camera.position.z = CAMERA * height;
    camera.far = height * 6;
    camera.near = height * 0.1;
    camera.updateProjectionMatrix();
  }, [get, height]);

  useEffect(() => {
    world.load().then(onReady, () => {});
    return () => world.dispose();
  }, [world, onReady]);
  useEffect(() => world.setPlaying(active), [world, active]);
  useEffect(() => { if (near) world.loadWall().catch((e) => console.error("Gallery stills:", e)); }, [world, near]);
  useEffect(() => {
    film.pick = (x, y) => world.pick(x, y, get().camera);
    return () => { film.pick = () => -1; };
  }, [world, get]);

  useFrame(({ camera, viewport }, dt) => world.update(dt, camera, viewport.dpr));
  return <primitive object={world.group} />;
}

export default function Scene({ phone, active, near, onReady, onFail }: { phone: boolean; active: boolean; near: boolean; onReady: () => void; onFail: () => void }) {
  const max = phone ? 1.25 : 1.5;
  const [dpr, setDpr] = useState(max);
  const lost = useRef(onFail);
  return (
    <Canvas
      flat linear
      dpr={[1, dpr]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: FOV }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", () => lost.current())}
      fallback={null}
    >
      <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d - 0.25))} flipflops={2} />
      <Frames phone={phone} active={active} near={near} onReady={onReady} />
    </Canvas>
  );
}
