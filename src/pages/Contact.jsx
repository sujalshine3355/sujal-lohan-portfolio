import {useState} from "react";
import {links, socials} from "../data/site.js";
import {SOCIAL_ICONS, IconCopy, IconCheck, IconPhone, IconFile, IconArrowRight} from "../components/Icons.jsx";
import Crumb from "./Crumb.jsx";

const SERVICES = ["Brand identity", "Website / UI", "Motion & video", "3D design", "Social & campaigns", "Exhibition", "Something else"];

const encode = (data) =>
  Object.keys(data)
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(data[k])}`)
    .join("&");

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  // Netlify Forms: the static twin of this form lives in index.html.
  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    try {
      const res = await fetch("/", {
        method: "POST",
        headers: {"Content-Type": "application/x-www-form-urlencoded"},
        body: encode({"form-name": "project-brief", ...data})
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  };

  return (
    <article className="page contact">
      <Crumb />
      <h1 className="display reveal">
        <span className="line">Have a vision?</span>
        <span className="line" style={{"--d": 1}}>
          <em>Let's build it.</em>
        </span>
      </h1>
      <p className="lead">
        Brand identity, website, campaign, motion graphics, 3D or exhibition design. Send a short brief and I'll
        reply within two working days.
      </p>

      <div className="contact__grid">
        <form name="project-brief" method="POST" data-netlify="true" netlify-honeypot="bot-field" onSubmit={submit} className="form">
          <input type="hidden" name="form-name" value="project-brief" />
          <p className="sr-only">
            <label>
              Don't fill this out: <input name="bot-field" tabIndex={-1} autoComplete="off" />
            </label>
          </p>
          <div className="form__row">
            <label className="field">
              <span className="mono-label">Your name</span>
              <input name="name" required autoComplete="name" />
            </label>
            <label className="field">
              <span className="mono-label">Email</span>
              <input name="email" type="email" required autoComplete="email" />
            </label>
          </div>
          <fieldset className="field">
            <legend className="mono-label">What do you need?</legend>
            <div className="chips">
              {SERVICES.map((s) => (
                <label key={s} className="chip chip--check">
                  <input type="checkbox" name="services" value={s} />
                  <span>{s}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="field">
            <span className="mono-label">Tell me about the project</span>
            <textarea name="message" rows="5" required placeholder="What are you making, for whom, and by when?" />
          </label>
          <button className="btn btn--primary" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send brief"} <IconArrowRight size={16} />
          </button>
          <p className="form__status" role="status">
            {status === "sent" && "Thank you! Your brief is in. I'll get back to you soon."}
            {status === "error" && (
              <>
                That didn't go through. Please email me at <a href={`mailto:${links.email}`}>{links.email}</a>.
              </>
            )}
          </p>
        </form>

        <aside className="contact__side">
          <div className="contact__card">
            <p className="mono-label">Email</p>
            <a className="contact__big" href={`mailto:${links.email}`}>
              {links.email}
            </a>
            <button type="button" className="btn btn--ghost btn--sm" onClick={copy}>
              {copied ? <IconCheck size={14} /> : <IconCopy size={14} />} {copied ? "Copied" : "Copy email"}
            </button>
          </div>
          <div className="contact__card">
            <p className="mono-label">Phone</p>
            <a className="contact__big" href={links.phoneHref}>
              <IconPhone size={18} /> {links.phone}
            </a>
          </div>
          <div className="contact__card">
            <p className="mono-label">Elsewhere</p>
            <ul className="contact__socials">
              {socials
                .filter((s) => s.id !== "mail")
                .map(({id, label, href}) => {
                  const Icon = SOCIAL_ICONS[id];
                  return (
                    <li key={id}>
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        <Icon /> {label}
                      </a>
                    </li>
                  );
                })}
              <li>
                <a href={links.resume} target="_blank" rel="noopener noreferrer">
                  <IconFile /> Resume
                </a>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </article>
  );
}
