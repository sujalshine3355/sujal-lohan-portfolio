import {useEffect} from "react";
import {SITE_URL} from "../data/site.js";
import {OG_IMAGE, findRoute} from "../data/seo.js";

const upsertMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

// Keeps <title>, description, canonical, OG/Twitter and JSON-LD in step with
// the route. The prerendered HTML ships the same values for crawlers.
export default function useSeo(pathname, fallback = {}) {
  useEffect(() => {
    const r = findRoute(pathname) || {
      path: pathname,
      title: "Page not found | Sujal Lohan",
      description: "This page does not exist.",
      ...fallback
    };
    const url = `${SITE_URL}${r.path === "/" ? "/" : r.path}`;
    document.title = r.title;
    upsertMeta("name", "description", r.description);
    upsertMeta("property", "og:title", r.title);
    upsertMeta("property", "og:description", r.description);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:type", r.type || "website");
    upsertMeta("property", "og:image", r.image || OG_IMAGE);
    upsertMeta("name", "twitter:title", r.title);
    upsertMeta("name", "twitter:description", r.description);
    upsertMeta("name", "twitter:image", r.image || OG_IMAGE);

    let canon = document.head.querySelector('link[rel="canonical"]');
    if (!canon) {
      canon = document.createElement("link");
      canon.rel = "canonical";
      document.head.appendChild(canon);
    }
    canon.href = url;

    let ld = document.getElementById("route-ld");
    if (r.jsonLd) {
      if (!ld) {
        ld = document.createElement("script");
        ld.type = "application/ld+json";
        ld.id = "route-ld";
        document.head.appendChild(ld);
      }
      ld.textContent = JSON.stringify(r.jsonLd);
    } else if (ld) {
      ld.remove();
    }
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
}
