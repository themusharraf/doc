import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { type Group, Vector3 } from "three";

const point = new Vector3();

type Props = { text: string; position: [number, number, number]; className: string };

/**
 * Short text pinned to a point of a scene. drei's Html opens a React root for every label, and
 * those roots throw "removeChild" when the reader leaves the page, so this is one plain element.
 */
export function Label({ text, position, className }: Props) {
  const anchor = useRef<Group>(null);
  const element = useRef<HTMLSpanElement>(null);
  const canvas = useThree((it) => it.gl.domElement);
  const invalidate = useThree((it) => it.invalidate);

  useLayoutEffect(() => {
    const label = document.createElement("span");
    label.className = `pointer-events-none absolute left-0 top-0 ${className}`;
    label.textContent = text;
    canvas.parentElement!.append(label);
    element.current = label;
    invalidate();
    return () => label.remove();
  }, [canvas, className, invalidate, text]);

  useFrame(({ camera, size }) => {
    anchor.current!.getWorldPosition(point).project(camera);
    const x = ((point.x + 1) / 2) * size.width;
    const y = ((1 - point.y) / 2) * size.height;
    element.current!.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  });

  return <group ref={anchor} position={position} />;
}
