export { projects, type Project } from "./projects";

export type Testimonial = {
  quote: string;
  name: string;
  company?: string;
  background: string;
  foreground: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "THEY DIDN’T JUST REDESIGN OUR WEBSITE, THEY REDEFINED HOW WE TALK ABOUT OURSELVES. EVERY ANIMATION, EVERY FRAME, FELT LIKE IT ACTUALLY UNDERSTOOD WHAT OUR BRAND WAS TRYING TO SAY.",
    name: "NOAH KELLER",
    company: "VOXEL & COMPANY",
    background: "#DCDCD4",
    foreground: "#141211",
  },
  {
    quote:
      "WORKING WITH THEM FELT MORE LIKE AN ART RESIDENCY THAN A PROJECT. THEY LISTENED, CHALLENGED US, AND TURNED HALF-FORMED IDEAS INTO SOMETHING THAT ACTUALLY MOVED PEOPLE.",
    name: "LINA DUARTE",
    company: "STUDIO CAIXA",
    background: "#141211",
    foreground: "#EAEAE2",
  },
  {
    quote:
      "THEIR SENSE OF TIMING AND MOTION DESIGN IS RIDICULOUS IN THE BEST WAY. THEY KNOW WHEN TO HOLD A BEAT, WHEN TO BREAK IT, AND HOW TO MAKE IT ALL FEEL LIKE SECOND NATURE.",
    name: "KENJI MORI",
    background: "#2434C8",
    foreground: "#EAEAE2",
  },
  {
    quote:
      "WE CAME TO THEM FOR A QUICK REBRAND AND LEFT WITH A FULL-ON VISUAL IDENTITY SYSTEM. IT’S RARE TO FIND A TEAM THAT MIXES THAT LEVEL OF CRAFT WITH THIS MUCH CURIOSITY.",
    name: "AMARA SINGH",
    company: "LUNACRAFT",
    background: "#DCDCD4",
    foreground: "#141211",
  },
  {
    quote:
      "FROM DAY ONE, THEY TREATED THE PROJECT LIKE A SHARED EXPERIMENT. WE THREW CHAOS AT THEM AND SOMEHOW THEY MADE IT BEAUTIFUL. THAT’S THEIR REAL MAGIC.",
    name: "ISOLDE REY",
    company: "NORTHSHORE FILMS",
    background: "#FF5A00",
    foreground: "#141211",
  },
];

export type TeamMember = {
  name: string;
  role: string;
  color: string;
  fg: string;
  image: string;
  code: string;
};

export const team: TeamMember[] = [
  {
    name: "LINA DUARTE",
    role: "Visual designer and chaos theorist",
    color: "#2434C8",
    fg: "#EAEAE2",
    image: "/team-cards/team-member-1.jpg",
    code: "PC—001",
  },
  {
    name: "KENJI MORI",
    role: "3D artist, lighting whisperer",
    color: "#B8336A",
    fg: "#EAEAE2",
    image: "/team-cards/team-member-2.jpg",
    code: "PC—002",
  },
  {
    name: "AMARA SINGH",
    role: "Motion director",
    color: "#FF5A00",
    fg: "#141211",
    image: "/team-cards/team-member-3.jpg",
    code: "PC—003",
  },
  {
    name: "FELIX TURNER",
    role: "Creative technologist",
    color: "#7C6A53",
    fg: "#EAEAE2",
    image: "/team-cards/team-member-4.jpg",
    code: "PC—004",
  },
  {
    name: "ISOLDE REY",
    role: "Producer and chaos organizer",
    color: "#3A6EA5",
    fg: "#EAEAE2",
    image: "/team-cards/team-member-5.jpg",
    code: "PC—005",
  },
];

export type Story = {
  brand: string;
  icon: string;
  headline: string;
  image: string;
};

