import {portraitSet} from "../data/media.js";
import {Link} from "react-router-dom";
import {profile, philosophy, testimonials, services} from "../data/site.js";
import Toolkit from "../components/Toolkit.jsx";
import TheoryCards from "../components/TheoryCards.jsx";
import {projects, featuredWork} from "../data/projects.js";
import ProjectCard from "../components/ProjectCard.jsx";
import {Sparkle, IconArrowRight} from "../components/Icons.jsx";
import CtaStrip from "./CtaStrip.jsx";

export default function About() {
  const quote = testimonials[0];
  return (
    <article className="page about">
      <h1 className="display reveal">
        {profile.headline.map((line, i) => (
          <span className="line" key={line} style={{"--d": i}}>
            {i === 1 ? (
              <>
                <em>{line.split(",")[0]}</em>,{line.split(",")[1]}
              </>
            ) : (
              line
            )}{" "}
          </span>
        ))}
      </h1>
      <p className="lead">{profile.lead}</p>
      <div className="hero-actions">
        <Link to="/contact" className="btn btn--primary btn--lg">
          Start a project <IconArrowRight size={16} />
        </Link>
        <a href="#featured" className="btn btn--ghost btn--lg">
          See the work
        </a>
      </div>

      <section className="section" aria-labelledby="featured">
        <div className="section__head">
          <div>
            <p className="mono-label">Featured work</p>
            <h2 id="featured" className="h2">
              Selected <em>case studies</em>
            </h2>
          </div>
          <Link to="/work" className="text-link">
            All {projects.length} projects <IconArrowRight size={16} />
          </Link>
        </div>
        <div className="grid grid--3">
          {featuredWork.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} eager={i < 3} />
          ))}
        </div>
      </section>

      <div className="about__intro">
        <div className="prose">
          {profile.bio.map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
          <p className="mono-meta">
            <span className="status-dot" aria-hidden="true" /> {profile.location} · Creating since {profile.since} · Available for freelance
          </p>
        </div>
        <figure className="about__portrait">
          <img
            src={profile.portrait}
            srcSet={portraitSet}
            sizes="(max-width: 760px) 70vw, 320px"
            alt={`${profile.fullName}, visual designer`}
            width="1065"
            height="1278"
            loading="eager"
          />
          <figcaption className="mono-label">
            <Sparkle size={10} className="accent" /> Sujal Lohan · Visual designer
          </figcaption>
        </figure>
      </div>

      <ul className="stats" aria-label="At a glance">
        <li>
          <Link to="/work" className="stat">
            <span className="stat__num">{projects.length}</span>
            <span className="stat__label">Case studies</span>
            <span className="stat__hint mono-label">Brand · UI · Motion · 3D</span>
          </Link>
        </li>
        <li>
          <Link to="/services" className="stat">
            <span className="stat__num">{services.length}</span>
            <span className="stat__label">Disciplines</span>
            <span className="stat__hint mono-label">One designer, end to end</span>
          </Link>
        </li>
        <li>
          <Link to="/kind-words" className="stat">
            <span className="stat__num">{testimonials.length}</span>
            <span className="stat__label">Kind words</span>
            <span className="stat__hint mono-label">From clients &amp; collaborators</span>
          </Link>
        </li>
      </ul>

      <section className="section" aria-labelledby="toolkit">
        <div className="section__head">
          <div>
            <p className="mono-label">Toolkit</p>
            <h2 id="toolkit" className="h2">
              The tools <em>behind the work</em>
            </h2>
          </div>
          <p className="section__note">Pick a tool to see the projects made with it.</p>
        </div>
        <Toolkit />
      </section>

      <section className="section" aria-labelledby="philosophy">
        <p className="mono-label">Design philosophy</p>
        <h2 id="philosophy" className="h2">
          Design is the bridge <em>between ideas and people.</em>
        </h2>
        <div className="tiles">
          {philosophy.map((p, i) => (
            <div className="tile" key={p.title}>
              <span className="tile__no mono-label">0{i + 1}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="theory">
        <div className="section__head">
          <div>
            <p className="mono-label">Design theory</p>
            <h2 id="theory" className="h2">
              The principles <em>under the pixels</em>
            </h2>
          </div>
          <p className="section__note theory-hint">
            Spot them as 3D icons floating in the background, and click one to open the project it shaped.
          </p>
        </div>
        <TheoryCards />
      </section>

      <figure className="pullquote">
        <Sparkle size={18} className="accent" />
        <blockquote>“{quote.quote}”</blockquote>
        <figcaption className="mono-label">
          {quote.name} · {quote.role} · <Link to="/kind-words">More kind words</Link>
        </figcaption>
      </figure>

      <CtaStrip />
    </article>
  );
}
