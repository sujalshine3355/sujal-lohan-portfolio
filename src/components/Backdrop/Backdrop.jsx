import {useEffect, useRef} from "react";
import {useNavigate} from "react-router-dom";

// Mounts the Three.js scene after first paint; three.js ships in its own
// chunk so it never blocks the page content. Clicking a design-theory tile
// in the scene opens its related case study.
export default function Backdrop({theme, paused}) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const labelsRef = useRef(null);
  const sceneRef = useRef(null);
  // Always the latest props, so a toggle made before the 3D chunk arrives
  // is not lost when the scene finally starts.
  const latest = useRef({theme, paused});
  latest.current = {theme, paused};
  const navigate = useNavigate();
  const navRef = useRef(navigate);
  navRef.current = navigate;

  useEffect(() => {
    let cancelled = false;
    let handle = null;
    // Real-time 3D only where it has room and the device can afford it.
    // Elsewhere a still of her own Blender render stands in (CSS).
    const conn = navigator.connection;
    const lite = window.innerWidth < 1025 || conn?.saveData || (navigator.deviceMemory && navigator.deviceMemory < 4);
    if (lite) {
      wrapRef.current?.classList.add("backdrop--still");
      return undefined;
    }
    const start = () =>
      import("./Scene.js").then(({createScene}) => {
        if (cancelled || !canvasRef.current) return;
        try {
          handle = createScene(canvasRef.current, {
            ...latest.current,
            labelsEl: labelsRef.current,
            onSelect: (slug) => navRef.current(`/work/${slug}`)
          });
          sceneRef.current = handle;
          canvasRef.current.classList.add("is-ready");
        } catch {
          /* WebGL unavailable: the CSS gradient fallback stays */
        }
      }).catch(() => {
        /* chunk failed to load (offline or an old deploy): keep the CSS fallback */
      });
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 200));
    idle(start);
    return () => {
      cancelled = true;
      if (handle) handle.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setTheme(theme);
  }, [theme]);
  useEffect(() => {
    sceneRef.current?.setPaused(paused);
  }, [paused]);

  return (
    <div className="backdrop" aria-hidden="true" ref={wrapRef}>
      <canvas ref={canvasRef} className="backdrop__canvas" />
      <div className="backdrop__vignette" />
      <div ref={labelsRef} className="backdrop__labels" hidden />
    </div>
  );
}