export const stories: Story[] = [
  {
    brand: "Behance",
    icon: "/stories/profile-1.png",
    headline: "DESIGNING QUIET WORLDS WHERE MOTION TELLS THE WHOLE STORY",
    image: "/stories/story-1.jpg",
  },
  {
    brand: "Dribbble",
    icon: "/stories/profile-2.png",
    headline: "LIGHT, REFLECTION, AND INVISIBLE FORM IN DIGITAL MOTION",
    image: "/stories/story-2.jpg",
  },
  {
    brand: "Awwwards",
    icon: "/stories/profile-3.png",
    headline: "A MOTION IDENTITY BUILT AROUND SILENCE, TEXTURE, AND TIME",
    image: "/stories/story-3.jpg",
  },
  {
    brand: "Adobe",
    icon: "/stories/profile-4.png",
    headline: "CHARACTERS WITH A SOUL: BUILDING WORLDS PEOPLE WANT TO LIVE IN",
    image: "/stories/story-4.jpg",
  },
  {
    brand: "Creative Boom",
    icon: "/stories/profile-5.png",
    headline: "FRAGMENTS OF MEMORY, ASSEMBLED INTO SOMETHING NEW",
    image: "/stories/story-5.jpg",
  },
  {
    brand: "Spotlight",
    icon: "/stories/profile-6.png",
    headline: "THE CHAOS IS THE METHOD: MAKING WORK THAT FEELS ALIVE",
    image: "/stories/story-6.jpg",
  },
];

export type ScatterObject = {
  src: string;
  label: string;
  rotation: number;
  size: string;
  delay: number;
  // Desktop anchor as a percentage of the footer container (object centre).
  x: number;
  y: number;
};

// Order matters on mobile: 0–4 tuck above the headline, 5–9 below it.
export const footerObjects: ScatterObject[] = [
  { src: "/objects/obj-5.png", label: "Silver cursor", rotation: -18, size: "clamp(44px, 5.2vw, 84px)", delay: 0, x: 11, y: 26 },
  { src: "/objects/obj-6.png", label: "Pink megaphone", rotation: -22, size: "clamp(52px, 6.6vw, 100px)", delay: 1.5, x: 9, y: 48 },
  { src: "/objects/obj-4.png", label: "Pastel brain", rotation: 12, size: "clamp(54px, 7.2vw, 112px)", delay: 1.2, x: 19, y: 71 },
  { src: "/objects/obj-7.png", label: "Black hashtag", rotation: 14, size: "clamp(44px, 5.2vw, 82px)", delay: 0.3, x: 34, y: 24 },
  { src: "/objects/obj-1.png", label: "Blue smiley blob", rotation: 8, size: "clamp(52px, 7vw, 108px)", delay: 0.6, x: 89, y: 22 },
  { src: "/objects/obj-10.png", label: "Blue torus", rotation: 10, size: "clamp(48px, 6vw, 92px)", delay: 0.5, x: 87, y: 44 },
  { src: "/objects/obj-2.png", label: "Glossy pill", rotation: 26, size: "clamp(42px, 5.2vw, 80px)", delay: 1.8, x: 92, y: 61 },
  { src: "/objects/obj-3.png", label: "Black X", rotation: -10, size: "clamp(46px, 5.8vw, 90px)", delay: 0.9, x: 79, y: 82 },
  { src: "/objects/obj-8.png", label: "Pink knot", rotation: -6, size: "clamp(54px, 6.8vw, 104px)", delay: 2.1, x: 52, y: 79 },
  { src: "/objects/obj-9.png", label: "Black brain", rotation: -12, size: "clamp(46px, 5.8vw, 90px)", delay: 1.0, x: 75, y: 20 },
];

export const marqueeRows: { word: string; before: number[]; after: number[] }[] = [
  { word: "HYPERREAL", before: [1], after: [2, 3] },
  { word: "FRAGMENTED", before: [4, 5, 6], after: [7] },
  { word: "SOFTCORE", before: [], after: [8, 9, 10] },
  { word: "MOTION", before: [11, 12, 13], after: [14] },
];

export const contactObjects = [
  { src: "/objects/obj-2.png", label: "Glossy pill" },
  { src: "/objects/obj-4.png", label: "Pastel brain" },
  { src: "/objects/obj-5.png", label: "Silver cursor" },
  { src: "/objects/obj-6.png", label: "Pink megaphone" },
  { src: "/objects/obj-7.png", label: "Black hashtag" },
  { src: "/objects/obj-8.png", label: "Pink knot" },
  { src: "/objects/obj-9.png", label: "Black brain" },
  { src: "/objects/obj-10.png", label: "Blue torus" },
  { src: "/objects/obj-1.png", label: "Blue smiley blob" },
  { src: "/objects/obj-3.png", label: "Black X" },
];

export const navLinks = [
  { label: "HOME", href: "/" },
  { label: "WORK", href: "/work" },
  { label: "STUDIO", href: "/studio" },
  { label: "STORIES", href: "/stories" },
  { label: "CONTACT", href: "/contact" },
];
