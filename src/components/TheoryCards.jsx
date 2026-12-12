import {Link} from "react-router-dom";
import {theories} from "../data/theories.js";
import {IconArrowRight} from "./Icons.jsx";

// 2D versions of the backdrop's 3D theory tiles, for small screens,
// keyboard users and anyone who wants the explanation.
const ink = "currentColor";
const soft = "var(--muted)";
const accent = "var(--accent)";

const DIAGRAMS = {
  // Coordinates rounded so build-time HTML and the browser agree exactly.
  gestalt: (
    <g>
      {[90, 210, 330].map((d) => {
        const a = (d * Math.PI) / 180;
        const cx = 50 + Math.cos(a) * 26;
        const cy = 52 - Math.sin(a) * 26;
        const toC = Math.atan2(52 - cy, 50 - cx);
        const g = Math.PI / 6;
        const r = 12;
        const x1 = cx + Math.cos(toC - g) * r;
        const y1 = cy + Math.sin(toC - g) * r;
        const x2 = cx + Math.cos(toC + g) * r;
        const y2 = cy + Math.sin(toC + g) * r;
        const f = (n) => n.toFixed(2);
        return <path key={d} d={`M${f(cx)} ${f(cy)} L${f(x1)} ${f(y1)} A${r} ${r} 0 1 0 ${f(x2)} ${f(y2)} Z`} fill={ink} />;
      })}
    </g>
  ),
  thirds: (
    <g fill="none">
      <rect x="18" y="18" width="64" height="64" rx="2" stroke={ink} strokeWidth="3" />
      <path d="M39.3 18v64M60.7 18v64M18 39.3h64M18 60.7h64" stroke={soft} strokeWidth="1.5" />
      <circle cx="60.7" cy="39.3" r="6" fill={accent} />
      <circle cx="60.7" cy="39.3" r="11" stroke={accent} strokeWidth="1.5" />
    </g>
  ),
  proportion: (
    <g fill="none">
      <rect x="14" y="28" width="72" height="44" stroke={ink} strokeWidth="2.6" />
      <rect x="14" y="44.7" width="44.6" height="27.3" stroke={soft} strokeWidth="1.5" />
      <path d="M14 72 86 28" stroke={accent} strokeWidth="2.4" />
      <path d="M14 28 32 57.5" stroke={ink} strokeWidth="1.5" />
      <circle cx="58.6" cy="44.7" r="3" fill={accent} />
    </g>
  ),
  focal: (
    <g fill="none" strokeLinecap="round">
      {[[12, 88], [12, 62], [12, 30], [38, 88], [70, 88], [30, 12]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} L${x + (62 - x) * 0.85} ${y + (42 - y) * 0.85}`} stroke={i % 2 ? soft : ink} strokeWidth={i % 2 ? 1.4 : 2.4} />
      ))}
      <circle cx="62" cy="42" r="7" fill={accent} />
      <circle cx="62" cy="42" r="13" stroke={accent} strokeWidth="1.5" />
    </g>
  ),
  ratios: (
    <g>
      <rect x="14" y="22" width="43" height="20" rx="2" fill="var(--text-2)" opacity=".75" />
      <rect x="58" y="22" width="20.5" height="20" rx="2" fill="#5d6380" />
      <rect x="79.5" y="22" width="6.5" height="20" rx="1.5" fill={accent} />
      <rect x="14" y="52" width="56" height="7" rx="2" fill={ink} />
      <rect x="14" y="64" width="40" height="4.5" rx="1.5" fill={ink} />
      <rect x="14" y="73" width="60" height="2.4" rx="1" fill={soft} />
      <rect x="14" y="79" width="48" height="2.4" rx="1" fill={soft} />
    </g>
  ),
  golden: (
    <g fill="none">
      <rect x="10" y="25.3" width="80" height="49.4" stroke={ink} strokeWidth="2.4" />
      <path d="M59.4 25.3v49.4M59.4 44.2h30.6M78.3 44.2v30.6M59.4 63h18.9M66.6 63v11.7" stroke={soft} strokeWidth="1.2" />
      <path d="M10 74.7A49.4 49.4 0 0 1 59.4 25.3 30.6 30.6 0 0 1 90 55.9 18.9 18.9 0 0 1 71.1 74.7 11.7 11.7 0 0 1 59.4 63 7.2 7.2 0 0 1 66.6 55.8" stroke={accent} strokeWidth="2.4" />
    </g>
  )
};

export default function TheoryCards() {
  return (
    <ul className="theories">
      {theories.map((t, i) => (
        <li key={t.id} style={{"--i": i}}>
          <Link to={`/work/${t.project}`} className="theory-card">
            <span className="theory-card__art" aria-hidden="true">
              <svg viewBox="0 0 100 100" width="76" height="76">
                {DIAGRAMS[t.id]}
              </svg>
            </span>
            <span className="theory-card__body">
              <span className="theory-card__name">{t.name}</span>
              <span className="theory-card__text">{t.explain}</span>
              <span className="theory-card__go mono-label">
                Applied in {t.projectTitle} <IconArrowRight size={12} />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
