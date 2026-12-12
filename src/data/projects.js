// Case studies. Plain ESM so the prerender script can import it.
// Images live in /public/work/<folder>/<id>.webp; [id, width, height].

const img = (folder) => ([id, w, h], alt) => ({
  src: `/media/${folder}/${id}.webp`,
  w,
  h,
  alt
});

export const FILTERS = [
  {id: "all", label: "All"},
  {id: "branding", label: "Branding"},
  {id: "uiux", label: "UI/UX"},
  {id: "motion", label: "Motion"},
  {id: "3d", label: "3D"},
  {id: "social", label: "Social & Campaigns"},
  {id: "print", label: "Print & Posters"}
];

const web = img("website");
const d3 = img("3d-world");
const soc = img("social-sphere");
const br = img("brand-identity");
const vx = img("visual-explorations");
const vs = img("visual-stories");

const group = (title, text, folderFn, list, altBase) => ({
  title,
  text,
  images: list.map((it, i) => folderFn(it, `${altBase} ${i + 1}`))
});

export const projects = [
  {
    slug: "aurelle-website",
    title: "AURELLE",
    subtitle: "Luxury restaurant website design",
    category: "UI/UX · Website Design",
    year: 2026,
    filters: ["uiux"],
    featured: true,
    role: "UX research, UI design, design system",
    client: "Concept project",
    tools: ["Figma", "Framer"],
    deliverables: ["Responsive website", "Design system", "Prototype"],
    disciplines: ["UX Design", "UI Design", "Visual Design", "Interaction Design"],
    cover: web(["CnWwerh831XN7VSeqTUZ1PvaEgY", 1536, 1024], "AURELLE luxury restaurant website mockup on a laptop, UI/UX design by Sujal Lohan"),
    summary:
      "A refined website for a fine-dining restaurant that tells its story, shows off a curated menu and makes reserving a table effortless.",
    brief:
      "Luxury restaurants sell an experience before the first plate arrives. AURELLE needed a site that felt as considered as its dining room: warm, unhurried and premium, while still getting guests from curiosity to a confirmed reservation in a few taps.",
    approach:
      "I began with research and user personas (the special-occasion planner, the food explorer, the regular) and mapped each journey to a reservation. That shaped a lean information architecture: heritage, menus, ambience, stories and booking. A serif-led type system, a warm bronze palette and generous whitespace carry the luxury tone, and a reusable component library keeps every page consistent across desktop and mobile.",
    process: [
      ["Strategy", "Goals, audience and competitive scan of luxury dining sites."],
      ["Research & insights", "What guests look for before booking: menu, mood, proof, ease."],
      ["Personas & journeys", "Three personas mapped from discovery to reservation."],
      ["Information architecture", "A lean sitemap that keeps booking one tap away."],
      ["Wireframes", "Low-fi layouts to lock hierarchy before styling."],
      ["Visual design system", "Type, colour, imagery and components for every breakpoint."]
    ],
    outcome:
      "A complete, responsive UI with a reusable design system: elegant enough for the brand, and clear enough that booking a table never feels like work.",
    groups: [
      group(
        "Final UI designs",
        "Home, menu, ambience and reservation flows across breakpoints.",
        web,
        [
          ["BA3LHCv25ypyDBsqPtDm6t3xL0", 1681, 936],
          ["1fVaP7H0kB0JKmSIrc7UUlqIZk", 1692, 930],
          ["7Gxe8gKqIBEgt05PgYzjqs1V4", 1817, 866],
          ["B30RB2Uu8zUmFI5CM68kfk6loDM", 2240, 1260],
          ["FWpl2zWGRgFJhwjMvxizUuPHlTc", 1024, 1255],
          ["JnqfzSFXNb0sAZ47DjTrP6JpObQ", 1149, 1137],
          ["de2OpCoF5aes7XwGTeMoQGIy68", 1536, 1024],
          ["XN1k73rino3fq7W2TwahpL2uV4U", 2688, 1492]
        ],
        "AURELLE restaurant website screen"
      )
    ]
  },
  {
    slug: "motion-collection",
    title: "Motion Collection",
    subtitle: "Video editing & motion design reel",
    category: "Motion · Video Editing",
    year: 2026,
    filters: ["motion"],
    featured: false,
    role: "Editing, motion design, colour grading, VFX",
    client: "Personal & commercial",
    tools: ["Premiere Pro", "After Effects", "AI video tools"],
    deliverables: ["Short-form edits", "Motion graphics", "AI storytelling"],
    disciplines: ["Video Editing", "Motion Design", "Color Grading", "VFX", "Storytelling", "AI Video"],
    cover: img("motion")(["xk7gbK2tDIklfExufbrASFqA8E", 1536, 1024], "Motion Collection video editing timeline on a monitor, motion design by Sujal Lohan"),
    summary:
      "Cinematic edits, anime sequences and AI-generated stories, each cut with rhythm, emotion and detail.",
    brief:
      "Short-form video lives or dies in the first second. This collection is a showcase of range: how pacing, sound sync, transitions and grading change the way a story lands, from high-energy anime edits to quiet cinematic moments.",
    approach:
      "Each edit starts with the music. I map beats and emotional peaks, block the story, then layer transitions, speed ramps and VFX where they add energy, never just for show. Colour grading ties footage into one mood, and for AI storytelling I generate visuals, write and voice the narrative, and edit it like a film.",
    process: [
      ["Story & beat map", "Find the arc and mark the beats that carry it."],
      ["Rough cut", "Block the sequence for pacing before polish."],
      ["Motion & VFX", "Transitions, speed ramps, typography and effects."],
      ["Colour & sound", "Grade for mood; mix for impact."]
    ],
    outcome:
      "A reel that shows range across genres, from fast sync-heavy edits to emotional storytelling, ready for brands that need content people watch to the end.",
    videos: [
      {
        title: "Anime edits",
        text: "Fast-paced edits with dynamic transitions, beat sync and VFX.",
        items: ["ZQ59Vu1hLbWy9Q2GjXuiEJgjQY", "5n6hU0ekCuzaV1IY5u7gFoBMt4", "7f7p2mqx0vBgE5oGDefyDBc184", "CtFrOiaw0Vl7LFU0N2fAR7BNg"]
      },
      {
        title: "Cinematic real-life edits",
        text: "Real footage shaped with colour grading and motion graphics.",
        items: ["TrLnWssY4gUT285PSS4iLwKgqo", "VMRysFgCebfSLHIsdCqPSBsdDaA"]
      },
      {
        title: "AI storytelling",
        text: "AI-generated visuals with voiceover, edited into short films.",
        items: ["Xvt7Pp01PPN31ELd65kyx4w7ec", "0bUNgMNblHJjaMgFM4bFd8Xzcrw"]
      }
    ],
    groups: []
  },
  {
    slug: "3d-fantasy-world",
    title: "3D Fantasy World",
    subtitle: "Stylised environment & character design",
    category: "3D · Environment Design",
    year: 2026,
    filters: ["3d"],
    featured: true,
    role: "Modelling, texturing, shading, lighting, rendering",
    client: "Personal project",
    tools: ["Blender"],
    deliverables: ["Environment design", "Character design", "Asset creation", "Rendering"],
    disciplines: ["World Building", "Stylized Modeling", "Visual Storytelling"],
    cover: d3(["4e5ii9B6RicyEKChUW3nl82kJE", 1708, 921], "Low-poly fantasy kingdom rising from an open book, 3D render by Sujal Lohan"),
    summary:
      "A storybook kingdom that rises out of an open book, built as a handcrafted low-poly world in Blender.",
    brief:
      "The idea: what if a book's pages were the kingdom itself? The challenge was to build a whole world (castle, village, river, waterfall, characters) that reads clearly at a glance and still rewards a closer look.",
    approach:
      "I kept the style deliberately low-poly so shape and colour do the storytelling. The world was blocked out as a wireframe, checked in clay for silhouette and composition, then hand-painted and shaded with a custom Blender material setup before final lighting and assembly.",
    process: [
      ["01 · Wireframe", "Blocking the kingdom's layout and scale on the page."],
      ["02 · Clay render", "Neutral renders to judge form, silhouette and composition."],
      ["03 · Texture painting", "Hand-painted colour that keeps the storybook feel."],
      ["04 · Material setup", "A Blender shader system for water, foliage and stone."],
      ["05 · Final assembly", "Lighting, atmosphere and the final render."]
    ],
    outcome:
      "A finished hero render plus a full asset showcase, and a repeatable pipeline from blockout to beauty shot.",
    groups: [
      group("01 · Wireframe", "", d3, [["mQTPJjdZR5iRbz3zjgy2BSnfZyc", 1918, 938], ["VXlcJHjZXfbqbLlUqK1LuL90", 1176, 591]], "3D Fantasy World wireframe stage"),
      group("02 · Clay render", "", d3, [["kit73qozV8bu0WAijF5oImpn2E", 1918, 940], ["DrIUQ7YxvkVBgHAAaiUsDRC1pZE", 1125, 568]], "3D Fantasy World clay render"),
      group("03 · Texture painting", "", d3, [["RmlFPYtA9HPW3lugnfMicYxNvY0", 1918, 943], ["FjXVT0ZtCkbP1iCu1zsTwnMby0I", 1086, 587]], "3D Fantasy World texture painting"),
      group("04 · Material setup", "", d3, [["ovlK9YinltquxV12NF7bR3nV6L8", 1918, 942], ["g3FRwDWs5FR66WUsj7i5uTG1v8", 1097, 568]], "3D Fantasy World Blender material setup"),
      group("05 · Final assembly", "", d3, [["LIFP8usMZ91kauTAqptpqCZ74dY", 1918, 941], ["ngCONzKuJ3IBqpV9W7AMgYoho", 1357, 720]], "3D Fantasy World final assembly"),
      group("Final asset showcase", "", d3, [["vZArnHb09Ikyofbun95uiGlCpZs", 2172, 724]], "3D Fantasy World asset showcase")
    ]
  },
  {
    slug: "brand-identities",
    title: "Brand Identities",
    subtitle: "Pawora · Nexora · Viora",
    category: "Branding · Identity Design",
    year: 2026,
    filters: ["branding"],
    featured: true,
    role: "Brand strategy, logo design, visual identity",
    client: "Pet care, software & skincare brands",
    tools: ["Illustrator", "Photoshop"],
    deliverables: ["Logo", "Visual identity", "Brand guidelines", "Packaging"],
    disciplines: ["Brand Strategy", "Logo Design", "Typography", "Visual Design", "Art Direction"],
    cover: br(["rhqNJnN9zdeYKpRmANTcMk4zmA", 1536, 1024], "Pawora, Nexora and Viora brand identity mockups, branding by Sujal Lohan"),
    summary:
      "Three identities across three industries: a pet-care brand, a software company and a skincare line, each built from strategy outward.",
    brief:
      "Pawora (pet care), Nexora (technology) and Viora (skincare) speak to very different audiences. Each needed a mark and a system that felt instantly right for its category while still standing apart from competitors.",
    approach:
      "For each brand I defined positioning and personality first, then explored marks, type and colour that express it. Pawora gets warm, friendly forest greens; Nexora a sharp, electric tech gradient; Viora a calm sage-and-cream palette with botanical linework. Each system was then proven on real applications: packaging, devices, cards and bags.",
    process: [
      ["Discovery", "Audience, competitors and the one thing each brand must own."],
      ["Logo exploration", "Sketches to refined marks with clear rationale."],
      ["Visual system", "Type, colour, iconography and imagery rules."],
      ["Applications", "Packaging, stationery, digital and merch mockups."]
    ],
    outcome:
      "Three distinct, guideline-ready identities that look at home on a shelf, a screen and a business card.",
    groups: [
      group(
        "Identity systems & applications",
        "Logo, palette, typography and real-world mockups.",
        br,
        [
          ["bMU0pFHo4IztbiY4GviYfrtlw", 1536, 939],
          ["y91VuBXosNgQZTfPNqHvzstYIA", 1024, 1536],
          ["Sp6AGd9KUpY1SVtYcQPqeI0sNA0", 864, 1821],
          ["qGDa2vezOt941XI15SNvw7XJBao", 864, 1821]
        ],
        "Brand identity presentation board"
      )
    ]
  },
  {
    slug: "social-sphere",
    title: "Social Sphere",
    subtitle: "FlowSync · Candle brand · Bakery brand",
    category: "Social Media Design",
    year: 2026,
    filters: ["social"],
    featured: false,
    role: "Social strategy, art direction, post design",
    client: "SaaS, lifestyle & F&B brands",
    tools: ["Photoshop", "Illustrator", "Figma"],
    deliverables: ["Social media systems for 3 brands"],
    disciplines: ["Social Media Design", "Art Direction", "Marketing Design"],
    cover: soc(["3pwiKANYj5fuN3lXSBTrl6V661w", 1280, 777], "Instagram and Facebook post designs on phones, social media design by Sujal Lohan"),
    summary:
      "Social media systems for three brands, mixing creativity with strategy to build visibility and trust.",
    brief:
      "Three brands with three very different feeds: FlowSync, a workflow automation platform for startups; a handmade candle brand; and a modern bakery. Each needed a recognisable look that stays consistent post after post.",
    approach:
      "FlowSync got futuristic UI visuals and dashboard-style layouts that make a SaaS product feel tangible. The candle brand leans on earthy colours, elegant type and minimal packaging shots. The bakery is playful, with vibrant colour and food-forward photography. Each system uses templates so the brand stays on-voice at scale.",
    process: [
      ["Brand read", "Audience, tone and the content pillars that matter."],
      ["Visual system", "Grids, type, colour and reusable templates."],
      ["Post design", "Launches, promos, carousels and stories."],
      ["Consistency check", "Feed previews to make sure the grid works as a whole."]
    ],
    outcome:
      "Three cohesive feeds built for engagement and recognition: on-brand, scroll-stopping and easy to keep consistent.",
    groups: [
      group(
        "Brand feeds",
        "FlowSync, candle brand and bakery brand creatives.",
        soc,
        [
          ["4R7W6DdLNkaFKmfM0IrbOz9oJy4", 1609, 977],
          ["IXuaqJ4pf9pAmoxRX2Ty7iGNGc", 1254, 1254],
          ["Q3B1F2JsICPRzHhWtjxlpNk5FmM", 1536, 1024],
          ["bapB5awqSB4EIz4V5xaGUg7WBI", 2534, 3150],
          ["EPCwN9EqZtLGBUBvgjDdTH5EZMg", 4782, 2621],
          ["BcnGtAyxbB6ceGLoe0zx3CxZrBg", 4723, 3150],
          ["LrHzs7l9hlUD3ebtZHlMWsXYh4", 2434, 2190],
          ["w1Fji2VUppfjuYzn6YTIUgVZRzQ", 2344, 2108]
        ],
        "Social media post design"
      )
    ]
  },
  {
    slug: "visual-stories",
    title: "Visual Stories",
    subtitle: "Campaigns, social creatives & packaging",
    category: "Social · Campaign Creatives",
    year: 2026,
    filters: ["social", "print"],
    featured: false,
    role: "Art direction, campaign & packaging design",
    client: "Various brands",
    tools: ["Photoshop", "Illustrator"],
    deliverables: ["Social media creatives", "Ad campaigns", "Packaging"],
    disciplines: ["Visual Design", "Brand Design", "Marketing Design", "UI Design", "Art Direction"],
    cover: vs(["8OJnZto83MAqmWiB6NWN5ytvwiU", 1536, 1024], "3D social media icons around a heart message bubble, social campaign design by Sujal Lohan"),
    summary:
      "A collection across branding, digital marketing, packaging and campaigns: creatives built to stop the scroll and launch products.",
    brief:
      "Brands need a steady stream of content that still feels designed, not templated. This collection brings together campaign creatives, feed posts, carousels and packaging made to boost engagement and support launches.",
    approach:
      "Every piece starts from the brand's existing language and the single message it must deliver. Strong hierarchy, bold type and a clear focal point make each creative readable in under a second; the packaging work extends the same thinking to the shelf.",
    process: [
      ["Message first", "One idea per creative, ranked by what must be read first."],
      ["Layout & type", "Hierarchy that survives a thumb-scroll."],
      ["Art direction", "Imagery, colour and props that carry the mood."],
      ["Adaptation", "Resize and adapt across formats and platforms."]
    ],
    outcome:
      "A broad, consistent body of commercial work showing range across industries, formats and tones.",
    groups: [
      group("Campaign creatives", "", vs, [
        ["WnghJ1joCdTj4iiLIqbeHVoFfqg", 1254, 1254], ["XY57Uv3cGT5HYOpOegItk52Zmk", 1254, 1254], ["qm4zLqTpJjFdm74CKaUBMvKFYE", 1254, 1254],
        ["lnabGaiFhTlFIz70SuTtRNZhImQ", 1254, 1254], ["Dh5Z4wHDF5qm7CJ4NzJunZd1Eh0", 1254, 1254], ["2rUSMtNVsLMsKgtuI0BSfjEUI9A", 1254, 1254],
        ["nDd6itNT4PlbfKszgNOiwyShE", 1254, 1254], ["Fgui1h7f3d8ijDbGkV1oT0v36HY", 1254, 1254], ["vjsmAT5Z5dTleHEKIzXik12UPlU", 1254, 1254]
      ], "Campaign creative"),
      group("Feed posts", "", vs, [
        ["m2kFY6rjZmFR4dwstc2R5Nmfkc", 540, 540], ["UKXDh3y3UQiff78GQZRt9MQKZjY", 540, 540], ["8fOTOHEY1hzcZ2IVQ2m1GTcXV8", 540, 540],
        ["b2HKFMSBDHv0XGarxeosFFmGxxc", 540, 540], ["Q2KzEzhNm278pyGRYqnzMu02qs", 540, 540], ["adKin6tse9ZHxZCSCLBzA8AxA", 540, 540]
      ], "Social feed post"),
      group("Portrait posts & carousels", "", vs, [
        ["ohdUX0HPhrKm3Fjy0znUngXUqw", 1080, 1350], ["gtiqovotJx9to9Xy1QDCb7XrvQ", 1080, 1350], ["dQkWNUbyetmXpL0GhJbTrupOME8", 1080, 1350],
        ["hJOseE7lHTAbKDfrKioN7d2cNzw", 1080, 1350], ["Dq5UZEMZs84TMcPAJMORc9izlYo", 1080, 1350], ["7378hyR6vtUfxCFp2wA4D2KDM", 1080, 1350],
        ["ZwJzkTMiv60UH582YeSYReIjc", 864, 1080], ["ALEGDnAjrnKAPcZ1nz0U6j6fLg", 1080, 1350], ["MrBtJK9I0iuHWr8Bt4fVlVIRMNA", 1080, 1350],
        ["JynpkZOstpCuGefjeFl5YQBxW2w", 1080, 1350], ["SNdpT0H20Ta71mew3yLuJsxLPk", 1080, 1350]
      ], "Portrait social post"),
      group("Packaging & print", "", vs, [
        ["7N2cqRRwXv7GXmg98Sal4ZFs0GA", 1000, 1500], ["65uoA6uYnSX1gGxQIkF1sm0IAg", 736, 981], ["oZYiEUZuOHBVOXqZHkcgmxubLiY", 1086, 1448],
        ["0c4KQBv8n4GP8jWqgfxPy9zYhPA", 1086, 1448], ["0Dc31VTf0BGPVJJ0q9zfaHiA3E", 1086, 1448], ["aMqfaSzU7M6B4pS9NKO5NcdUOxM", 1086, 1448],
        ["rv6inc0tmwj22IK5Hxf1DUew", 1086, 1448], ["jWnPjPjSFRIswTWuJf2j5a6N0", 1086, 1448], ["9Xqjn8hISofOBrUCLyrETS0TceM", 1086, 1448],
        ["6h44jnKCiKcVffwons7yRbNd5k", 1086, 1448]
      ], "Packaging and print design"),
      group("Product & ad creatives", "", vs, [
        ["BbqgGjowy6bTGNskUXCFKsvTYA", 1254, 1254], ["hzIH0eQPZisBLCSZf30s3gih8Go", 1080, 1080], ["Mn9x8IRrXYgtWHSC01ZWCFsigA", 1080, 1080],
        ["MMkr34DWyR8vWVIlOIy8IfwdAqI", 1000, 1000], ["ZvjcKom6dXCTABVMdlsr0pg", 1000, 1000]
      ], "Product ad creative")
    ]
  },
  {
    slug: "visual-explorations",
    title: "Visual Explorations",
    subtitle: "Posters, typography & packaging concepts",
    category: "Print · Poster Design",
    year: 2025,
    filters: ["print"],
    featured: false,
    role: "Concept, art direction, typography",
    client: "Personal study",
    tools: ["Illustrator", "Photoshop"],
    deliverables: ["19 posters", "2 packaging concepts"],
    disciplines: ["Visual Storytelling", "Typography", "Art Direction"],
    cover: vx(["xfCI3Fp48qARVybZqUPFpTJmMm8", 1536, 1024], "Layered abstract panels of water, rock, fog and typography, visual exploration by Sujal Lohan"),
    summary:
      "A self-initiated study in how abstract shape, colour and type can express emotion, nature and sound.",
    brief:
      "Can a single shape and colour make you feel anger, or serenity? This exploration pushes abstract design as a language, across three poster series and two packaging concepts.",
    approach:
      "The Shades of Emotion series pairs one shape with one colour per feeling. Elemental Variations studies land, water and silence through texture and rhythm. Typographic Systems treats letters as structure and image. The constraint in every series: say more with less.",
    process: [
      ["The Shades of Emotion", "Anger, shyness, surprise, serenity, sadness and fear as shape + colour."],
      ["Elemental Variations", "Land, water and the sound of silence."],
      ["Typographic Systems", "Grids, letterforms and type as image."]
    ],
    outcome:
      "19 posters and 2 packaging concepts: a personal visual vocabulary that now feeds into client work.",
    groups: [
      group("The Shades of Emotion", "Six posters, one emotion each.", vx, [
        ["Aq8YgJxPWPY7VDXpActIegqHGOw", 3394, 4525], ["7iTWJkJkG2EKv7lEDduT2SV7zpg", 3394, 4525], ["rM6FbXI6bgQeTqsT2qd7mtyS0g", 3394, 4525],
        ["Ta1CRZ1tF9QIT9w6nodZFmn6CE", 3394, 4525], ["1gxYCJqQpfw0F9EK9IVIpMKnQKA", 3394, 4525], ["VBcJ2mUJrodbmcgk390cZJiysdE", 3394, 4525]
      ], "The Shades of Emotion poster"),
      group("Elemental Variations", "Land, water and the sound of silence.", vx, [
        ["JLapTDRqm5C7h0elotoLkVis3Ho", 3506, 4381], ["xwdKkcn88cPPHCjwWUPWQCPQS4", 3506, 4381], ["zNaTSRSq6c38lCpZVhXPErYZgA", 3506, 4381],
        ["n5eh34656Cpqaos9lFhSC4pcrQ", 3506, 4381], ["ZtHzjwIuX4eXedax1u33olQRFN0", 3506, 4381], ["7jpxlKtuNdN0FlLfSQZCoNzbU", 3506, 4381],
        ["YbIU8SxRF5uozMFgkmJ7bUamcCo", 3394, 4244], ["A7t0uFDp5bWJR5vz3g29a2SNqoE", 3394, 4244], ["Uw8WSuCwbhkOxoJekr36GWTeJA", 3394, 4244]
      ], "Elemental Variations poster"),
      group("Typographic Systems & packaging", "", vx, [
        ["2fRXSXC760DIrijQ6ty89byk", 1047, 978], ["U46xHkR79y2tfCnaMDL1Or4obkw", 1054, 1492], ["yh6d0KSOsBPMFh3LRtdUuCC1UAg", 1054, 1492],
        ["9de59HHelt10DB443wm8xqbCYaU", 1054, 1492], ["kYSdf1DFk64RHdF4FacXD0iKK0", 1054, 1492], ["bZasMwHMv9GysnALB5HAHL6Et8U", 1054, 1492],
        ["q2XRtstnZuYpjeZmPI6839x40", 1054, 1492], ["55eIcBKSdUiR6zFyEHZTs1XC54", 1054, 1492], ["lXjxWWqW57XPFog6B3RSqSysM", 1054, 1492]
      ], "Typographic Systems design")
    ]
  }
];

export const getProject = (slug) => projects.find((p) => p.slug === slug);

export const latestWork = ["aurelle-website", "motion-collection", "3d-fantasy-world"].map(getProject);
export const featuredWork = projects.filter((p) => p.featured);
