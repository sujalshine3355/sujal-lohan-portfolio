import {useCallback, useMemo, useState} from "react";
import {Link, useParams} from "react-router-dom";
import {projects, getProject} from "../data/projects.js";
import {links, getTool} from "../data/site.js";
import {theories} from "../data/theories.js";
import {srcSet, SIZES} from "../data/media.js";
import ToolIcon from "../components/ToolIcon.jsx";
import Lightbox from "../components/Lightbox.jsx";
import {IconArrowLeft, IconArrowRight, IconArrow} from "../components/Icons.jsx";
import Crumb from "./Crumb.jsx";
import CtaStrip from "./CtaStrip.jsx";
import NotFound from "./NotFound.jsx";

function Video({id, paused}) {
  return (
    <div className="video">
      <video
        src={`/video/${id}.mp4`}
        poster={`/video/${id}.webp`}
        controls
        playsInline
        muted
        loop
        preload="none"
        onMouseEnter={(e) => !paused && e.currentTarget.play().catch(() => {})}
        onMouseLeave={(e) => e.currentTarget.pause()}
      />
    </div>
  );
}

export default function Project({paused}) {
  const {slug} = useParams();
  const project = getProject(slug);
  const theory = theories.find((t) => t.project === slug);
  const [lb, setLb] = useState(null);

  const allImages = useMemo(() => (project ? project.groups.flatMap((g) => g.images) : []), [project]);
  const close = useCallback(() => setLb(null), []);

  if (!project) return <NotFound />;

  const idx = projects.indexOf(project);
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];
  let counter = 0;

  return (
    <article className="page project">
      <Crumb />
      <p className="mono-label project__kicker">
        {project.category} · {project.year}
      </p>
      <h1 className="display reveal">
        <span className="line">{project.title}</span>
        <span className="line line--sub" style={{"--d": 1}}>
          <em>{project.subtitle}</em>
        </span>
      </h1>
      <p className="lead">{project.summary}</p>

      <figure className="project__hero">
        <img
          src={project.cover.src}
          srcSet={srcSet(project.cover.src, project.cover.w)}
          sizes={SIZES.hero}
          alt={project.cover.alt}
          width={project.cover.w}
          height={project.cover.h}
          fetchPriority="high"
        />
      </figure>

      <dl className="meta-grid">
        <div>
          <dt className="mono-label">Role</dt>
          <dd>{project.role}</dd>
        </div>
        <div>
          <dt className="mono-label">Client</dt>
          <dd>{project.client}</dd>
        </div>
        <div>
          <dt className="mono-label">Year</dt>
          <dd>{project.year}</dd>
        </div>
        <div>
          <dt className="mono-label">Tools</dt>
          <dd className="meta-tools">
            {project.tools.map((t) => {
              const tool = getTool(t);
              return (
                <Link key={t} to={`/work?tool=${t}`} className="meta-tool" title={`More projects made with ${tool.name}`}>
                  <ToolIcon id={t} size={26} />
                  <span>{tool.name.replace("Adobe ", "")}</span>
                </Link>
              );
            })}
          </dd>
        </div>
        <div className="meta-grid__wide">
          <dt className="mono-label">Deliverables</dt>
          <dd>{project.deliverables.join(" · ")}</dd>
        </div>
        <div className="meta-grid__wide">
          <dt className="mono-label">Disciplines</dt>
          <dd>{project.disciplines.join(" · ")}</dd>
        </div>
        {theory && (
          <div className="meta-grid__wide">
            <dt className="mono-label">Design theory</dt>
            <dd className="meta-theory">
              <strong>{theory.name}</strong> {theory.explain}
            </dd>
          </div>
        )}
      </dl>

      <div className="story">
        <section>
          <p className="mono-label">The brief</p>
          <p>{project.brief}</p>
        </section>
        <section>
          <p className="mono-label">The approach</p>
          <p>{project.approach}</p>
        </section>
      </div>

      <section className="section" aria-labelledby="process">
        <p className="mono-label">Process</p>
        <h2 id="process" className="h2">
          How it <em>came together</em>
        </h2>
        <ol className="process">
          {project.process.map(([title, text], i) => (
            <li key={title}>
              <span className="process__no mono-label">{String(i + 1).padStart(2, "0")}</span>
              <h3>{title.replace(/^\d+ · /, "")}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {project.videos && (
        <section className="section" aria-labelledby="reel">
          <div className="section__head">
            <div>
              <p className="mono-label">The reel</p>
              <h2 id="reel" className="h2">
                Watch the <em>edits</em>
              </h2>
            </div>
            <a className="text-link" href={links.moreVideos} target="_blank" rel="noopener noreferrer">
              More videos on Drive <IconArrow size={16} />
            </a>
          </div>
          {project.videos.map((g) => (
            <div className="gallery-group" key={g.title}>
              <h3 className="gallery-group__title">{g.title}</h3>
              <p className="gallery-group__text">{g.text}</p>
              <div className="videos">
                {g.items.map((id) => (
                  <Video key={id} id={id} paused={paused} />
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {project.groups.length > 0 && (
        <section className="section" aria-labelledby="gallery">
          <p className="mono-label">Gallery</p>
          <h2 id="gallery" className="h2">
            The <em>work</em>
          </h2>
          {project.groups.map((g) => (
            <div className="gallery-group" key={g.title}>
              <h3 className="gallery-group__title">{g.title}</h3>
              {g.text && <p className="gallery-group__text">{g.text}</p>}
              <div className={`gallery${g.images.length < 3 ? " gallery--wide" : ""}`}>
                {g.images.map((im) => {
                  const n = counter++;
                  return (
                    <button
                      type="button"
                      key={im.src}
                      className="gallery__item"
                      onClick={() => setLb(n)}
                      aria-label={`Open image: ${im.alt}`}
                    >
                      <img
                        src={im.src}
                        srcSet={srcSet(im.src, im.w)}
                        sizes={SIZES.gallery}
                        alt={im.alt}
                        width={im.w}
                        height={im.h}
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="outcome">
        <p className="mono-label">Outcome</p>
        <p className="outcome__text">{project.outcome}</p>
      </section>

      <nav className="pager" aria-label="More projects">
        <Link to={`/work/${prev.slug}`} className="pager__link">
          <span className="mono-label">
            <IconArrowLeft size={14} /> Previous
          </span>
          <span className="pager__title">{prev.title}</span>
        </Link>
        <Link to={`/work/${next.slug}`} className="pager__link pager__link--next">
          <span className="mono-label">
            Next <IconArrowRight size={14} />
          </span>
          <span className="pager__title">{next.title}</span>
        </Link>
      </nav>

      <CtaStrip title="Like this? Let's make yours." />

      <Lightbox images={allImages} index={lb} onIndex={setLb} onClose={close} />
    </article>
  );
}
