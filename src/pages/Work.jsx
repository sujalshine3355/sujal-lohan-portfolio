import {Link, useSearchParams} from "react-router-dom";
import {FILTERS, projects} from "../data/projects.js";
import {tools, getTool} from "../data/site.js";
import ProjectCard from "../components/ProjectCard.jsx";
import ToolIcon from "../components/ToolIcon.jsx";
import {IconClose, IconArrowRight} from "../components/Icons.jsx";
import Crumb from "./Crumb.jsx";
import CtaStrip from "./CtaStrip.jsx";

export default function Work() {
  const [params, setParams] = useSearchParams();
  const active = FILTERS.some((f) => f.id === params.get("f")) ? params.get("f") : "all";
  const tool = getTool(params.get("tool"));

  const update = (next) => {
    const merged = {f: active === "all" ? null : active, tool: tool ? tool.id : null, ...next};
    const clean = Object.fromEntries(Object.entries(merged).filter(([, v]) => v && v !== "all"));
    setParams(clean, {replace: true});
  };

  const byTool = tool ? projects.filter((p) => p.tools.includes(tool.id)) : projects;
  const list = [...(active === "all" ? byTool : byTool.filter((p) => p.filters.includes(active)))].sort(
    (a, b) => b.year - a.year
  );

  return (
    <article className="page work">
      <Crumb />
      <h1 className="display reveal">
        <span className="line">
          Selected <em>work</em>
        </span>
      </h1>
      <p className="lead">
        Brand identities, UI/UX and web design, motion graphics, 3D worlds and campaign creatives, each one a
        problem solved with strategy and craft.
      </p>

      <div className="filters">
        <p className="mono-label">Discipline</p>
        <div className="chips" role="group" aria-label="Filter by discipline">
          {FILTERS.map((f) => {
            const count = f.id === "all" ? byTool.length : byTool.filter((p) => p.filters.includes(f.id)).length;
            if (f.id !== "all" && count === 0 && active !== f.id) return null;
            return (
              <button
                key={f.id}
                type="button"
                className={`chip${active === f.id ? " is-active" : ""}`}
                aria-pressed={active === f.id}
                onClick={() => update({f: f.id})}
              >
                {f.label}
                <span className="chip__count">{count}</span>
              </button>
            );
          })}
        </div>

        <p className="mono-label">Made with</p>
        <div className="tool-row" role="group" aria-label="Filter by tool">
          {tools.map((t) => {
            const on = tool?.id === t.id;
            const n = projects.filter((p) => p.tools.includes(t.id)).length;
            return (
              <button
                key={t.id}
                type="button"
                className={`tool-btn${on ? " is-active" : ""}`}
                aria-pressed={on}
                title={`${t.name} · ${n} project${n === 1 ? "" : "s"}`}
                onClick={() => update({tool: on ? null : t.id})}
              >
                <ToolIcon id={t.id} size={40} />
                <span className="tool-btn__name">{t.name.replace("Adobe ", "")}</span>
              </button>
            );
          })}
        </div>
      </div>

      {tool && (
        <div className="tool-banner">
          <ToolIcon id={tool.id} size={56} />
          <div>
            <p className="mono-label">Made with</p>
            <h2 className="tool-banner__title">{tool.name}</h2>
            <p className="tool-banner__use">
              {tool.use} · {list.length} project{list.length === 1 ? "" : "s"}
            </p>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => update({tool: null})}>
            <IconClose size={14} /> Clear
          </button>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        Showing {list.length} {list.length === 1 ? "project" : "projects"}{tool ? ` made with ${tool.name}` : ""}
      </p>
      {list.length ? (
        <div className="grid grid--2 work__grid" key={`${active}-${tool?.id}`}>
          {list.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} eager={i < 2} />
          ))}
          {list.length % 2 === 1 && (
            <Link to="/contact" className="pcard pcard--cta" style={{"--i": list.length}}>
              <span className="pcard__cta-inner">
                <span className="mono-label">Your project here</span>
                <span className="pcard__cta-title">
                  Have something <em>in mind?</em>
                </span>
                <span className="btn btn--primary">
                  Start a project <IconArrowRight size={16} />
                </span>
              </span>
            </Link>
          )}
        </div>
      ) : (
        <p className="empty">
          No projects match both filters.{" "}
          <button type="button" className="text-link" onClick={() => setParams({}, {replace: true})}>
            Show all work
          </button>
        </p>
      )}

      <CtaStrip />
    </article>
  );
}
