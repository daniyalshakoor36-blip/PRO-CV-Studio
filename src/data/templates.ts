import type {
  AccentOption,
  CoreSectionKey,
  CVDocument,
  DensityPresetId,
  DocumentLang,
  FontPresetId,
  TemplateMeta,
} from "../types/cv";

export const DEFAULT_SECTION_ORDER: CoreSectionKey[] = [
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "languages",
  "hobbies",
];

export const DOCUMENT_LANGS: Array<{ id: DocumentLang; label: string }> = [
  { id: "en", label: "English" },
  { id: "de", label: "Deutsch" },
  { id: "fr", label: "Français" },
  { id: "es", label: "Español" },
];

export const SECTION_LABELS: Record<
  DocumentLang,
  Record<CoreSectionKey | "contact" | "curriculumVitae", string>
> = {
  en: {
    contact: "Contact",
    curriculumVitae: "Curriculum Vitae",
    summary: "Profile",
    experience: "Employment",
    education: "Education",
    skills: "Skills",
    projects: "Projects",
    certifications: "Certifications",
    languages: "Languages",
    hobbies: "Interests",
  },
  de: {
    contact: "Kontakt",
    curriculumVitae: "Lebenslauf",
    summary: "Profil",
    experience: "Berufserfahrung",
    education: "Ausbildung",
    skills: "Kenntnisse",
    projects: "Projekte",
    certifications: "Zertifikate",
    languages: "Sprachen",
    hobbies: "Interessen",
  },
  fr: {
    contact: "Contact",
    curriculumVitae: "Curriculum Vitae",
    summary: "Profil",
    experience: "Expérience",
    education: "Formation",
    skills: "Compétences",
    projects: "Projets",
    certifications: "Certifications",
    languages: "Langues",
    hobbies: "Centres d'intérêt",
  },
  es: {
    contact: "Contacto",
    curriculumVitae: "Currículum",
    summary: "Perfil",
    experience: "Experiencia",
    education: "Educación",
    skills: "Habilidades",
    projects: "Proyectos",
    certifications: "Certificaciones",
    languages: "Idiomas",
    hobbies: "Intereses",
  },
};

export const ASSET_IMAGES = {
  heroDesk: "/src/assets/images/hero_resume_desk_1798624739893.jpg",
  testimonialOne: "/src/assets/images/testimonial_portrait_one_1798624741130.jpg",
  testimonialTwo: "/src/assets/images/testimonial_portrait_two_1798624741399.jpg",
  sampleAvatar: "/src/assets/images/avatar_cv_sample_1798624741773.jpg",
};

export const ACCENT_OPTIONS: AccentOption[] = [
  { id: "cobalt", label: "Royal Cobalt", hex: "#1D4ED8", softBg: "#EFF6FF" },
  { id: "slate", label: "Executive Slate", hex: "#1E293B", softBg: "#F1F5F9" },
  { id: "emerald", label: "Deep Emerald", hex: "#047857", softBg: "#ECFDF5" },
  { id: "burgundy", label: "Bordeaux", hex: "#881337", softBg: "#FFF1F2" },
  { id: "teal", label: "Harbor Teal", hex: "#0F766E", softBg: "#F0FDFA" },
  { id: "graphite", label: "Obsidian Ink", hex: "#111827", softBg: "#F3F4F6" },
];

export const FONT_PRESETS: Array<{
  id: FontPresetId;
  label: string;
  preview: string;
  headingFamily: string;
  bodyFamily: string;
}> = [
  {
    id: "modern",
    label: "Modern Sans",
    preview: "Bricolage + DM Sans",
    headingFamily: '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif',
    bodyFamily: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: "editorial",
    label: "Editorial Serif",
    preview: "Source Serif + DM Sans",
    headingFamily: '"Source Serif 4", ui-serif, Georgia, serif',
    bodyFamily: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: "technical",
    label: "Crisp Classic",
    preview: "DM Sans + Mono Dates",
    headingFamily: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
    bodyFamily: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
  },
];

export const DENSITY_PRESETS: Array<{
  id: DensityPresetId;
  label: string;
}> = [
  { id: "compact", label: "Compact" },
  { id: "balanced", label: "Balanced" },
  { id: "spacious", label: "Spacious" },
];

