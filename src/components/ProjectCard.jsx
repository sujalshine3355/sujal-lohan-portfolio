import {Link} from "react-router-dom";
import {Sparkle, IconArrow} from "./Icons.jsx";
import ToolIcon from "./ToolIcon.jsx";
import {getTool} from "../data/site.js";
import {srcSet, SIZES} from "../data/media.js";

export default function ProjectCard({project, index = 0, eager = false}) {
  const {slug, title, subtitle, category, year, cover} = project;
  return (
    <Link to={`/work/${slug}`} className="pcard" style={{"--i": index}}>
      <span className="pcard__frame">
        <img
          src={cover.src}
          srcSet={srcSet(cover.src, cover.w)}
          sizes={SIZES.card}
          alt={cover.alt}
          width={cover.w}
          height={cover.h}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          {...(eager ? {fetchPriority: "high"} : {})}
        />
        <span className="pcard__chip" aria-hidden="true">
          <Sparkle size={10} />
          <IconArrow size={14} />
        </span>
      </span>
      <span className="pcard__row">
        <span className="pcard__meta mono-label">
          {category} <span className="nowrap">· {year}</span>
        </span>
        <span className="pcard__tools" aria-label={`Made with ${project.tools.map((t) => getTool(t)?.name).join(", ")}`}>
          {project.tools.map((t) => (
            <ToolIcon key={t} id={t} size={22} />
          ))}
        </span>
      </span>
      <span className="pcard__title">{title}</span>
      <span className="pcard__sub">{subtitle}</span>
    </Link>
  );
}
