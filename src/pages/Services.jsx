import {srcSet, SIZES} from "../data/media.js";
import {Link} from "react-router-dom";
import {services} from "../data/site.js";
import {getProject} from "../data/projects.js";
import {IconArrowRight} from "../components/Icons.jsx";
import Crumb from "./Crumb.jsx";
import CtaStrip from "./CtaStrip.jsx";

export default function Services() {
  return (
    <article className="page services">
      <Crumb />
      <h1 className="display reveal">
        <span className="line">
          What I <em>design</em>
        </span>
      </h1>
      <p className="lead">
        Six disciplines, one consistent eye. Hire me for a single logo or a full launch: identity, website, reels
        and 3D renders that all speak the same visual language.
      </p>

      <ol className="services__list">
        {services.map((s) => {
          const work = s.work && getProject(s.work);
          return (
            <li key={s.id} className="service">
              <span className="service__no mono-label">{s.no}</span>
              <div className="service__body">
                <h2 className="service__title">
                  {s.title}
                  {s.onRequest && <span className="badge">On request</span>}
                </h2>
                <p>{s.blurb}</p>
                <ul className="service__items">
                  {s.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
              {work && (
                <Link to={`/work/${work.slug}`} className="service__work" aria-label={`See ${work.title} case study`}>
                  <img
                    src={work.cover.src}
                    srcSet={srcSet(work.cover.src, work.cover.w)}
                    sizes={SIZES.service}
                    alt=""
                    width={work.cover.w}
                    height={work.cover.h}
                    loading="lazy"
                  />
                  <span className="mono-label">
                    See {work.title} <IconArrowRight size={12} />
                  </span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>

      <CtaStrip title="Need more than one of these?" />
    </article>
  );
}
