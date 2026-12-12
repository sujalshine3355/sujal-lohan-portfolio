import {useEffect, useRef} from "react";
import {useNavigate} from "react-router-dom";

// Mounts the Three.js scene after first paint; three.js ships in its own
// chunk so it never blocks the page content. Clicking a design-theory tile
// in the scene opens its related case study.
export default function Backdrop({theme, paused}) {
  const canvasRef = useRef(null);
  const labelsRef = useRef(null);
  const sceneRef = useRef(null);
  const initial = useRef({theme, paused});
  const navigate = useNavigate();
  const navRef = useRef(navigate);
  navRef.current = navigate;

  useEffect(() => {
    let cancelled = false;
    let handle = null;
    const start = () =>
      import("./Scene.js").then(({createScene}) => {
        if (cancelled || !canvasRef.current) return;
        try {
          handle = createScene(canvasRef.current, {
            ...initial.current,
            labelsEl: labelsRef.current,
            onSelect: (slug) => navRef.current(`/work/${slug}`)
          });
          sceneRef.current = handle;
          canvasRef.current.classList.add("is-ready");
        } catch {
          /* WebGL unavailable: the CSS gradient fallback stays */
        }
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
    <div className="backdrop" aria-hidden="true">
      <canvas ref={canvasRef} className="backdrop__canvas" />
      <div className="backdrop__vignette" />
      <div ref={labelsRef} className="backdrop__labels" hidden />
    </div>
  );
}
