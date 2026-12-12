// Per-route SEO data, shared by the runtime hook and scripts/prerender.mjs.
import {SITE_URL, profile, links, services} from "./site.js";
import {theories} from "./theories.js";
import {projects} from "./projects.js";

const SUFFIX = "Sujal Lohan – Visual Designer";
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;

const personId = `${SITE_URL}/#person`;

export const personLd = {
  "@type": "Person",
  "@id": personId,
  name: profile.fullName,
  jobTitle: "Visual Designer",
  url: SITE_URL,
  image: `${SITE_URL}${profile.portrait}`,
  email: `mailto:${links.email}`,
  address: {"@type": "PostalAddress", addressCountry: "IN"},
  sameAs: [links.linkedin, links.instagram, links.youtube],
  knowsAbout: [
    "Brand identity design",
    "Logo design",
    "UI/UX design",
    "Web design",
    "Motion graphics",
    "Video editing",
    "3D modelling",
    "Social media design",
    ...theories.map((t) => t.name)
  ]
};

const homeLd = {
  "@context": "https://schema.org",
  "@graph": [
    personLd,
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#service`,
      name: `${profile.fullName} Design Studio`,
      url: SITE_URL,
      image: `${SITE_URL}${profile.portrait}`,
      provider: {"@id": personId},
      areaServed: "Worldwide",
      serviceType: services.map((s) => s.title)
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: profile.fullName,
      publisher: {"@id": personId}
    }
  ]
};

const projectLd = (p) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": p.slug === "aurelle-website" ? "WebSite" : "CreativeWork",
      name: `${p.title}: ${p.subtitle}`,
      description: p.summary,
      url: `${SITE_URL}/work/${p.slug}`,
      image: [`${SITE_URL}${p.cover.src}`],
      creator: {"@type": "Person", "@id": personId, name: profile.fullName},
      dateCreated: String(p.year),
      genre: p.category,
      keywords: p.disciplines.join(", ")
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {"@type": "ListItem", position: 1, name: "Home", item: SITE_URL},
        {"@type": "ListItem", position: 2, name: "Work", item: `${SITE_URL}/work`},
        {"@type": "ListItem", position: 3, name: p.title, item: `${SITE_URL}/work/${p.slug}`}
      ]
    }
  ]
});

export const routes = [
  {
    path: "/",
    title: "Sujal Lohan – Visual Designer | Brand Identity, UI/UX & Motion",
    description:
      "Sujal Lohan is a visual designer in India crafting brand identities, UI/UX and website design, motion graphics, video edits and 3D worlds for startups and brands.",
    h1: "Sujal Lohan, visual designer",
    body: [
      "Sujal Lohan is a visual designer in India crafting brand identities, UI/UX and website design, motion graphics, video edits and 3D worlds for startups and brands.",
      `Design theory in practice: ${theories.map((t) => `${t.name} (${t.projectTitle})`).join(", ")}.`
    ],
    jsonLd: homeLd
  },
  {
    path: "/work",
    title: `Work | ${SUFFIX}`,
    description:
      "Selected case studies by Sujal Lohan: brand identities, a luxury restaurant website, motion graphics, a Blender 3D world, social media design and poster series.",
    h1: "Selected work"
  },
  {
    path: "/services",
    title: `Services | ${SUFFIX}`,
    description:
      "Brand identity, website & UI/UX design, motion graphics & video editing, 3D design, campaign creatives and exhibition design: freelance design services by Sujal Lohan.",
    h1: "Services",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      name: `${profile.fullName}, design services`,
      url: `${SITE_URL}/services`,
      provider: {"@id": personId},
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Design services",
        itemListElement: services.map((s) => ({
          "@type": "Offer",
          itemOffered: {"@type": "Service", name: s.title, description: s.blurb}
        }))
      }
    }
  },
  {
    path: "/kind-words",
    title: `Kind Words | ${SUFFIX}`,
    description:
      "What clients and collaborators say about working with Sujal Lohan on branding, websites and design projects.",
    h1: "Kind words"
  },
  {
    path: "/contact",
    title: `Contact | ${SUFFIX}`,
    description:
      "Start a project with Sujal Lohan: brand identity, website, campaign, motion graphics or 3D design. Email, phone and a quick project brief form.",
    h1: "Let's build it"
  },
  ...projects.map((p) => ({
    path: `/work/${p.slug}`,
    title: `${p.title}: ${p.subtitle} | ${SUFFIX}`,
    description: p.summary,
    h1: `${p.title}: ${p.subtitle}`,
    image: `${SITE_URL}${p.cover.src}`,
    imageAlt: p.cover.alt,
    type: "article",
    jsonLd: projectLd(p),
    body: [p.brief, p.approach, p.outcome]
  }))
];

export const findRoute = (path) => {
  const clean = path !== "/" ? path.replace(/\/+$/, "") : "/";
  return routes.find((r) => r.path === clean);
};
