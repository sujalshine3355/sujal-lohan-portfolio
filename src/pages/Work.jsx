import {useSearchParams} from "react-router-dom";
import {FILTERS, projects} from "../data/projects.js";
import ProjectCard from "../components/ProjectCard.jsx";
import Crumb from "./Crumb.jsx";
import CtaStrip from "./CtaStrip.jsx";

export default function Work() {
  const [params, setParams] = useSearchParams();
  const active = FILTERS.some((f) => f.id === params.get("f")) ? params.get("f") : "all";
  const list = (active === "all" ? projects : projects.filter((p) => p.filters.includes(active))).sort(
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

      <div className="chips" role="group" aria-label="Filter by discipline">
        {FILTERS.map((f) => {
          const count = f.id === "all" ? projects.length : projects.filter((p) => p.filters.includes(f.id)).length;
          return (
            <button
              key={f.id}
              type="button"
              className={`chip${active === f.id ? " is-active" : ""}`}
              aria-pressed={active === f.id}
              onClick={() => setParams(f.id === "all" ? {} : {f: f.id}, {replace: true})}
            >
              {f.label}
              <span className="chip__count">{count}</span>
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {list.length} projects
      </p>
      <div className="grid grid--2 work__grid" key={active}>
        {list.map((p, i) => (
          <ProjectCard key={p.slug} project={p} index={i} eager={i < 2} />
        ))}
      </div>

      <CtaStrip />
    </article>
  );
}
