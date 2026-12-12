import {useEffect, useMemo, useRef, useState} from "react";
import {useNavigate} from "react-router-dom";
import {projects} from "../data/projects.js";
import {links, tools} from "../data/site.js";
import ToolIcon from "./ToolIcon.jsx";
import {IconSearch, IconArrowRight, IconCopy, IconFile, IconSun, IconPause} from "./Icons.jsx";

// One stable component per tool, so icons don't remount on every keystroke.
const glyphs = {};
const toolGlyph = (id) =>
  (glyphs[id] ||= function ToolGlyph() {
    return <ToolIcon id={id} size={20} />;
  });

export default function CommandPalette({open, onClose, pages, onTheme, onPause, isDark, paused}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState("");
  const inputRef = useRef(null);
  const lastFocus = useRef(null);
  const navigate = useNavigate();

  const items = useMemo(() => {
    const all = [
      ...pages.map((p) => ({group: "Pages", label: p.label, Icon: p.Icon, run: () => navigate(p.path)})),
      ...projects.map((p) => ({
        group: "Work",
        label: p.title,
        hint: p.category,
        Icon: IconArrowRight,
        run: () => navigate(`/work/${p.slug}`)
      })),
      ...tools.map((t) => ({
        group: "Tools",
        label: `Made with ${t.name}`,
        hint: `${projects.filter((p) => p.tools.includes(t.id)).length} projects`,
        Icon: toolGlyph(t.id),
        run: () => navigate(`/work?tool=${t.id}`)
      })),
      {
        group: "Actions",
        label: "Copy email",
        hint: links.email,
        Icon: IconCopy,
        keep: true,
        run: async () => {
          try {
            await navigator.clipboard.writeText(links.email);
            setToast("Email copied");
          } catch {
            setToast(links.email);
          }
        }
      },
      {group: "Actions", label: "Open resume", Icon: IconFile, run: () => window.open(links.resume, "_blank", "noopener")},
      {group: "Actions", label: isDark ? "Switch to light theme" : "Switch to dark theme", Icon: IconSun, run: onTheme},
      {group: "Actions", label: paused ? "Play animation" : "Pause animation", Icon: IconPause, run: onPause}
    ];
    const s = q.trim().toLowerCase();
    return s ? all.filter((i) => `${i.label} ${i.hint || ""} ${i.group}`.toLowerCase().includes(s)) : all;
  }, [q, pages, navigate, onTheme, onPause, isDark, paused]);

  useEffect(() => {
    if (open) {
      lastFocus.current = document.activeElement;
      setQ("");
      setActive(0);
      setToast("");
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (lastFocus.current) {
      lastFocus.current.focus?.();
    }
  }, [open]);

  useEffect(() => setActive(0), [q]);
  // Esc must work even in the frame before focus lands inside the palette.
  useEffect(() => {
    if (!open) return undefined;
    const onEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  if (!open) return null;

  const choose = (item) => {
    item.run();
    if (!item.keep) onClose();
  };

  const onKey = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(items.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter" && items[active]) {
      e.preventDefault();
      choose(items[active]);
    } else if (e.key === "Tab") {
      e.preventDefault();
    }
  };

  let lastGroup = null;
  return (
    <div className="palette" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette__box card" role="dialog" aria-modal="true" aria-label="Search the site" onKeyDown={onKey}>
        <div className="palette__search">
          <IconSearch />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search pages, projects, actions…"
            aria-label="Search"
            aria-controls="palette-list"
            aria-activedescendant={items[active] ? `pal-${active}` : undefined}
            role="combobox"
            aria-expanded="true"
          />
          <kbd>Esc</kbd>
        </div>
        <ul id="palette-list" className="palette__list" role="listbox">
          {items.length === 0 && <li className="palette__empty">Nothing matches “{q}”.</li>}
          {items.map((item, i) => {
            const head = item.group !== lastGroup ? item.group : null;
            lastGroup = item.group;
            const Icon = item.Icon;
            return (
              <li key={`${item.group}-${item.label}`} role="presentation">
                {head && <p className="mono-label palette__group">{head}</p>}
                <div
                  id={`pal-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={`palette__item${i === active ? " is-active" : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(item)}
                >
                  <Icon />
                  <span>{item.label}</span>
                  {item.hint && <span className="palette__hint">{item.hint}</span>}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="palette__foot mono-label" aria-live="polite">
          {toast || "↑↓ to move · Enter to open · Esc to close"}
        </p>
      </div>
    </div>
  );
}
