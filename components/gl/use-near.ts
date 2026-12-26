import { type RefObject, useEffect, useState } from "react";

/** Safari has no idle callback, so it gets a short delay instead. */
function whenIdle(run: () => void) {
  if (typeof requestIdleCallback === "function") {
    const id = requestIdleCallback(run, { timeout: 2000 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(run, 200);
  return () => clearTimeout(id);
}

/**
 * Turns true once the element is less than one screen away and the browser has a free moment.
 * Heavy scenes wait for it, so they never compete with the text of the page.
 */
export function useNear(ref: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    let cancel = () => {};
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        cancel = whenIdle(() => setNear(true));
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      cancel();
    };
  }, [ref]);
  return near;
}
