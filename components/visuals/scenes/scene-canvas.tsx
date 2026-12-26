import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { Canvas } from "@react-three/fiber";
import { type ReactNode, useState } from "react";

type Props = { label: string; camera: [number, number, number]; children: ReactNode };

/**
 * Shared camera and lights. Frames are drawn on demand: when something changes or is dragged,
 * so an idle scene costs nothing.
 */
export function SceneCanvas({ label, camera, children }: Props) {
  // On touch screens a drag must scroll the page, so only a mouse can turn the scene.
  const [mouse] = useState(() => matchMedia("(pointer: fine)").matches);
  return (
    <div role="img" aria-label={label} className="visual-canvas relative overflow-hidden rounded-xl bg-background">
      <Canvas frameloop="demand" dpr={[1, mouse ? 1.75 : 1.5]} camera={{ position: camera, fov: 36 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} color="#cfe6ff" />
        <pointLight position={[-4, 1, -2]} intensity={40} color="#7657ff" />
        <pointLight position={[4, -3, 1]} intensity={22} color="#2563eb" />
        {children}
        {mouse && <OrbitControls enableZoom={false} enablePan={false} enableDamping={false} />}
      </Canvas>
    </div>
  );
}

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