export const TEMPLATES: TemplateMeta[] = [
  {
    id: "meridian",
    name: "Meridian",
    category: "Modern",
    description:
      "Structured split-sidebar layout placing contact, skills, and languages beside an expansive career timeline.",
    bestFor: "Product, Marketing & Operations",
    defaultAccent: "#1E293B",
    defaultFont: "modern",
    supportsPhoto: true,
  },
  {
    id: "geneva",
    name: "Geneva",
    category: "Classic",
    description:
      "Centered editorial serif masthead with balanced hairline rules and commanding executive hierarchy.",
    bestFor: "Finance, Consulting & Leadership",
    defaultAccent: "#1E293B",
    defaultFont: "editorial",
    supportsPhoto: false,
  },
  {
    id: "cobalt",
    name: "Cobalt",
    category: "Executive",
    description:
      "Clean tinted header band with bold geometric display type, sharp column structure, and effortless scannability.",
    bestFor: "Tech Leads, Managers & Business",
    defaultAccent: "#1D4ED8",
    defaultFont: "modern",
    supportsPhoto: true,
  },
  {
    id: "zurich",
    name: "Zurich",
    category: "Minimal",
    description:
      "Swiss two-column grid pairing crisp section labels on the left with generously paced achievements on the right.",
    bestFor: "Design, Architecture & Strategy",
    defaultAccent: "#111827",
    defaultFont: "modern",
    supportsPhoto: false,
  },
  {
    id: "atelier",
    name: "Atelier",
    category: "Creative",
    description:
      "Refined magazine-inspired layout with balanced framing, subtle accent rules, and optional portrait placement.",
    bestFor: "Brand, UX/UI & Creative Roles",
    defaultAccent: "#881337",
    defaultFont: "editorial",
    supportsPhoto: true,
  },
  {
    id: "verge",
    name: "Verge",
    category: "Technical",
    description:
      "Single-column ATS-optimized engineering resume with tabular dates and crisp technical skill grouping.",
    bestFor: "Software Engineers & Data Science",
    defaultAccent: "#0F766E",
    defaultFont: "technical",
    supportsPhoto: false,
  },
];

export function getSoftBg(hex: string): string {
  const match = ACCENT_OPTIONS.find(
    (opt) => opt.hex.toLowerCase() === hex.toLowerCase()
  );
  if (match) return match.softBg;
  return "#F1F5F9";
}

export function createSampleCV(id = "cv-sample-1"): CVDocument {
  const now = new Date().toISOString();
  return {
    id,
    title: "Senior Product Designer Resume",
    createdAt: now,
    updatedAt: now,
    personal: {
      fullName: "Zainab Tariq",
      jobTitle: "Senior Product Designer",
      email: "zainab.tariq@example.com",
      phone: "+92 300 555 0148",
      location: "Lahore, Pakistan",
      website: "zainabtariq.design",
      linkedin: "linkedin.com/in/zainabtariq",
      summary:
        "Product designer with 6+ years shaping SaaS workflows, design systems, and B2B growth experiences across fintech and enterprise tools. Partnered with engineering teams to reduce onboarding friction by 38% and double self-serve activation. Known for crisp visual craft, structured discovery, and scalable Figma architecture.",
      photoDataUrl: "",
    },
    experiences: [
      {
        id: "exp-1",
        role: "Senior Product Designer",
        company: "Kestrel Cloud Systems",
        location: "Lahore · Remote",
        startDate: "Jan 2023",
        endDate: "Present",
        current: true,
        highlights: [
          "Led end-to-end redesign of the billing and analytics dashboard serving 48,000+ monthly active business accounts.",
          "Built a multi-brand Figma component library with 120+ accessible components, cutting design-to-engineering handoff time by 35%.",
          "Increased trial-to-paid conversion from 11.4% to 17.8% through simplified onboarding checklists and contextual empty states.",
        ],
      },
      {
        id: "exp-2",
        role: "Product Designer",
        company: "Northstar Payments",
        location: "Karachi, Pakistan",
        startDate: "Jun 2020",
        endDate: "Dec 2022",
        current: false,
        highlights: [
          "Designed merchant settlement reports and dispute resolution flows processing over $14M in monthly volume.",
          "Conducted 45+ moderated usability interviews to streamline mobile checkout steps from 6 screens to 3.",
          "Collaborated directly with product managers and frontend engineers inside two-week sprint cycles.",
        ],
      },
      {
        id: "exp-3",
        role: "UI/UX Designer",
        company: "Cedar Digital Studio",
        location: "Lahore, Pakistan",
        startDate: "Jul 2018",
        endDate: "May 2020",
        current: false,
        highlights: [
          "Delivered responsive web applications and marketing sites for 12 SaaS and e-commerce clients across EMEA and North America.",
          "Standardized prototyping and design QA checklists across a team of four junior designers.",
        ],
      },
    ],
    education: [
      {
        id: "edu-1",
        degree: "B.S. in Computer Science",
        school: "Lahore University of Management Sciences (LUMS)",
        location: "Lahore, Pakistan",
        startDate: "2014",
        endDate: "2018",
        details: "Dean's Honor List · Human-Computer Interaction Capstone Lead",
      },
    ],
    skillGroups: [
      {
        id: "sg-1",
        category: "Product & UX",
        items: [
          "Design Systems",
          "User Research",
          "Wireframing & Prototyping",
          "Information Architecture",
          "Usability Testing",
        ],
      },
      {
        id: "sg-2",
        category: "Tools & Technical",
        items: ["Figma", "Framer", "HTML / CSS", "React Basics", "Linear", "Mixpanel"],
      },
    ],
    projects: [
      {
        id: "proj-1",
        name: "Meridian Open Design Tokens",
        role: "Creator & Maintainer",
        date: "2024",
        link: "github.com/example/meridian-tokens",
        description:
          "Open-source spacing, typography, and WCAG AA contrast token starter adopted by 900+ product designers.",
      },
      {
        id: "proj-2",
        name: "FinSight Cashflow Mobile Concept",
        role: "Lead Designer",
        date: "2023",
        description:
          "Forecasting interface enabling small business owners to model 90-day receivables and payroll scenarios in under two minutes.",
      },
    ],
    certifications: [
      {
        id: "cert-1",
        name: "Nielsen Norman Group UX Certification",
        issuer: "NN/g",
        year: "2023",
      },
      {
        id: "cert-2",
        name: "Web Accessibility Specialist Foundations",
        issuer: "W3Cx",
        year: "2022",
      },
    ],
    languages: [
      { id: "lang-1", name: "English", level: "Fluent" },
      { id: "lang-2", name: "Urdu", level: "Native" },
    ],
    design: {
      templateId: "cobalt",
      accentHex: "#1D4ED8",
      fontPreset: "modern",
      density: "balanced",
      sections: {
        summary: true,
        experience: true,
        education: true,
        skills: true,
        projects: true,
        certifications: true,
        languages: true,
        photo: false,
      },
    },
  };
}

