// Single source of truth for profile content. Plain ESM (no JSX, no asset
// imports) so scripts/prerender.mjs can import it in Node too.

// Set SITE_URL in Netlify (Site settings > Environment variables) to the real
// domain; Netlify's own URL variable is the fallback, then a placeholder.
/* global __SITE_URL__ */
export const SITE_URL = (
  typeof __SITE_URL__ !== "undefined"
    ? __SITE_URL__
    : globalThis.process?.env?.SITE_URL || globalThis.process?.env?.URL || "https://sujal-lohan.netlify.app"
).replace(/\/$/, "");

export const profile = {
  firstName: "Sujal",
  lastName: "Lohan",
  fullName: "Sujal Lohan",
  title: "Visual Designer",
  subtitle: "Brand · UI/UX · Motion · 3D",
  location: "India",
  since: 2023,
  available: true,
  headline: ["Visual designer shaping", "brands, screens", "and stories."],
  lead:
    "Brand identities, websites, motion and 3D worlds, designed with strategy first and polished down to the pixel.",
  bio: [
    "I'm Sujal, a multidisciplinary visual designer and freelance graphic designer from India, creating since 2023. I build brand identities, UI/UX and website designs, motion graphics, video edits and stylised 3D worlds for startups, D2C brands and studios.",
    "Every project starts with the problem, not the palette. I research, map the story and set a visual system, then carry it across every touchpoint: a logo, a landing page, a launch reel or a 3D render. Design is more than decoration; it's the bridge between ideas and people."
  ],
  portrait: "/brand/portrait.webp",
  logo: "/brand/logo.webp"
};

export const links = {
  email: "creatives.sujal@gmail.com",
  phone: "+91 98966 03159",
  phoneHref: "tel:+919896603159",
  // Same number on WhatsApp (confirm with Sujal before launch).
  whatsapp: "https://wa.me/919896603159?text=" + encodeURIComponent("Hi Sujal, I saw your portfolio and have a project in mind."),
  resume:
    "https://drive.google.com/file/d/13FmkKyx1Sj3xDPklRZ_BD2kFNkMQvfbM/view?usp=drive_link",
  moreVideos:
    "https://drive.google.com/drive/folders/1Mv3VvGIPWLuoqAZ_3OvLBmER_qNozKrY?usp=drive_link",
  instagram: "https://www.instagram.com/sujal.creative_work",
  linkedin: "https://www.linkedin.com/in/sujal-lohan",
  youtube: "https://www.youtube.com/@Sujal-creative"
};

export const socials = [
  {id: "instagram", label: "Instagram", href: links.instagram},
  {id: "linkedin", label: "LinkedIn", href: links.linkedin},
  {id: "youtube", label: "YouTube", href: links.youtube},
  {id: "mail", label: "Email", href: `mailto:${links.email}`}
];

export const services = [
  {
    id: "brand",
    no: "01",
    title: "Brand Identity",
    blurb:
      "Logos and visual systems that give a brand a face, a voice and rules to grow with.",
    items: ["Logos", "Brand guidelines", "Packaging", "Visual systems"],
    work: "brand-identities"
  },
  {
    id: "web",
    no: "02",
    title: "Website & UI/UX Design",
    blurb:
      "Research-led interfaces, from personas and wireframes to a responsive, polished UI.",
    items: ["Landing pages", "Portfolio websites", "Business websites", "UI concepts"],
    work: "aurelle-website"
  },
  {
    id: "motion",
    no: "03",
    title: "Motion Graphics & Video",
    blurb:
      "Edits with rhythm: reels, explainers and promos that are cut, graded and animated to hold attention.",
    items: ["Reels & short-form", "Explainer videos", "Promotional videos", "Colour grading & VFX"],
    work: "motion-collection"
  },
  {
    id: "3d",
    no: "04",
    title: "3D Design",
    blurb:
      "Stylised environments, characters and product renders modelled and shaded in Blender.",
    items: ["Environment design", "Character & asset modelling", "Product renders", "Texturing & lighting"],
    work: "3d-fantasy-world"
  },
  {
    id: "campaign",
    no: "05",
    title: "Campaign & Social Creatives",
    blurb:
      "Scroll-stopping social systems and ad creatives that keep a brand consistent across every post.",
    items: ["Social media campaigns", "Ad creatives", "Launch campaigns", "Content design"],
    work: "social-sphere"
  },
  {
    id: "exhibition",
    no: "06",
    title: "Exhibition Design",
    blurb:
      "Booths, standees and event branding that bring a brand into physical space.",
    items: ["Exhibition stalls", "Booths", "Standees", "Event branding"],
    onRequest: true
  }
];

export const philosophy = [
  {
    title: "Clarity before creativity",
    text:
      "Good design starts with understanding the problem. Before colour or type, I get clear on who it's for and what it has to do."
  },
  {
    title: "Strategy shapes design",
    text:
      "Every visual decision should serve a bigger goal: recognition, conversion or trust. Aesthetics follow purpose."
  }
];

export const testimonials = [
  {
    quote:
      "Sujal has an exceptional eye for design and branding. She understood our vision quickly and transformed it into a polished visual identity that perfectly represented our business.",
    name: "Arjun Mehta",
    role: "Marketing Director"
  },
  {
    quote:
      "Working with Sujal was smooth and professional. Her creativity, attention to detail, and ability to deliver high-quality designs on time made the entire process effortless.",
    name: "Priyag K.",
    role: "Sr. Designer"
  },
  {
    quote:
      "From the first concept to the final delivery, Sujal consistently exceeded expectations. Her design solutions helped us create a stronger and more memorable brand presence.",
    name: "Nitin Verma",
    role: "Startup Founder"
  },
  {
    quote:
      "Sujal combines creativity with strategic thinking. The website and branding work she delivered not only looked great but also improved how our audience interacted with our brand.",
    name: "Omkar H.",
    role: "Frontend Developer"
  }
];

export const tools = [
  {id: "figma", name: "Figma", use: "UI/UX, web & social layouts"},
  {id: "photoshop", name: "Adobe Photoshop", use: "Compositing, social & ad creatives"},
  {id: "illustrator", name: "Adobe Illustrator", use: "Logos, identities & posters"},
  {id: "premiere", name: "Adobe Premiere Pro", use: "Video editing & colour grading"},
  {id: "aftereffects", name: "Adobe After Effects", use: "Motion graphics & VFX"},
  {id: "blender", name: "Blender", use: "3D modelling, shading & rendering"},
  {id: "framer", name: "Framer", use: "Website builds & prototypes"},
  {id: "ai-video", name: "AI video tools", use: "Generative visuals & AI storytelling"}
];

export const getTool = (id) => tools.find((t) => t.id === id);
