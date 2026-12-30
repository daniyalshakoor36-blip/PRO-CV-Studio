export type CVTemplateId =
  | "meridian"
  | "geneva"
  | "zurich"
  | "cobalt"
  | "atelier"
  | "verge";

export type CVTemplateCategory =
  | "Modern"
  | "Classic"
  | "Minimal"
  | "Executive"
  | "Creative"
  | "Technical";

export type FontPresetId = "modern" | "editorial" | "technical";
export type DensityPresetId = "compact" | "balanced" | "spacious";

export type AppView = "landing" | "dashboard" | "templates" | "editor";

export type DocumentLang = "en" | "de" | "fr" | "es";
export type SkillDisplayMode = "text" | "dots" | "bars";
export type FontSizeScale = "sm" | "md" | "lg";

export type CoreSectionKey =
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages"
  | "hobbies";

export interface CustomSectionEntry {
  id: string;
  heading: string;
  subheading: string;
  date: string;
  description: string;
}

export interface CustomSection {
  id: string;
  title: string;
  visible: boolean;
  entries: CustomSectionEntry[];
}

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  summary: string;
  photoDataUrl?: string;
  dateOfBirth?: string;
  nationality?: string;
  drivingLicense?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current?: boolean;
  highlights: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate: string;
  details: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  date: string;
  link?: string;
  description: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string;
}

export interface SectionVisibility {
  summary: boolean;
  experience: boolean;
  education: boolean;
  skills: boolean;
  projects: boolean;
  certifications: boolean;
  languages: boolean;
  hobbies?: boolean;
  photo: boolean;
}

export interface CVDesign {
  templateId: CVTemplateId;
  accentHex: string;
  fontPreset: FontPresetId;
  density: DensityPresetId;
  fontSizeScale?: FontSizeScale;
  skillDisplay?: SkillDisplayMode;
  documentLang?: DocumentLang;
  sectionOrder?: CoreSectionKey[];
  sections: SectionVisibility;
}

export interface CVDocument {
  id: string;
  title: string;
  updatedAt: string;
  createdAt: string;
  personal: PersonalInfo;
  experiences: ExperienceItem[];
  education: EducationItem[];
  skillGroups: SkillGroup[];
  skillRatings?: Record<string, number>;
  projects: ProjectItem[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
  hobbies?: string[];
  customSections?: CustomSection[];
  design: CVDesign;
}

export interface TemplateMeta {
  id: CVTemplateId;
  name: string;
  category: CVTemplateCategory;
  description: string;
  bestFor: string;
  defaultAccent: string;
  defaultFont: FontPresetId;
  supportsPhoto: boolean;
}

export interface AccentOption {
  id: string;
  label: string;
  hex: string;
  softBg: string;
}

export interface AIGeneratePayload {
  fullName: string;
  targetRole: string;
  education: string;
  skills: string;
  experienceLevel: string;
  notes: string;
  tone: string;
  location: string;
  email: string;
  phone: string;
  templateId: CVTemplateId;
  accentHex: string;
}
