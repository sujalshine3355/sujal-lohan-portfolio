import {srcSet} from "../data/media.js";
import {Link} from "react-router-dom";
import {tools} from "../data/site.js";
import {projects} from "../data/projects.js";
import ToolIcon from "./ToolIcon.jsx";
import {IconArrowRight} from "./Icons.jsx";

export const projectsWithTool = (id) => projects.filter((p) => p.tools.includes(id));

// Clickable tool tiles; each opens Work filtered to projects made with it.
export default function Toolkit() {
  return (
    <ul className="toolkit">
      {tools.map((t, i) => {
        const list = projectsWithTool(t.id);
        return (
          <li key={t.id} style={{"--i": i}}>
            <Link to={`/work?tool=${t.id}`} className="tool-card" aria-label={`${t.name}: see ${list.length} project${list.length === 1 ? "" : "s"}`}>
              <ToolIcon id={t.id} size={48} />
              <span className="tool-card__text">
                <span className="tool-card__name">{t.name}</span>
                <span className="tool-card__use">{t.use}</span>
              </span>
              <span className="tool-card__count mono-label">
                {list.length} project{list.length === 1 ? "" : "s"} <IconArrowRight size={12} />
              </span>
              <span className="tool-card__peek" aria-hidden="true">
                {list.slice(0, 3).map((p) => (
                  <img key={p.slug} src={p.cover.src} srcSet={srcSet(p.cover.src, p.cover.w)} sizes="60px" alt="" width="60" height="40" loading="lazy" />
                ))}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
