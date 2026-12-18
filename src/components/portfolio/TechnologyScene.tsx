import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei/core/Float.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

function Structure({
  palette,
  intensity,
  reduced,
}: {
  palette: string[];
  intensity: number;
  reduced: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const particles = useMemo(() => {
    const points = new Float32Array(240 * 3);
    for (let i = 0; i < 240; i++) {
      const angle = i * 2.399963;
      const r = 2.6 + (i % 7) * 0.14;
      points[i * 3] = Math.cos(angle) * r;
      points[i * 3 + 1] = Math.sin(angle) * r * 0.85;
      points[i * 3 + 2] = ((i % 19) / 19) * 3 - 1.5;
    }
    return points;
  }, []);

  useFrame((state, delta) => {
    if (!group.current || reduced) return;
    group.current.rotation.y += delta * 0.09 * intensity;
    group.current.rotation.z += delta * 0.025;
    group.current.rotation.x = THREE.MathUtils.lerp(
      group.current.rotation.x,
      state.pointer.y * 0.15 + 0.2,
      0.025,
    );
  });

  const blue = palette[0];
  const light = palette[1];
  const violet = palette[2];
  if (!blue || !light || !violet) return null;

  return (
    <group ref={group} rotation={[0.25, 0.3, 0.2]}>
      <Float speed={reduced ? 0 : 0.8} rotationIntensity={0.05} floatIntensity={0.15}>
        <mesh>
          <torusKnotGeometry args={[1.36, 0.43, 320, 28, 2, 3]} />
          <meshBasicMaterial color={blue} wireframe transparent opacity={0.38 * intensity} />
        </mesh>
        <mesh rotation={[0, 0, 0.018]} scale={1.014}>
          <torusKnotGeometry args={[1.36, 0.43, 180, 10, 2, 3]} />
          <meshBasicMaterial color={light} wireframe transparent opacity={0.18 * intensity} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[Math.PI / 2 + i * 0.55, 0.4 + i * 0.6, i * 0.65]}>
            <torusGeometry args={[2.16 + i * 0.16, 0.004, 6, 200]} />
            <meshBasicMaterial color={i === 2 ? violet : blue} transparent opacity={0.45} />
          </mesh>
        ))}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[particles, 3]} />
          </bufferGeometry>
          <pointsMaterial color={light} size={0.016} transparent opacity={0.55} sizeAttenuation />
        </points>
      </Float>
    </group>
  );
}

function SceneWarmup({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree();
  const compiled = useRef(false);
  const frames = useRef(0);
  const reported = useRef(false);
  const callback = useRef(onReady);
  callback.current = onReady;

  useEffect(() => {
    let active = true;
    compiled.current = false;

    async function compile() {
      try {
        await gl.compileAsync(scene, camera);
      } catch {
        gl.compile(scene, camera);
      }
      if (active) compiled.current = true;
    }

    void compile();
    return () => {
      active = false;
    };
  }, [camera, gl, scene]);

  useFrame(() => {
    if (!compiled.current || reported.current) return;
    frames.current += 1;
    if (frames.current < 3) return;
    reported.current = true;
    callback.current();
  });

  return null;
}

export default function TechnologyScene({
  intensity = 1,
  onReady,
}: {
  intensity?: number;
  onReady?: () => void;
}) {
  const [palette, setPalette] = useState<string[]>([]);
  const [reduced, setReduced] = useState(false);
  const [warmed, setWarmed] = useState(false);

  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const colors = ["--scene-blue", "--scene-light", "--scene-violet"].map((name) => {
      if (!ctx) return css.getPropertyValue(name).trim();
      ctx.fillStyle = css.getPropertyValue(name).trim();
      ctx.fillRect(0, 0, 1, 1);
      const pixel = ctx.getImageData(0, 0, 1, 1).data;
      return `rgb(${pixel[0]},${pixel[1]},${pixel[2]})`;
    });
    setPalette(colors);
    setReduced(matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const handleReady = useCallback(() => {
    setWarmed(true);
    onReady?.();
  }, [onReady]);

  if (!palette.length) return null;

  return (
    <Canvas
      aria-label="Interactive woven technology structure"
      camera={{ position: [0, 0, 6.8], fov: 45 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
      frameloop={reduced && warmed ? "demand" : "always"}
    >
      <Structure palette={palette} intensity={intensity} reduced={reduced} />
      <SceneWarmup onReady={handleReady} />
    </Canvas>
  );
}