export function createTemplateShowcaseCV(templateId: TemplateMeta["id"]): CVDocument {
  const base = createSampleCV(`preview-${templateId}`);
  const meta = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];

  if (templateId === "meridian") {
    return {
      ...base,
      personal: {
        ...base.personal,
        fullName: "Daniyal Ahmed",
        jobTitle: "Full-Stack Software Engineer",
        email: "daniyal.ahmed@example.com",
        location: "Karachi, Pakistan",
        photoDataUrl: ASSET_IMAGES.sampleAvatar,
      },
      design: {
        ...base.design,
        templateId,
        accentHex: meta.defaultAccent,
        fontPreset: meta.defaultFont,
        sections: { ...base.design.sections, photo: true },
      },
    };
  }

  if (templateId === "geneva") {
    return {
      ...base,
      personal: {
        ...base.personal,
        fullName: "Hamza Siddiqui",
        jobTitle: "Management Consultant",
        email: "hamza.siddiqui@example.com",
        location: "Islamabad, Pakistan",
      },
      design: {
        ...base.design,
        templateId,
        accentHex: meta.defaultAccent,
        fontPreset: meta.defaultFont,
        sections: { ...base.design.sections, photo: false },
      },
    };
  }

  if (templateId === "atelier") {
    return {
      ...base,
      personal: {
        ...base.personal,
        fullName: "Ayesha Malik",
        jobTitle: "Creative Director & Brand Lead",
        email: "ayesha.malik@example.com",
        location: "Dubai, UAE",
        photoDataUrl: ASSET_IMAGES.testimonialOne,
      },
      design: {
        ...base.design,
        templateId,
        accentHex: meta.defaultAccent,
        fontPreset: meta.defaultFont,
        sections: { ...base.design.sections, photo: true },
      },
    };
  }

  if (templateId === "zurich") {
    return {
      ...base,
      personal: {
        ...base.personal,
        fullName: "Usman Raza",
        jobTitle: "Architectural Designer",
        email: "usman.raza@example.com",
        location: "London, UK",
      },
      design: {
        ...base.design,
        templateId,
        accentHex: meta.defaultAccent,
        fontPreset: meta.defaultFont,
        sections: { ...base.design.sections, photo: false },
      },
    };
  }

  if (templateId === "verge") {
    return {
      ...base,
      personal: {
        ...base.personal,
        fullName: "Bilal Qureshi",
        jobTitle: "Backend & Platform Engineer",
        email: "bilal.q@example.com",
        location: "Lahore, Pakistan",
      },
      design: {
        ...base.design,
        templateId,
        accentHex: meta.defaultAccent,
        fontPreset: meta.defaultFont,
        sections: { ...base.design.sections, photo: false },
      },
    };
  }

  return {
    ...base,
    design: {
      ...base.design,
      templateId,
      accentHex: meta.defaultAccent,
      fontPreset: meta.defaultFont,
    },
  };
}

export function createBlankCV(templateId: TemplateMeta["id"] = "cobalt"): CVDocument {
  const now = new Date().toISOString();
  const meta = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[2];
  return {
    id: `cv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: "Untitled Resume",
    createdAt: now,
    updatedAt: now,
    personal: {
      fullName: "Your Full Name",
      jobTitle: "Your Target Role",
      email: "",
      phone: "",
      location: "",
      website: "",
      linkedin: "",
      summary: "",
      photoDataUrl: "",
    },
    experiences: [],
    education: [],
    skillGroups: [
      {
        id: `sg-${Date.now()}`,
        category: "Core Skills",
        items: [],
      },
    ],
    projects: [],
    certifications: [],
    languages: [{ id: `lang-${Date.now()}`, name: "English", level: "Professional" }],
    design: {
      templateId: meta.id,
      accentHex: meta.defaultAccent,
      fontPreset: meta.defaultFont,
      density: "balanced",
      sections: {
        summary: true,
        experience: true,
        education: true,
        skills: true,
        projects: true,
        certifications: true,
        languages: true,
        photo: false,
      },
    },
  };
}
