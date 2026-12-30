import type { CVDocument } from "../types/cv";
import { createSampleCV } from "../data/templates";

const STORAGE_KEY = "foliocv_documents_v1";

export function uid(prefix = "id"): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function loadCVs(): CVDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const starter = [createSampleCV("cv-starter-1")];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(starter));
      return starter;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [createSampleCV("cv-starter-1")];
    return parsed as CVDocument[];
  } catch {
    return [createSampleCV("cv-starter-1")];
  }
}

export function saveCVs(docs: CVDocument[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
  } catch (err) {
    console.warn("Could not persist CVs to localStorage:", err);
  }
}

export function duplicateCV(doc: CVDocument): CVDocument {
  const now = new Date().toISOString();
  return {
    ...JSON.parse(JSON.stringify(doc)),
    id: uid("cv"),
    title: `${doc.title} (Copy)`,
    createdAt: now,
    updatedAt: now,
  };
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recently";
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function cvToPlainText(cv: CVDocument): string {
  const lines: string[] = [];
  lines.push(cv.personal.fullName.toUpperCase());
  if (cv.personal.jobTitle) lines.push(cv.personal.jobTitle);
  const contact = [
    cv.personal.email,
    cv.personal.phone,
    cv.personal.location,
    cv.personal.website,
    cv.personal.linkedin,
  ]
    .filter(Boolean)
    .join(" | ");
  if (contact) lines.push(contact);
  lines.push("");

  if (cv.design.sections.summary && cv.personal.summary) {
    lines.push("SUMMARY");
    lines.push(cv.personal.summary);
    lines.push("");
  }

  if (cv.design.sections.experience && cv.experiences.length > 0) {
    lines.push("EXPERIENCE");
    cv.experiences.forEach((exp) => {
      lines.push(
        `${exp.role} — ${exp.company}${exp.location ? ` (${exp.location})` : ""} | ${exp.startDate} – ${exp.current ? "Present" : exp.endDate}`
      );
      exp.highlights.forEach((h) => {
        if (h.trim()) lines.push(`  • ${h.trim()}`);
      });
      lines.push("");
    });
  }

  if (cv.design.sections.education && cv.education.length > 0) {
    lines.push("EDUCATION");
    cv.education.forEach((edu) => {
      lines.push(
        `${edu.degree} — ${edu.school}${edu.location ? ` (${edu.location})` : ""} | ${edu.startDate} – ${edu.endDate}`
      );
      if (edu.details) lines.push(`  ${edu.details}`);
      lines.push("");
    });
  }

  if (cv.design.sections.skills && cv.skillGroups.length > 0) {
    lines.push("SKILLS");
    cv.skillGroups.forEach((g) => {
      if (g.items.length > 0) {
        lines.push(`${g.category}: ${g.items.join(", ")}`);
      }
    });
    lines.push("");
  }

  if (cv.design.sections.projects && cv.projects.length > 0) {
    lines.push("PROJECTS");
    cv.projects.forEach((p) => {
      lines.push(`${p.name}${p.role ? ` (${p.role})` : ""}${p.date ? ` | ${p.date}` : ""}`);
      if (p.description) lines.push(`  ${p.description}`);
      if (p.link) lines.push(`  ${p.link}`);
      lines.push("");
    });
  }

  if (cv.design.sections.certifications && cv.certifications.length > 0) {
    lines.push("CERTIFICATIONS");
    cv.certifications.forEach((c) => {
      lines.push(`${c.name} — ${c.issuer}${c.year ? ` (${c.year})` : ""}`);
    });
    lines.push("");
  }

  if (cv.design.sections.languages && cv.languages.length > 0) {
    lines.push("LANGUAGES");
    lines.push(cv.languages.map((l) => `${l.name} (${l.level})`).join(", "));
  }

  return lines.join("\n").trim();
}

export function downloadJSON(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
