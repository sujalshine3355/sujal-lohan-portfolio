import {testimonials} from "../data/site.js";
import {Sparkle} from "../components/Icons.jsx";
import Crumb from "./Crumb.jsx";
import CtaStrip from "./CtaStrip.jsx";

export default function KindWords() {
  return (
    <article className="page kind">
      <Crumb />
      <h1 className="display reveal">
        <span className="line">
          Kind <em>words</em>
        </span>
      </h1>
      <p className="lead">From founders, marketers and the designers and developers I've worked alongside.</p>
      <ul className="quotes">
        {testimonials.map((t, i) => (
          <li key={t.name} className="quote" style={{"--i": i}}>
            <Sparkle size={16} className="accent" />
            <blockquote>“{t.quote}”</blockquote>
            <p className="quote__who">
              <span className="quote__avatar" aria-hidden="true">
                {t.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <span>
                <strong>{t.name}</strong>
                <span className="mono-label">{t.role}</span>
              </span>
            </p>
          </li>
        ))}
      </ul>
      <CtaStrip title="Want to be the next one?" />
    </article>
  );
}
