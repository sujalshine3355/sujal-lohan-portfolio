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

// Short (<= ~60 chars), keyword-first titles so results aren't truncated.
const PROJECT_TITLES = {
  "aurelle-website": "AURELLE Restaurant Website: UI/UX Case Study | Sujal Lohan",
  "motion-collection": "Motion Graphics & Video Editing Reel | Sujal Lohan",
  "3d-fantasy-world": "3D Fantasy World Made in Blender | Sujal Lohan",
  "brand-identities": "Brand Identity & Logo Design Case Studies | Sujal Lohan",
  "social-sphere": "Social Media Design for Three Brands | Sujal Lohan",
  "visual-stories": "Campaign & Social Creative Design | Sujal Lohan",
  "visual-explorations": "Poster & Typography Design Series | Sujal Lohan"
};

const crumbs = (name, path) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    {"@type": "ListItem", position: 1, name: "Home", item: SITE_URL},
    {"@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}`}
  ]
});
const pageLd = (type, name, path, extra = {}) => ({
  "@context": "https://schema.org",
  "@graph": [
    {"@type": type, name, url: `${SITE_URL}${path}`, about: {"@id": personId}, isPartOf: {"@id": `${SITE_URL}/#website`}, ...extra},
    crumbs(name, path)
  ]
});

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
    title: "Sujal Lohan | Freelance Graphic, Brand & UI/UX Designer in India",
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
    title: "Design Portfolio: Branding, UI/UX, Motion & 3D | Sujal Lohan",
    description:
      "Selected case studies by Sujal Lohan: brand identities, a luxury restaurant website, motion graphics, a Blender 3D world, social media design and poster series.",
    h1: "Selected work",
    jsonLd: pageLd("CollectionPage", "Work", "/work", {
      mainEntity: {
        "@type": "ItemList",
        itemListElement: projects.map((p, i) => ({"@type": "ListItem", position: i + 1, url: `${SITE_URL}/work/${p.slug}`, name: p.title}))
      }
    })
  },
  {
    path: "/services",
    title: "Freelance Design Services: Logo, Website, Motion | Sujal Lohan",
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
    title: "Client Testimonials | Sujal Lohan, Visual Designer",
    description:
      "What clients and collaborators say about working with Sujal Lohan on branding, websites and design projects.",
    h1: "Kind words",
    jsonLd: pageLd("WebPage", "Kind words", "/kind-words")
  },
  {
    path: "/contact",
    title: "Hire a Freelance Designer in India | Contact Sujal Lohan",
    description:
      "Start a project with Sujal Lohan: brand identity, website, campaign, motion graphics or 3D design. Email, phone and a quick project brief form.",
    h1: "Let's build it",
    jsonLd: pageLd("ContactPage", "Contact", "/contact")
  },
  ...projects.map((p) => ({
    path: `/work/${p.slug}`,
    title: PROJECT_TITLES[p.slug] || `${p.title} | Sujal Lohan`,
    description: p.summary,
    h1: `${p.title}: ${p.subtitle}`,
    image: `${SITE_URL}/og/${p.slug}.jpg`,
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
