import {useEffect, useState} from "react";
import {Link, useLocation} from "react-router-dom";
import {profile, links, socials} from "../data/site.js";
import {latestWork} from "../data/projects.js";
import {SOCIAL_ICONS, IconFile, IconArrowRight, IconMenu, IconClose, Sparkle} from "./Icons.jsx";

function SocialRow() {
  return (
    <ul className="socials" aria-label="Social links">
      {socials.map(({id, label, href}) => {
        const Icon = SOCIAL_ICONS[id];
        const external = !href.startsWith("mailto:");
        return (
          <li key={id}>
            <a
              className="icon-btn"
              href={href}
              aria-label={label}
              title={label}
              {...(external ? {target: "_blank", rel: "noopener noreferrer"} : {})}
            >
              <Icon />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function Actions() {
  return (
    <div className="header__actions">
      <Link className="btn btn--primary" to="/contact">
        Start a project <IconArrowRight size={16} />
      </Link>
      <a className="btn btn--ghost" href={links.resume} target="_blank" rel="noopener noreferrer">
        <IconFile size={16} /> View resume
      </a>
    </div>
  );
}

function Latest() {
  return (
    <div className="latest">
      <p className="mono-label">Latest work</p>
      <ul>
        {latestWork.map((p) => (
          <li key={p.slug}>
            <span className="dot" aria-hidden="true" />
            <Link to={`/work/${p.slug}`} className="latest__title">
              {p.title}
            </Link>
            <span className="latest__meta">
              {p.category.split(" · ")[0]} · {p.year}
            </span>
          </li>
        ))}
      </ul>
      <p className="latest__foot">
        <span className="status-dot" aria-hidden="true" /> Available for freelance · {profile.location}
      </p>
    </div>
  );
}

export default function ProfileHeader() {
  const [open, setOpen] = useState(false);
  const {pathname} = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.classList.toggle("sheet-open", open);
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="card header" role="banner">
      <div className="header__top">
        <Link to="/" className="identity" aria-label={`${profile.fullName}, home`}>
          <span className="avatar">
            <img src="/brand/portrait-160.webp" alt={`Portrait of ${profile.fullName}`} width="72" height="72" />
          </span>
          <span className="identity__text">
            <span className="identity__name">
              <strong>{profile.firstName}</strong> <em>{profile.lastName}</em>
            </span>
            <span className="identity__role">
              <Sparkle size={10} className="accent" /> {profile.title} · {profile.subtitle}
            </span>
          </span>
        </Link>
        <div className="header__right">
          <Actions />
          <SocialRow />
        </div>
        <button
          className="icon-btn header__menu"
          aria-expanded={open}
          aria-controls="header-sheet"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <IconClose /> : <IconMenu />}
        </button>
      </div>
      <div className="header__bottom">
        <Latest />
      </div>

      <div id="header-sheet" className={`sheet${open ? " is-open" : ""}`} hidden={!open}>
        <Actions />
        <Latest />
        <SocialRow />
      </div>
    </header>
  );
}
