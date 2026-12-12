import {NavLink} from "react-router-dom";
import {IconSearch, IconSun, IconMoon, IconPause, IconPlay} from "./Icons.jsx";

export default function SideNav({pages, isDark, onTheme, paused, onPause, onSearch}) {
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
  return (
    <nav className="card sidenav" aria-label="Pages">
      <ul className="sidenav__pages">
        {pages.map(({path, label, Icon}) => (
          <li key={path}>
            <NavLink to={path} end={path === "/"} className="sidenav__link">
              <Icon />
              <span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
      <hr className="sidenav__rule" />
      <ul className="sidenav__utils">
        <li>
          <button type="button" className="sidenav__link" onClick={onSearch} aria-label="Search (Ctrl K)">
            <IconSearch />
            <span>Search</span>
            <kbd>{isMac ? "⌘" : "Ctrl"} K</kbd>
          </button>
        </li>
        <li>
          <button type="button" className="sidenav__link" onClick={onTheme} aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}>
            {isDark ? <IconSun /> : <IconMoon />}
            <span>{isDark ? "Light theme" : "Dark theme"}</span>
          </button>
        </li>
        <li>
          <button type="button" className="sidenav__link" onClick={onPause} aria-pressed={paused} aria-label={paused ? "Play animation" : "Pause animation"}>
            {paused ? <IconPlay /> : <IconPause />}
            <span>{paused ? "Play animation" : "Pause animation"}</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
