import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls, Text } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { WASTE_CATEGORIES } from "../../constants";

function StageGlow({ active }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.material.opacity = active ? 0.15 + Math.sin(clock.elapsedTime * 4) * 0.06 : 0.05;
  });
  return (
    <mesh ref={ref} position={[0, 0.18, 0]}>
      <cylinderGeometry args={[2.9, 2.9, 0.06, 64]} />
      <meshStandardMaterial color="#10b981" transparent opacity={0.05} />
    </mesh>
  );
}

function Screw({ spin }) {
  return (
    <group position={[0.35, 3.25, 0]} rotation={[0, 0, Math.PI / 2.45]}>
      <mesh>
        <cylinderGeometry args={[0.45, 0.45, 3.3, 24]} />
        <meshStandardMaterial color="#d1d5db" metalness={0.35} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.14, 0.14, 3.15, 20]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.45} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.63, 0]}>
        <ringGeometry args={[0.14, 0.45, 32]} />
        <meshStandardMaterial color="#94a3b8" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -1.63, 0]}>
        <ringGeometry args={[0.14, 0.45, 32]} />
        <meshStandardMaterial color="#94a3b8" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Conveyor({ running }) {
  const textureOffset = useRef(0);
  const mat = useRef();
  useFrame((_, delta) => {
    if (!running || !mat.current) return;
    textureOffset.current += delta * 1.5;
    mat.current.map.offset.x = textureOffset.current;
  });
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 16;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, 0, 128, 16);
    ctx.fillStyle = "#475569";
    for (let i = 0; i < 128; i += 16) ctx.fillRect(i, 0, 8, 16);
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(7, 1);
    return t;
  }, []);

  return (
    <mesh position={[0.22, 2.18, 0]} rotation={[0, 0, -0.05]}>
      <boxGeometry args={[3.8, 0.22, 1.2]} />
      <meshStandardMaterial ref={mat} map={texture} />
    </mesh>
  );
}

function BinPlatform({ targetIndex }) {
  const ref = useRef();
  useFrame((_, delta) => {
    if (!ref.current) return;
    const target = -targetIndex * (Math.PI / 2);
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, target, delta * 2.5);
  });
  return (
    <group ref={ref} position={[0, 0.62, 0]}>
      {[0, 1, 2, 3].map((i) => {
        const angle = (i / 4) * Math.PI * 2;
        const x = Math.cos(angle) * 1.4;
        const z = Math.sin(angle) * 1.4;
        const category = WASTE_CATEGORIES[i];
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh>
              <cylinderGeometry args={[0.5, 0.5, 0.72, 24]} />
              <meshStandardMaterial color={category.color} opacity={0.9} transparent />
            </mesh>
            <Text position={[0, 0.7, 0]} fontSize={0.12} color="#0f172a">
              {category.label}
            </Text>
          </group>
        );
      })}
      <mesh position={[0, -0.46, 0]}>
        <cylinderGeometry args={[2.2, 2.2, 0.15, 48]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
    </group>
  );
}

function WasteItem({ stage, label, targetIndex }) {
  const ref = useRef();
  useFrame((_, delta) => {
    if (!ref.current) return;
    const angle = (Math.max(0, targetIndex) / 4) * Math.PI * 2;
    const doneX = Math.cos(angle) * 1.4;
    const doneZ = Math.sin(angle) * 1.4;
    const stagePos = {
      funnel: new THREE.Vector3(0, 4.45, 0),
      screw: new THREE.Vector3(-0.55, 3.22, 0),
      conveyor: new THREE.Vector3(0.22, 2.34, 0),
      camera: new THREE.Vector3(-1.62, 2.42, 0.72),
      drop: new THREE.Vector3(-1.62, 1.74, 0.72),
      done: new THREE.Vector3(doneX, 0.38, doneZ),
    };
    const target = stagePos[stage] || stagePos.funnel;
    ref.current.position.lerp(target, delta * 2.7);
    ref.current.rotation.x += delta * 1.6;
    ref.current.rotation.y += delta * 0.9;
  });
  return (
    <mesh ref={ref} position={[0, 3.95, 0]}>
      <dodecahedronGeometry args={[0.18, 0]} />
      <meshStandardMaterial color="#f97316" emissive="#fb923c" emissiveIntensity={0.15} />
      {label ? (
        <Html position={[0, 0.3, 0]} center>
          <div className="rounded-md bg-black/70 px-2 py-1 text-xs text-white">{label}</div>
        </Html>
      ) : null}
    </mesh>
  );
}

export default function DigitalTwinScene({ activeStage, running, binTargetIndex, scanLabel }) {
  return (
    <div className="h-[560px] w-full rounded-xl border border-emerald-100 bg-slate-900/5 shadow-sm">
      <Canvas camera={{ position: [4.9, 4.4, 6.4], fov: 42 }}>
        <ambientLight intensity={0.65} />
        <directionalLight position={[3, 7, 5]} intensity={1.2} />
        <directionalLight position={[-2, 4, -5]} intensity={0.4} />

        <mesh position={[0, 4.95, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[1.1, 1.25, 32, 1, true]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.2} />
        </mesh>
        <mesh position={[0.08, 4.06, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 1, 20]} />
          <meshStandardMaterial color="#9ca3af" metalness={0.2} />
        </mesh>
        <mesh position={[0, 2.32, 0]} rotation={[0, Math.PI * 0.55, 0]}>
          <cylinderGeometry args={[2.45, 2.45, 4.5, 56, 1, true, Math.PI * 0.12, Math.PI * 1.45]} />
          <meshStandardMaterial color="#bfdbfe" transparent opacity={0.13} />
        </mesh>
        <mesh position={[0, 4.56, 0]}>
          <cylinderGeometry args={[2.45, 2.45, 0.08, 56]} />
          <meshStandardMaterial color="#94a3b8" transparent opacity={0.72} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[2.45, 2.45, 0.08, 56]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
        <Screw spin={activeStage === "screw"} />
        <Conveyor running={activeStage === "conveyor"} />
        <mesh position={[-1.62, 2.88, 0.72]}>
          <boxGeometry args={[0.4, 0.35, 0.35]} />
          <meshStandardMaterial color={activeStage === "camera" ? "#22c55e" : "#0f172a"} emissive="#16a34a" />
        </mesh>
        <mesh position={[-1.62, 1.58, 0.72]}>
          <cylinderGeometry args={[0.66, 0.66, 0.92, 32, 1, true]} />
          <meshStandardMaterial color="#94a3b8" transparent opacity={0.78} />
        </mesh>
        <mesh position={[-1.62, 2.04, 0.72]}>
          <ringGeometry args={[0.58, 0.69, 40]} />
          <meshStandardMaterial color="#64748b" side={THREE.DoubleSide} />
        </mesh>
        <BinPlatform targetIndex={binTargetIndex} />

        <WasteItem stage={activeStage} label={scanLabel} targetIndex={binTargetIndex} />
        <StageGlow active={running} />
        <OrbitControls
          enablePan={false}
          minDistance={6}
          maxDistance={12}
          minPolarAngle={0.65}
          maxPolarAngle={1.25}
          target={[0, 2.15, 0]}
        />
      </Canvas>
    </div>
  );
}
