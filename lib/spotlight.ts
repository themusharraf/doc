type Scene = { area: number; active: boolean; onChange: (active: boolean) => void };

const THRESHOLDS = Array.from({ length: 21 }, (_, i) => i / 20);
const scenes = new Set<Scene>();

/** Index of the largest visible area, -1 when nothing is visible. */
export function biggest(areas: number[]) {
  const most = Math.max(0, ...areas);
  return most ? areas.indexOf(most) : -1;
}

function settle() {
  const list = [...scenes];
  const chosen = document.hidden ? -1 : biggest(list.map((it) => it.area));
  // The old scene stops before the new one starts.
  for (const active of [false, true]) {
    list.forEach((it, i) => {
      if ((i === chosen) !== active || it.active === active) return;
      it.active = active;
      it.onChange(active);
    });
  }
}

/**
 * Lets one heavy scene run at a time: the one that takes the most space on the screen.
 * The others keep their last frame. Nothing runs in a hidden tab.
 */
export function watchScene(element: HTMLElement, onChange: (active: boolean) => void) {
  const scene: Scene = { area: 0, active: false, onChange };
  const observer = new IntersectionObserver(
    (entries) => {
      const { width, height } = entries[entries.length - 1].intersectionRect;
      scene.area = width * height;
      settle();
    },
    { threshold: THRESHOLDS },
  );
  scenes.add(scene);
  observer.observe(element);
  document.addEventListener("visibilitychange", settle);
  return () => {
    observer.disconnect();
    scenes.delete(scene);
    document.removeEventListener("visibilitychange", settle);
    settle();
  };
}
