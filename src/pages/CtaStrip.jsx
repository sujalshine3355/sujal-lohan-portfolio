import {Link} from "react-router-dom";
import {links} from "../data/site.js";
import {IconArrowRight, Sparkle} from "../components/Icons.jsx";

export default function CtaStrip({title = "Have a vision? Let's build it."}) {
  return (
    <section className="cta" aria-label="Start a project">
      <Sparkle size={22} className="cta__spark" />
      <div>
        <h2 className="h2">{title}</h2>
        <p>Brand identity, website, campaign, motion graphics or a 3D world. Tell me what you're making.</p>
      </div>
      <div className="cta__actions">
        <Link className="btn btn--primary" to="/contact">
          Start a project <IconArrowRight size={16} />
        </Link>
        <a className="btn btn--ghost" href={`mailto:${links.email}`}>
          {links.email}
        </a>
      </div>
    </section>
  );
}
