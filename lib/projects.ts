export type GalleryLayout = "wide" | "full" | "feature" | "portrait" | "cinema";

export type GalleryFrame = {
  src: string;
  alt: string;
  title: string;
  layout: GalleryLayout;
};

export type Project = {
  slug: string;
  index: string;
  title: string;
  metaTitle: string;
  folderTitle: string;
  category: string;
  year: string;
  image: string;
  heroAlt: string;
  tagline: string;
  statement: string;
  accent: string;
  description: string;
  specs: { label: string; value: string }[];
  credits: { role: string; name: string }[];
  gallery: GalleryFrame[];
  previews: string[];
};

export const projects: Project[] = [
  {
    slug: "citychild",
    index: "01",
    title: "CITYCHILD",
    metaTitle: "Citychild",
    folderTitle: "CITYCHILD",
    category: "CHARACTER WORLD",
    year: "2025",
    image: "/featured-work/work-1.jpg",
    heroAlt:
      "Citychild key art: a girl with black bangs and red eyes standing before a crowd of blue faces",
    tagline: "Streets With a Pulse",
    statement:
      "A CHARACTER WORLD BUILT FROM NEON ALLEYS AND QUIET ROOFTOPS, CITYCHILD FOLLOWS ONE GIRL THROUGH A METROPOLIS THAT FEELS LOUDER, BRIGHTER AND A LITTLE MORE ALIVE THAN IT HAS ANY RIGHT TO.",
    accent: "A LITTLE MORE ALIVE THAN IT HAS ANY RIGHT TO.",
    description:
      "Citychild is a character world about one girl, a restless metropolis and the crowd that never quite looks away.",
    specs: [
      { label: "Cycle", value: "2025" },
      { label: "Form", value: "CHARACTER WORLD" },
      { label: "Medium", value: "3D CHARACTER DESIGN" },
      { label: "Studio", value: "POLITE CHAOS" },
    ],
    credits: [
      { role: "Art Direction", name: "LINA DUARTE" },
      { role: "Vision Lead", name: "KENJI MORI" },
    ],
    gallery: [
      {
        src: "/spotlight/spotlight-1.jpg",
        alt: "Citychild still: a girl with red eyes and dark bangs framed by a pale green alley",
        title: "Alley watch",
        layout: "wide",
      },
      {
        src: "/work/work_1_1.jpg",
        alt: "Citychild character portrait: a girl in a dark coat with red eyes and a blue headband",
        title: "First pass",
        layout: "portrait",
      },
      {
        src: "/spotlight/spotlight-4.jpg",
        alt: "Citychild still: a girl with a glowing blue headband staring forward against a teal sky",
        title: "Blue hour",
        layout: "wide",
      },
      {
        src: "/work/work_1_2.jpg",
        alt: "Citychild character study: a girl looking up in an orange and black jacket against green architecture",
        title: "Look up",
        layout: "portrait",
      },
      {
        src: "/spotlight/spotlight-12.jpg",
        alt: "Citychild still: a sharp side profile of a girl with red eyes against a bright white sky",
        title: "Street level",
        layout: "cinema",
      },
    ],
    previews: ["/work/work_1_1.jpg", "/work/work_1_2.jpg", "/work/work_1_3.jpg"],
  },
  {
    slug: "chrome-saint",
    index: "02",
    title: "CHROME SAINT",
    metaTitle: "Chrome Saint",
    folderTitle: "CHROME SAINT",
    category: "METALLIC STUDY",
    year: "2025",
    image: "/featured-work/work-2.jpg",
    heroAlt:
      "Chrome Saint key art: a polished chrome figure with a bowed head against a warm yellow backdrop",
    tagline: "Made of Mirrors",
    statement:
      "A METALLIC STUDY IN LIGHT AND REFLECTION, CHROME SAINT POLISHES EVERY SURFACE UNTIL THE FIGURE AND THE MATERIAL BECOME ONE — SERENE, SHARP AND ALMOST IMPOSSIBLE TO PIN DOWN.",
    accent: "ALMOST IMPOSSIBLE TO PIN DOWN.",
    description:
      "Chrome Saint is a metallic study in light and reflection, where every polished surface turns the figure into pure material.",
    specs: [
      { label: "Cycle", value: "2025" },
      { label: "Form", value: "METALLIC STUDY" },
      { label: "Medium", value: "3D MATERIAL & LIGHT STUDY" },
      { label: "Studio", value: "POLITE CHAOS" },
    ],
    credits: [
      { role: "Art Direction", name: "KENJI MORI" },
      { role: "Vision Lead", name: "FELIX TURNER" },
    ],
    gallery: [
      {
        src: "/spotlight/spotlight-3.jpg",
        alt: "Chrome Saint still: a chrome figure with glowing fingers against a clear blue sky",
        title: "Glow study",
        layout: "wide",
      },
      {
        src: "/work/work_2_1.jpg",
        alt: "Chrome Saint study: a faceless chrome bust catching a red reflection on white",
        title: "Faceless",
        layout: "portrait",
      },
      {
        src: "/spotlight/spotlight-10.jpg",
        alt: "Chrome Saint still: a polished chrome figure leaning back against a warm yellow backdrop",
        title: "Gilded chrome",
        layout: "wide",
      },
      {
        src: "/work/work_2_3.jpg",
        alt: "Chrome Saint study: a chrome figure lifting a glowing hand against a blue sky",
        title: "Hot metal",
        layout: "portrait",
      },
      {
        src: "/work/work_2_2.jpg",
        alt: "Chrome Saint study: a full-length polished chrome figure against a yellow backdrop",
        title: "Procession",
        layout: "portrait",
      },
    ],
    previews: ["/work/work_2_1.jpg", "/work/work_2_2.jpg", "/work/work_2_3.jpg"],
  },
  {
    slug: "gunmetal-dream",
    index: "03",
    title: "GUNMETAL DREAM",
    metaTitle: "Gunmetal Dream",
    folderTitle: "G-DREAM",
    category: "DIGITAL ART SERIES",
    year: "2025",
    image: "/featured-work/work-3.jpg",
    heroAlt:
      "Gunmetal Dream key art: a man in round glasses and a moustache aiming a camera against red",
    tagline: "Engineered Perfection",
    statement:
      "A VISUAL NARRATIVE SET IN A METALLIC DREAMSCAPE, GUNMETAL DREAM EXPLORES THE TENSION BETWEEN MACHINE AND MEMORY WHERE EMOTION FLICKERS INSIDE ENGINEERED PERFECTION.",
    accent: "ENGINEERED PERFECTION.",
    description:
      "Gunmetal Dream is a digital art series exploring the tension between machine and memory, where emotion flickers inside engineered perfection.",
    specs: [
      { label: "Cycle", value: "2025" },
      { label: "Form", value: "DIGITAL ART SERIES" },
      { label: "Medium", value: "3D DESIGN AND MOTION" },
      { label: "Studio", value: "POLITE CHAOS" },
    ],
    credits: [
      { role: "Art Direction", name: "MIRA TRENT" },
      { role: "Vision Lead", name: "KAEL MORROW" },
    ],
    gallery: [
      {
        src: "/project/sample-project-2.jpg",
        alt: "Gunmetal Dream still: a chrome-blue face divided by a thin red seam",
        title: "Chrome portrait",
        layout: "wide",
      },
      {
        src: "/project/sample-project-3.jpg",
        alt: "Gunmetal Dream still: a sculpted white bloom with a vivid red heart",
        title: "Bloom study 01",
        layout: "feature",
      },
      {
        src: "/project/sample-project-4.jpg",
        alt: "Gunmetal Dream still: a dark stone-faced figure with glowing red eyes",
        title: "Fracture / Stoneface",
        layout: "full",
      },
      {
        src: "/project/sample-project-5.jpg",
        alt: "Gunmetal Dream still: a hooded figure in red glasses holding a camera",
        title: "Heat signature",
        layout: "feature",
      },
      {
        src: "/project/sample-project-6.jpg",
        alt: "Gunmetal Dream still: a pale metallic flower opening around a red core",
        title: "Bloom study 02",
        layout: "cinema",
      },
    ],
    previews: ["/work/work_3_1.jpg", "/work/work_3_2.jpg", "/work/work_3_3.jpg"],
  },
  {
    slug: "stoneface",
    index: "04",
    title: "STONEFACE",
    metaTitle: "Stoneface",
    folderTitle: "STONEFACE",
    category: "FRAGMENTED PORTRAITS",
    year: "2025",
    image: "/featured-work/work-4.jpg",
    heroAlt:
      "Stoneface key art: a face dissolving into camouflage fragments on a dark olive background",
    tagline: "Faces in Pieces",
    statement:
      "A SERIES OF FRAGMENTED PORTRAITS ASSEMBLED FROM STONE, CAMOUFLAGE AND CODE, STONEFACE ASKS WHAT REMAINS OF A PERSON WHEN THE SURFACE REFUSES TO HOLD STILL.",
    accent: "REFUSES TO HOLD STILL.",
    description:
      "Stoneface is a series of fragmented portraits assembled from stone, camouflage and code, asking what remains when the surface refuses to hold still.",
    specs: [
      { label: "Cycle", value: "2025" },
      { label: "Form", value: "FRAGMENTED PORTRAITS" },
      { label: "Medium", value: "SCULPTURE & TEXTURE DESIGN" },
      { label: "Studio", value: "POLITE CHAOS" },
    ],
    credits: [
      { role: "Art Direction", name: "KENJI MORI" },
      { role: "Vision Lead", name: "LINA DUARTE" },
    ],
    gallery: [
      {
        src: "/spotlight/spotlight-9.jpg",
        alt: "Stoneface still: a dark armoured figure with glowing red eyes against a red wall",
        title: "Sentinel",
        layout: "wide",
      },
      {
        src: "/work/work_4_2.jpg",
        alt: "Stoneface study: a face made of shattered camouflage fragments on dark olive",
        title: "Camouflage",
        layout: "portrait",
      },
      {
        src: "/spotlight/spotlight-16.jpg",
        alt: "Stoneface still: a hooded figure with glowing red eyes in dark steel armour",
        title: "Armoured",
        layout: "wide",
      },
      {
        src: "/work/work_4_1.jpg",
        alt: "Stoneface study: a bust built from a lattice of dark green fragments",
        title: "Lattice",
        layout: "portrait",
      },
      {
        src: "/work/work_4_3.jpg",
        alt: "Stoneface study: a hooded figure in geometric cream and black panels",
        title: "Geometry",
        layout: "portrait",
      },
    ],
    previews: ["/work/work_4_1.jpg", "/work/work_4_2.jpg", "/work/work_4_3.jpg"],
  },
  {
    slug: "amber-cloak",
    index: "05",
    title: "AMBER CLOAK",
    metaTitle: "Amber Cloak",
    folderTitle: "AMBER CLOAK",
    category: "COLOUR EXPERIMENTS",
    year: "2025",
    image: "/featured-work/work-5.jpg",
    heroAlt:
      "Amber Cloak key art: a figure in an orange scarf and dark cloak against a glowing yellow backdrop",
    tagline: "Worn Like Sunlight",
    statement:
      "COLOUR EXPERIMENTS WRAPPED AROUND A SINGLE FIGURE, AMBER CLOAK EXPLORES HOW ONE SHADE OF WARMTH CAN CHANGE THE TEMPERATURE OF AN ENTIRE FRAME.",
    accent: "THE TEMPERATURE OF AN ENTIRE FRAME.",
    description:
      "Amber Cloak is a colour experiment wrapped around a single figure, testing how one shade of warmth can change the temperature of a frame.",
    specs: [
      { label: "Cycle", value: "2025" },
      { label: "Form", value: "COLOUR EXPERIMENTS" },
      { label: "Medium", value: "COLOUR & LIGHT EXPLORATION" },
      { label: "Studio", value: "POLITE CHAOS" },
    ],
    credits: [
      { role: "Art Direction", name: "AMARA SINGH" },
      { role: "Vision Lead", name: "ISOLDE REY" },
    ],
    gallery: [
      {
        src: "/spotlight/spotlight-7.jpg",
        alt: "Amber Cloak still: a boy in an orange scarf and dark cloak against pale yellow",
        title: "Amber study",
        layout: "wide",
      },
      {
        src: "/work/work_5_1.jpg",
        alt: "Amber Cloak study: a figure in a bucket hat wrapped in a lime cloak",
        title: "Under the brim",
        layout: "portrait",
      },
      {
        src: "/spotlight/spotlight-8.jpg",
        alt: "Amber Cloak still: a figure in yellow sunglasses and a bright green scarf",
        title: "Citrus",
        layout: "feature",
      },
      {
        src: "/work/work_5_3.jpg",
        alt: "Amber Cloak study: a figure in a yellow cloak and yellow sunglasses",
        title: "Golden hour",
        layout: "portrait",
      },
      {
        src: "/spotlight/spotlight-5.jpg",
        alt: "Amber Cloak colour study: a translucent green glass face with glossy highlights",
        title: "Glass bloom",
        layout: "cinema",
      },
    ],
    previews: ["/work/work_5_1.jpg", "/work/work_5_2.jpg", "/work/work_5_3.jpg"],
  },
  {
    slug: "paper-blade",
    index: "06",
    title: "PAPER BLADE",
    metaTitle: "Paper Blade",
    folderTitle: "PAPER BLADE",
    category: "CHARACTER & MOTION",
    year: "2025",
    image: "/featured-work/work-6.jpg",
    heroAlt:
      "Paper Blade key art: a masked ninja in a pink hoodie crouching with a short sword",
    tagline: "Sharp, Folded, Alive",
    statement:
      "CUT FROM PAPER AND SHADOW, PAPER BLADE IS A CHARACTER AND MOTION STUDY ABOUT PRECISION WITH A GRIN — EVERY FOLD, GLINT AND STEP TUNED TO FEEL FAST, LIGHT AND JUST DANGEROUS ENOUGH.",
    accent: "JUST DANGEROUS ENOUGH.",
    description:
      "Paper Blade is a character and motion study about precision with a grin, tuned to feel fast, light and just dangerous enough.",
    specs: [
      { label: "Cycle", value: "2025" },
      { label: "Form", value: "CHARACTER & MOTION" },
      { label: "Medium", value: "CHARACTER ANIMATION & MOTION" },
      { label: "Studio", value: "POLITE CHAOS" },
    ],
    credits: [
      { role: "Art Direction", name: "AMARA SINGH" },
      { role: "Vision Lead", name: "FELIX TURNER" },
    ],
    gallery: [
      {
        src: "/spotlight/spotlight-15.jpg",
        alt: "Paper Blade still: a masked ninja in a pink hoodie drawing a short sword",
        title: "Ready stance",
        layout: "wide",
      },
      {
        src: "/work/work_6_1.jpg",
        alt: "Paper Blade study: a pink-hooded ninja crouching with a blade on a dark backdrop",
        title: "First draw",
        layout: "portrait",
      },
      {
        src: "/spotlight/spotlight-14.jpg",
        alt: "Paper Blade study: folded white paper petals wrapped around a vivid red core",
        title: "Folded bloom",
        layout: "feature",
      },
      {
        src: "/work/work_6_2.jpg",
        alt: "Paper Blade study: a white-haired character holding a purple flame",
        title: "Spark",
        layout: "portrait",
      },
      {
        src: "/work/work_6_3.jpg",
        alt: "Paper Blade study: a pink-haired swordswoman standing with a katana on her back",
        title: "Second blade",
        layout: "portrait",
      },
    ],
    previews: ["/work/work_6_1.jpg", "/work/work_6_2.jpg", "/work/work_6_3.jpg"],
  },
];
