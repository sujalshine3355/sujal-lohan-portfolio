import {useCallback, useEffect, useLayoutEffect, useRef, useState} from "react";
import {Routes, Route, useLocation, useNavigationType} from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import Backdrop from "./components/Backdrop/Backdrop.jsx";
import ProfileHeader from "./components/ProfileHeader.jsx";
import SideNav from "./components/SideNav.jsx";
import CommandPalette from "./components/CommandPalette.jsx";
import {IconUser, IconGrid, IconLayers, IconQuote, IconMail} from "./components/Icons.jsx";
import About from "./pages/About.jsx";
import Work from "./pages/Work.jsx";
import Project from "./pages/Project.jsx";
import Services from "./pages/Services.jsx";
import KindWords from "./pages/KindWords.jsx";
import Contact from "./pages/Contact.jsx";
import NotFound from "./pages/NotFound.jsx";
import useSeo from "./hooks/useSeo.js";
import useLocalStorage, {prefersReducedMotion} from "./hooks/useLocalStorage.js";
import {profile} from "./data/site.js";

const PAGES = [
  {path: "/", label: "About", Icon: IconUser},
  {path: "/work", label: "Work", Icon: IconGrid},
  {path: "/services", label: "Services", Icon: IconLayers},
  {path: "/kind-words", label: "Kind Words", Icon: IconQuote},
  {path: "/contact", label: "Contact", Icon: IconMail}
];

const prefersLight = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: light)").matches;

export default function App() {
  const location = useLocation();
  const {pathname} = location;
  const navType = useNavigationType();
  const mainRef = useRef(null);
  const scrolls = useRef(new Map());
  const [isDark, setIsDark] = useLocalStorage("sl-dark", !prefersLight());
  const [paused, setPaused] = useLocalStorage("sl-paused", prefersReducedMotion());
  const [palette, setPalette] = useState(false);

  useSeo(pathname);

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? "#0b0a0a" : "#f4f1ec");
  }, [isDark]);

  useEffect(() => {
    document.documentElement.classList.toggle("motion-paused", paused);
    if (paused) document.querySelectorAll("video").forEach((v) => v.pause());
  }, [paused]);

  // Remember scroll per history entry: Back/Forward restores it, new
  // navigations start at the top and move focus to the content.
  const currentKey = useRef(location.key);
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const save = () => scrolls.current.set(currentKey.current, window.scrollY);
    window.addEventListener("scroll", save, {passive: true});
    return () => window.removeEventListener("scroll", save);
  }, []);
  useLayoutEffect(() => {
    currentKey.current = location.key;
    if (navType === "POP") {
      window.scrollTo({top: scrolls.current.get(location.key) || 0, behavior: "instant"});
    } else {
      window.scrollTo({top: 0, behavior: "instant"});
      if (document.activeElement && document.activeElement !== document.body) mainRef.current?.focus({preventScroll: true});
    }
  }, [location.key, navType]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
      } else if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleTheme = useCallback(() => setIsDark((v) => !v), [setIsDark]);
  const togglePause = useCallback(() => setPaused((v) => !v), [setPaused]);
  const closePalette = useCallback(() => setPalette(false), []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Backdrop theme={isDark ? "dark" : "light"} paused={paused} />
      <div className="shell">
        <ProfileHeader />
        <div className="shell__body">
          <SideNav
            pages={PAGES}
            isDark={isDark}
            onTheme={toggleTheme}
            paused={paused}
            onPause={togglePause}
            onSearch={() => setPalette(true)}
          />
          <main id="main" className="card panel" tabIndex={-1} ref={mainRef}>
            <div className="panel__inner" key={pathname}>
              <ErrorBoundary>
                <Routes>
                <Route path="/" element={<About />} />
                <Route path="/work" element={<Work />} />
                <Route path="/work/:slug" element={<Project paused={paused} />} />
                <Route path="/services" element={<Services />} />
                <Route path="/kind-words" element={<KindWords />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              </ErrorBoundary>
            </div>
          </main>
        </div>
        <footer className="footer mono-label">
          <span>
            © {new Date().getFullYear()} {profile.fullName} · Designed with purpose, strategy and attention to detail.
          </span>
          <button type="button" className="footer__search" onClick={() => setPalette(true)}>
            Press <kbd>Ctrl K</kbd> to search
          </button>
        </footer>
      </div>
      <CommandPalette
        open={palette}
        onClose={closePalette}
        pages={PAGES}
        onTheme={toggleTheme}
        onPause={togglePause}
        isDark={isDark}
        paused={paused}
      />
    </>
  );
}
