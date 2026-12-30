import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Download,
  Sparkles,
  Undo2,
  Redo2,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  Copy,
  Check,
  Loader2,
  Upload,
  X,
  User,
  AlignLeft,
  Briefcase,
  GraduationCap,
  SlidersHorizontal,
  FolderGit2,
  Award,
  Languages,
  Heart,
  LayoutTemplate,
  Palette,
  Type,
  Rows3,
  AlertCircle,
  Globe,
  FilePlus2,
} from "lucide-react";
import type {
  CoreSectionKey,
  CVDocument,
  CVTemplateId,
  CustomSection,
  DocumentLang,
  ExperienceItem,
  EducationItem,
  ProjectItem,
  CertificationItem,
  LanguageItem,
  SkillDisplayMode,
  FontSizeScale,
} from "../../types/cv";
import {
  ACCENT_OPTIONS,
  DEFAULT_SECTION_ORDER,
  DENSITY_PRESETS,
  DOCUMENT_LANGS,
  FONT_PRESETS,
  SECTION_LABELS,
  TEMPLATES,
} from "../../data/templates";
import { cvToPlainText, uid } from "../../utils/storage";
import { CVDocumentRenderer } from "../cv/CVDocumentRenderer";
import { ScaledCVPreview } from "../cv/ScaledCVPreview";

interface EditorViewProps {
  cv: CVDocument;
  canUndo: boolean;
  canRedo: boolean;
  onChange: (next: CVDocument) => void;
  onUndo: () => void;
  onRedo: () => void;
  onBack: () => void;
  onExportPDF: () => void;
  onOpenAI: () => void;
}

type DesignPopover = "template" | "color" | "font" | "spacing" | null;

const SECTION_META: Record<
  CoreSectionKey,
  { icon: React.ReactNode; defaultLabel: string }
> = {
  summary: { icon: <AlignLeft className="w-4 h-4" />, defaultLabel: "Profile" },
  experience: {
    icon: <Briefcase className="w-4 h-4" />,
    defaultLabel: "Employment",
  },
  education: {
    icon: <GraduationCap className="w-4 h-4" />,
    defaultLabel: "Education",
  },
  skills: {
    icon: <SlidersHorizontal className="w-4 h-4" />,
    defaultLabel: "Skills",
  },
  projects: {
    icon: <FolderGit2 className="w-4 h-4" />,
    defaultLabel: "Projects",
  },
  certifications: {
    icon: <Award className="w-4 h-4" />,
    defaultLabel: "Certifications",
  },
  languages: {
    icon: <Languages className="w-4 h-4" />,
    defaultLabel: "Languages",
  },
  hobbies: { icon: <Heart className="w-4 h-4" />, defaultLabel: "Interests" },
};

const A4_WIDTH_PX = 793.7;
const A4_HEIGHT_PX = 1122.5;

export function EditorView({
  cv,
  canUndo,
  canRedo,
  onChange,
  onUndo,
  onRedo,
  onBack,
  onExportPDF,
  onOpenAI,
}: EditorViewProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    personal: true,
    summary: true,
    experience: true,
    education: false,
    skills: false,
    projects: false,
    certifications: false,
    languages: false,
    hobbies: false,
  });
  const [openEntryId, setOpenEntryId] = useState<string | null>(
    cv.experiences[0]?.id || null
  );
  const [showMorePersonal, setShowMorePersonal] = useState(false);
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const [popover, setPopover] = useState<DesignPopover>(null);
  const [zoomOverride, setZoomOverride] = useState<number | null>(null);
  const [fitZoom, setFitZoom] = useState(0.68);
  const [copiedATS, setCopiedATS] = useState(false);

  const [aiBusyKey, setAiBusyKey] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [skillDrafts, setSkillDrafts] = useState<Record<string, string>>({});
  const [hobbyDraft, setHobbyDraft] = useState("");

  const photoInputRef = useRef<HTMLInputElement>(null);
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Auto-calculate crisp A4 fit zoom for right pane
  useEffect(() => {
    const el = previewWrapRef.current;
    if (!el) return;
    const calc = () => {
      const availW = el.clientWidth - 48;
      if (availW > 100) {
        const next = Math.max(0.36, Math.min(0.95, availW / A4_WIDTH_PX));
        setFitZoom(Number(next.toFixed(3)));
      }
    };
    calc();
    const obs = new ResizeObserver(calc);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Close floating design popover when clicking outside
  useEffect(() => {
    if (!popover) return;
    const onClick = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setPopover(null);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [popover]);

  const effectiveZoom = zoomOverride ?? fitZoom;

  const update = (patch: Partial<CVDocument>) => {
    onChange({
      ...cv,
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  };

  const updatePersonal = (patch: Partial<CVDocument["personal"]>) => {
    update({ personal: { ...cv.personal, ...patch } });
  };

  const updateDesign = (patch: Partial<CVDocument["design"]>) => {
    update({ design: { ...cv.design, ...patch } });
  };

  const toggleAccordion = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const sectionOrder: CoreSectionKey[] = (() => {
    const base = cv.design.sectionOrder?.length
      ? [...cv.design.sectionOrder]
      : [...DEFAULT_SECTION_ORDER];
    DEFAULT_SECTION_ORDER.forEach((k) => {
      if (!base.includes(k)) base.push(k);
    });
    return base;
  })();

  const moveSection = (key: CoreSectionKey, dir: -1 | 1) => {
    const idx = sectionOrder.indexOf(key);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sectionOrder.length) return;
    const next = [...sectionOrder];
    [next[idx], next[target]] = [next[target], next[idx]];
    updateDesign({ sectionOrder: next });
  };

  const moveItem = <T,>(list: T[], idx: number, dir: -1 | 1): T[] => {
    const target = idx + dir;
    if (target < 0 || target >= list.length) return list;
    const next = [...list];
    [next[idx], next[target]] = [next[target], next[idx]];
    return next;
  };

  const toggleSectionVisibility = (key: CoreSectionKey) => {
    updateDesign({
      sections: { ...cv.design.sections, [key]: !cv.design.sections[key] },
    });
  };

  const isSectionVisible = (key: CoreSectionKey): boolean => {
    if (key === "hobbies") return Boolean(cv.design.sections.hobbies);
    return Boolean(cv.design.sections[key]);
  };

  const getSectionCount = (key: CoreSectionKey): string => {
    switch (key) {
      case "summary":
        return cv.personal.summary?.trim() ? "Added" : "Empty";
      case "experience":
        return `${cv.experiences.length}`;
      case "education":
        return `${cv.education.length}`;
      case "skills":
        return `${cv.skillGroups.reduce((n, g) => n + g.items.length, 0)}`;
      case "projects":
        return `${cv.projects.length}`;
      case "certifications":
        return `${cv.certifications.length}`;
      case "languages":
        return `${cv.languages.length}`;
      case "hobbies":
        return `${(cv.hobbies || []).length}`;
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setAiError("Please choose an image smaller than 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updatePersonal({ photoDataUrl: String(reader.result) });
      updateDesign({ sections: { ...cv.design.sections, photo: true } });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const callAI = async (
    key: string,
    payload: Record<string, string>
  ): Promise<any | null> => {
    setAiError(null);
    setAiBusyKey(key);
    try {
      const res = await fetch("/api/improve-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "AI request failed.");
      return data;
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "Could not reach AI assistant."
      );
      return null;
    } finally {
      setAiBusyKey(null);
    }
  };

  const allSkillsFlat = cv.skillGroups
    .flatMap((g) => g.items)
    .filter(Boolean)
    .join(", ");

  const handleImproveSummary = async () => {
    const result = await callAI("summary", {
      action: "improve-summary",
      jobTitle: cv.personal.jobTitle,
      skills: allSkillsFlat,
      currentText: cv.personal.summary,
    });
    if (result?.text) {
      updatePersonal({ summary: result.text });
    }
  };

  const handleAIBullets = async (
    exp: ExperienceItem,
    mode: "generate-bullets" | "rewrite-bullets"
  ) => {
    const result = await callAI(`exp-${exp.id}`, {
      action: mode,
      role: exp.role,
      company: exp.company,
      jobTitle: cv.personal.jobTitle,
      skills: allSkillsFlat,
      currentText: exp.highlights.filter(Boolean).join("\n"),
    });
    if (Array.isArray(result?.bullets) && result.bullets.length > 0) {
      update({
        experiences: cv.experiences.map((item) =>
          item.id === exp.id ? { ...item, highlights: result.bullets } : item
        ),
      });
    }
  };

  const handleSuggestSkills = async (groupId: string) => {
    const result = await callAI(`skills-${groupId}`, {
      action: "suggest-skills",
      jobTitle: cv.personal.jobTitle,
      skills: allSkillsFlat,
    });
    if (Array.isArray(result?.skills) && result.skills.length > 0) {
      update({
        skillGroups: cv.skillGroups.map((g) => {
          if (g.id !== groupId) return g;
          const existing = new Set(g.items.map((i) => i.toLowerCase()));
          const additions = result.skills.filter(
            (s: string) => !existing.has(s.toLowerCase())
          );
          return { ...g, items: [...g.items, ...additions] };
        }),
      });
    }
  };

  const handleSetSkillRating = (skillName: string, rating: number) => {
    update({
      skillRatings: {
        ...(cv.skillRatings || {}),
        [skillName]: rating,
      },
    });
  };

  const handleAddCustomSection = (presetTitle: string) => {
    const id = uid("custom");
    const newSec: CustomSection = {
      id,
      title: presetTitle,
      visible: true,
      entries: [
        {
          id: uid("ce"),
          heading: "",
          subheading: "",
          date: "",
          description: "",
        },
      ],
    };
    update({ customSections: [...(cv.customSections || []), newSec] });
    setOpenSections((prev) => ({ ...prev, [id]: true }));
  };

  const handleCopyPlainText = async () => {
    try {
      await navigator.clipboard.writeText(cvToPlainText(cv));
      setCopiedATS(true);
      setTimeout(() => setCopiedATS(false), 1800);
    } catch {
      setAiError("Could not copy text to clipboard.");
    }
  };

  const activeTemplateMeta =
    TEMPLATES.find((t) => t.id === cv.design.templateId) || TEMPLATES[2];
  const docLang: DocumentLang = cv.design.documentLang || "en";
  const langLabels = SECTION_LABELS[docLang];

  const inputCls =
    "w-full px-3 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] transition-colors";
  const labelCls = "block text-xs font-medium text-slate-600 mb-1.5";

  const renderCoreSectionBody = (key: CoreSectionKey) => {
    if (key === "summary") {
      return (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-500">
              Write 2–3 crisp sentences summarizing your strengths and impact.
            </p>
            <button
              type="button"
              onClick={handleImproveSummary}
              disabled={aiBusyKey === "summary"}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-blue-100 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {aiBusyKey === "summary" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{cv.personal.summary ? "Improve with AI" : "Write with AI"}</span>
            </button>
          </div>
          <textarea
            rows={4}
            value={cv.personal.summary}
            onChange={(e) => updatePersonal({ summary: e.target.value })}
            placeholder="Results-oriented designer with 5+ years delivering scalable SaaS products..."
            className={`${inputCls} resize-y`}
          />
        </div>
      );
    }

    if (key === "experience") {
      return (
        <div className="space-y-3">
          {cv.experiences.map((exp, idx) => {
            const expanded = openEntryId === exp.id;
            return (
              <div
                key={exp.id}
                className="rounded-lg border border-slate-200 bg-[#F8FAFC] overflow-hidden"
              >
                <div
                  onClick={() =>
                    setOpenEntryId(expanded ? null : exp.id)
                  }
                  className="px-3.5 py-3 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-100/70 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {exp.role || "Untitled role"}
                      {exp.company ? (
                        <span className="font-normal text-slate-500">
                          {" "}
                          at {exp.company}
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                      {[exp.startDate, exp.current ? "Present" : exp.endDate]
                        .filter(Boolean)
                        .join(" – ") || "Add dates"}
                    </p>
                  </div>
                  <div
                    className="flex items-center gap-0.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        update({
                          experiences: moveItem(cv.experiences, idx, -1),
                        })
                      }
                      disabled={idx === 0}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      title="Move up"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        update({
                          experiences: moveItem(cv.experiences, idx, 1),
                        })
                      }
                      disabled={idx === cv.experiences.length - 1}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      title="Move down"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        update({
                          experiences: cv.experiences.filter(
                            (i) => i.id !== exp.id
                          ),
                        })
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                      title="Delete role"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="p-3.5 pt-2 border-t border-slate-200 bg-white space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Position</label>
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) =>
                            update({
                              experiences: cv.experiences.map((i) =>
                                i.id === exp.id
                                  ? { ...i, role: e.target.value }
                                  : i
                              ),
                            })
                          }
                          placeholder="e.g., Senior Developer"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Employer</label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) =>
                            update({
                              experiences: cv.experiences.map((i) =>
                                i.id === exp.id
                                  ? { ...i, company: e.target.value }
                                  : i
                              ),
                            })
                          }
                          placeholder="e.g., Acme Corp"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>City / Location</label>
                        <input
                          type="text"
                          value={exp.location}
                          onChange={(e) =>
                            update({
                              experiences: cv.experiences.map((i) =>
                                i.id === exp.id
                                  ? { ...i, location: e.target.value }
                                  : i
                              ),
                            })
                          }
                          placeholder="Lahore · Remote"
                          className={inputCls}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className={labelCls}>Start date</label>
                          <input
                            type="text"
                            value={exp.startDate}
                            placeholder="Jan 2022"
                            onChange={(e) =>
                              update({
                                experiences: cv.experiences.map((i) =>
                                  i.id === exp.id
                                    ? { ...i, startDate: e.target.value }
                                    : i
                                ),
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>End date</label>
                          <input
                            type="text"
                            value={exp.current ? "Present" : exp.endDate}
                            disabled={exp.current}
                            placeholder="Dec 2024"
                            onChange={(e) =>
                              update({
                                experiences: cv.experiences.map((i) =>
                                  i.id === exp.id
                                    ? { ...i, endDate: e.target.value }
                                    : i
                                ),
                              })
                            }
                            className={`${inputCls} disabled:opacity-60`}
                          />
                        </div>
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(exp.current)}
                        onChange={(e) =>
                          update({
                            experiences: cv.experiences.map((i) =>
                              i.id === exp.id
                                ? {
                                    ...i,
                                    current: e.target.checked,
                                    endDate: e.target.checked
                                      ? "Present"
                                      : i.endDate === "Present"
                                        ? ""
                                        : i.endDate,
                                  }
                                : i
                            ),
                          })
                        }
                        className="rounded border-slate-300 text-[#1D4ED8]"
                      />
                      <span>Present (currently working here)</span>
                    </label>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-slate-600">
                          Description / bullets (one per line)
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            handleAIBullets(
                              exp,
                              exp.highlights.some((h) => h.trim())
                                ? "rewrite-bullets"
                                : "generate-bullets"
                            )
                          }
                          disabled={aiBusyKey === `exp-${exp.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-blue-100 disabled:opacity-60 rounded-md"
                        >
                          {aiBusyKey === `exp-${exp.id}` ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Sparkles className="w-3 h-3" />
                          )}
                          <span>
                            {exp.highlights.some((h) => h.trim())
                              ? "Rewrite with AI"
                              : "Draft bullets"}
                          </span>
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        value={exp.highlights.join("\n")}
                        onChange={(e) =>
                          update({
                            experiences: cv.experiences.map((i) =>
                              i.id === exp.id
                                ? {
                                    ...i,
                                    highlights: e.target.value.split("\n"),
                                  }
                                : i
                            ),
                          })
                        }
                        placeholder="Designed and launched a new analytics dashboard serving 40K+ users."
                        className={`${inputCls} resize-y`}
                      />
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => setOpenEntryId(null)}
                        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-lg"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => {
              const next: ExperienceItem = {
                id: uid("exp"),
                role: "",
                company: "",
                location: "",
                startDate: "",
                endDate: "Present",
                current: true,
                highlights: [""],
              };
              update({ experiences: [...cv.experiences, next] });
              setOpenEntryId(next.id);
            }}
            className="w-full py-2.5 text-xs font-semibold text-[#1D4ED8] border border-dashed border-[#1D4ED8]/40 bg-[#EFF6FF]/40 hover:bg-[#EFF6FF] rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add employment</span>
          </button>
        </div>
      );
    }

    if (key === "education") {
      return (
        <div className="space-y-3">
          {cv.education.map((edu, idx) => (
            <div
              key={edu.id}
              className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 truncate">
                  {edu.degree || edu.school || `Education ${idx + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    update({
                      education: cv.education.filter((i) => i.id !== edu.id),
                    })
                  }
                  className="p-1 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Degree / Qualification</label>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) =>
                      update({
                        education: cv.education.map((i) =>
                          i.id === edu.id ? { ...i, degree: e.target.value } : i
                        ),
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>School / University</label>
                  <input
                    type="text"
                    value={edu.school}
                    onChange={(e) =>
                      update({
                        education: cv.education.map((i) =>
                          i.id === edu.id ? { ...i, school: e.target.value } : i
                        ),
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>City</label>
                  <input
                    type="text"
                    value={edu.location}
                    onChange={(e) =>
                      update({
                        education: cv.education.map((i) =>
                          i.id === edu.id
                            ? { ...i, location: e.target.value }
                            : i
                        ),
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Start date</label>
                  <input
                    type="text"
                    value={edu.startDate}
                    placeholder="2018"
                    onChange={(e) =>
                      update({
                        education: cv.education.map((i) =>
                          i.id === edu.id
                            ? { ...i, startDate: e.target.value }
                            : i
                        ),
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>End date</label>
                  <input
                    type="text"
                    value={edu.endDate}
                    placeholder="2022"
                    onChange={(e) =>
                      update({
                        education: cv.education.map((i) =>
                          i.id === edu.id
                            ? { ...i, endDate: e.target.value }
                            : i
                        ),
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Description / GPA / Honors</label>
                  <input
                    type="text"
                    value={edu.details}
                    onChange={(e) =>
                      update({
                        education: cv.education.map((i) =>
                          i.id === edu.id
                            ? { ...i, details: e.target.value }
                            : i
                        ),
                      })
                    }
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              const next: EducationItem = {
                id: uid("edu"),
                degree: "",
                school: "",
                location: "",
                startDate: "",
                endDate: "",
                details: "",
              };
              update({ education: [...cv.education, next] });
            }}
            className="w-full py-2.5 text-xs font-semibold text-[#1D4ED8] border border-dashed border-[#1D4ED8]/40 bg-[#EFF6FF]/40 hover:bg-[#EFF6FF] rounded-lg inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add education</span>
          </button>
        </div>
      );
    }

    if (key === "skills") {
      const displayMode: SkillDisplayMode = cv.design.skillDisplay || "text";
      const ratings = cv.skillRatings || {};

      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs text-slate-500">Display style:</span>
            <div className="inline-flex p-0.5 bg-slate-100 rounded-lg">
              {(["text", "dots", "bars"] as SkillDisplayMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateDesign({ skillDisplay: m })}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md capitalize transition-colors ${
                    displayMode === m
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {cv.skillGroups.map((group) => {
            const draft = skillDrafts[group.id] || "";
            const addSkill = () => {
              const list = draft
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
              if (!list.length) return;
              update({
                skillGroups: cv.skillGroups.map((g) =>
                  g.id === group.id ? { ...g, items: [...g.items, ...list] } : g
                ),
              });
              setSkillDrafts((prev) => ({ ...prev, [group.id]: "" }));
            };

            return (
              <div
                key={group.id}
                className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={group.category}
                    onChange={(e) =>
                      update({
                        skillGroups: cv.skillGroups.map((g) =>
                          g.id === group.id
                            ? { ...g, category: e.target.value }
                            : g
                        ),
                      })
                    }
                    className="flex-1 px-2.5 py-1.5 text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#1D4ED8]"
                  />
                  <button
                    type="button"
                    onClick={() => handleSuggestSkills(group.id)}
                    disabled={aiBusyKey === `skills-${group.id}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-blue-100 rounded-md whitespace-nowrap"
                  >
                    {aiBusyKey === `skills-${group.id}` ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Sparkles className="w-3 h-3" />
                    )}
                    <span>Suggest</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      update({
                        skillGroups: cv.skillGroups.filter(
                          (g) => g.id !== group.id
                        ),
                      })
                    }
                    className="p-1.5 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Skill rows with CVwizard-style proficiency dots */}
                <div className="space-y-1.5">
                  {group.items.map((skill, sIdx) => {
                    const level = ratings[skill] ?? 4;
                    return (
                      <div
                        key={`${skill}-${sIdx}`}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-white border border-slate-200 rounded-md"
                      >
                        <span className="text-xs font-medium text-slate-800 truncate">
                          {skill}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          {displayMode !== "text" && (
                            <div
                              className="flex items-center gap-1"
                              title="Proficiency level"
                            >
                              {[1, 2, 3, 4, 5].map((dot) => (
                                <button
                                  key={dot}
                                  type="button"
                                  onClick={() =>
                                    handleSetSkillRating(skill, dot)
                                  }
                                  className="w-2.5 h-2.5 rounded-full transition-colors"
                                  style={{
                                    backgroundColor:
                                      dot <= level
                                        ? cv.design.accentHex
                                        : "#E2E8F0",
                                  }}
                                  aria-label={`Set ${skill} level ${dot} of 5`}
                                />
                              ))}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              update({
                                skillGroups: cv.skillGroups.map((g) =>
                                  g.id === group.id
                                    ? {
                                        ...g,
                                        items: g.items.filter(
                                          (_, i) => i !== sIdx
                                        ),
                                      }
                                    : g
                                ),
                              })
                            }
                            className="text-slate-400 hover:text-red-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) =>
                      setSkillDrafts((prev) => ({
                        ...prev,
                        [group.id]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="Add skill (comma-separated for multiple)"
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-lg shrink-0"
                  >
                    Add
                  </button>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={() =>
              update({
                skillGroups: [
                  ...cv.skillGroups,
                  { id: uid("sg"), category: "Additional Skills", items: [] },
                ],
              })
            }
            className="w-full py-2.5 text-xs font-semibold text-[#1D4ED8] border border-dashed border-[#1D4ED8]/40 bg-[#EFF6FF]/40 hover:bg-[#EFF6FF] rounded-lg inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add skill category</span>
          </button>
        </div>
      );
    }

    if (key === "projects") {
      return (
        <div className="space-y-3">
          {cv.projects.map((proj) => (
            <div
              key={proj.id}
              className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 truncate">
                  {proj.name || "Project"}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    update({
                      projects: cv.projects.filter((i) => i.id !== proj.id),
                    })
                  }
                  className="p-1 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={proj.name}
                  placeholder="Project title"
                  onChange={(e) =>
                    update({
                      projects: cv.projects.map((i) =>
                        i.id === proj.id ? { ...i, name: e.target.value } : i
                      ),
                    })
                  }
                  className={inputCls}
                />
                <input
                  type="text"
                  value={proj.role}
                  placeholder="Role / stack"
                  onChange={(e) =>
                    update({
                      projects: cv.projects.map((i) =>
                        i.id === proj.id ? { ...i, role: e.target.value } : i
                      ),
                    })
                  }
                  className={inputCls}
                />
                <input
                  type="text"
                  value={proj.date}
                  placeholder="Year"
                  onChange={(e) =>
                    update({
                      projects: cv.projects.map((i) =>
                        i.id === proj.id ? { ...i, date: e.target.value } : i
                      ),
                    })
                  }
                  className={inputCls}
                />
                <input
                  type="text"
                  value={proj.link || ""}
                  placeholder="URL (optional)"
                  onChange={(e) =>
                    update({
                      projects: cv.projects.map((i) =>
                        i.id === proj.id ? { ...i, link: e.target.value } : i
                      ),
                    })
                  }
                  className={inputCls}
                />
                <textarea
                  rows={2}
                  value={proj.description}
                  placeholder="Short project outcome..."
                  onChange={(e) =>
                    update({
                      projects: cv.projects.map((i) =>
                        i.id === proj.id
                          ? { ...i, description: e.target.value }
                          : i
                      ),
                    })
                  }
                  className={`${inputCls} sm:col-span-2 resize-none`}
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              const next: ProjectItem = {
                id: uid("proj"),
                name: "",
                role: "",
                date: "",
                description: "",
              };
              update({ projects: [...cv.projects, next] });
            }}
            className="w-full py-2.5 text-xs font-semibold text-[#1D4ED8] border border-dashed border-[#1D4ED8]/40 bg-[#EFF6FF]/40 hover:bg-[#EFF6FF] rounded-lg inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add project</span>
          </button>
        </div>
      );
    }

    if (key === "certifications") {
      return (
        <div className="space-y-2.5">
          {cv.certifications.map((cert) => (
            <div
              key={cert.id}
              className="p-2.5 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center gap-2"
            >
              <div className="grid grid-cols-[1.5fr_1fr_0.6fr] gap-2 flex-1">
                <input
                  type="text"
                  value={cert.name}
                  placeholder="Certificate"
                  onChange={(e) =>
                    update({
                      certifications: cv.certifications.map((i) =>
                        i.id === cert.id ? { ...i, name: e.target.value } : i
                      ),
                    })
                  }
                  className={inputCls}
                />
                <input
                  type="text"
                  value={cert.issuer}
                  placeholder="Issuer"
                  onChange={(e) =>
                    update({
                      certifications: cv.certifications.map((i) =>
                        i.id === cert.id ? { ...i, issuer: e.target.value } : i
                      ),
                    })
                  }
                  className={inputCls}
                />
                <input
                  type="text"
                  value={cert.year}
                  placeholder="Year"
                  onChange={(e) =>
                    update({
                      certifications: cv.certifications.map((i) =>
                        i.id === cert.id ? { ...i, year: e.target.value } : i
                      ),
                    })
                  }
                  className={inputCls}
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  update({
                    certifications: cv.certifications.filter(
                      (i) => i.id !== cert.id
                    ),
                  })
                }
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              const next: CertificationItem = {
                id: uid("cert"),
                name: "",
                issuer: "",
                year: "",
              };
              update({ certifications: [...cv.certifications, next] });
            }}
            className="w-full py-2.5 text-xs font-semibold text-[#1D4ED8] border border-dashed border-[#1D4ED8]/40 bg-[#EFF6FF]/40 hover:bg-[#EFF6FF] rounded-lg inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add certification</span>
          </button>
        </div>
      );
    }

    if (key === "languages") {
      return (
        <div className="space-y-2.5">
          {cv.languages.map((lang) => (
            <div
              key={lang.id}
              className="p-2.5 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={lang.name}
                placeholder="Language"
                onChange={(e) =>
                  update({
                    languages: cv.languages.map((i) =>
                      i.id === lang.id ? { ...i, name: e.target.value } : i
                    ),
                  })
                }
                className={inputCls}
              />
              <select
                value={lang.level}
                onChange={(e) =>
                  update({
                    languages: cv.languages.map((i) =>
                      i.id === lang.id ? { ...i, level: e.target.value } : i
                    ),
                  })
                }
                className={inputCls}
              >
                <option value="Native">Native</option>
                <option value="C2">Fluent (C2)</option>
                <option value="Fluent">Fluent</option>
                <option value="Professional">Professional</option>
                <option value="Conversational">Conversational</option>
                <option value="Basic">Basic</option>
              </select>
              <button
                type="button"
                onClick={() =>
                  update({
                    languages: cv.languages.filter((i) => i.id !== lang.id),
                  })
                }
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              const next: LanguageItem = {
                id: uid("lang"),
                name: "",
                level: "Fluent",
              };
              update({ languages: [...cv.languages, next] });
            }}
            className="w-full py-2.5 text-xs font-semibold text-[#1D4ED8] border border-dashed border-[#1D4ED8]/40 bg-[#EFF6FF]/40 hover:bg-[#EFF6FF] rounded-lg inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add language</span>
          </button>
        </div>
      );
    }

    if (key === "hobbies") {
      const hobbies = cv.hobbies || [];
      const addHobby = () => {
        const items = hobbyDraft
          .split(",")
          .map((h) => h.trim())
          .filter(Boolean);
        if (!items.length) return;
        update({
          hobbies: [...hobbies, ...items],
          design: {
            ...cv.design,
            sections: { ...cv.design.sections, hobbies: true },
          },
        });
        setHobbyDraft("");
      };
      return (
        <div className="space-y-3">
          {hobbies.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {hobbies.map((hobby, i) => (
                <span
                  key={`${hobby}-${i}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-800 bg-[#F8FAFC] border border-slate-200 rounded-md"
                >
                  <span>{hobby}</span>
                  <button
                    type="button"
                    onClick={() =>
                      update({ hobbies: hobbies.filter((_, idx) => idx !== i) })
                    }
                    className="text-slate-400 hover:text-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input
              type="text"
              value={hobbyDraft}
              onChange={(e) => setHobbyDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addHobby();
                }
              }}
              placeholder="e.g., Photography, Chess, Open Source..."
              className={inputCls}
            />
            <button
              type="button"
              onClick={addHobby}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-lg shrink-0"
            >
              Add
            </button>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="h-screen flex flex-col bg-[#DDE2E8] overflow-hidden">
      {/* Crisp CVwizard-style Top Bar */}
      <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-3 sm:px-5 flex items-center justify-between gap-3 z-30">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">My CVs</span>
          </button>

          <div className="h-5 w-px bg-slate-200 shrink-0 hidden sm:block" />

          <div className="flex items-center gap-2 min-w-0">
            <input
              type="text"
              value={cv.title}
              onChange={(e) => update({ title: e.target.value })}
              aria-label="Resume title"
              className="font-display text-sm font-bold text-slate-900 bg-transparent hover:bg-slate-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 rounded px-2 py-1 min-w-0 max-w-[230px] sm:max-w-[280px] truncate"
            />
            <span className="hidden xl:inline text-xs text-slate-400 whitespace-nowrap">
              Saved locally
            </span>
          </div>

          <div className="hidden md:flex items-center gap-0.5 ml-1">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Undo"
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 rounded-md"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo"
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 rounded-md"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Document Language Selector (like CVwizard) */}
          <label className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg cursor-pointer">
            <Globe className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={docLang}
              onChange={(e) =>
                updateDesign({ documentLang: e.target.value as DocumentLang })
              }
              aria-label="Resume heading language"
              className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
            >
              {DOCUMENT_LANGS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.id.toUpperCase()}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={handleCopyPlainText}
            title="Copy ATS plain text"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            {copiedATS ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span className="hidden lg:inline">
              {copiedATS ? "Copied" : "Copy Text"}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAI}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI CV Builder</span>
            <span className="sm:hidden">AI</span>
          </button>

          <button
            type="button"
            onClick={onExportPDF}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </header>

      {/* Mobile Edit / Preview Switch */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-center shrink-0">
        <div className="inline-flex p-1 bg-slate-100 rounded-lg w-full max-w-xs">
          <button
            type="button"
            onClick={() => setMobilePane("edit")}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              mobilePane === "edit"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600"
            }`}
          >
            Edit CV
          </button>
          <button
            type="button"
            onClick={() => setMobilePane("preview")}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              mobilePane === "preview"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600"
            }`}
          >
            Preview
          </button>
        </div>
      </div>

      {/* CVwizard Split Workspace: Left Stacked Accordions | Right Live A4 Canvas */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT PANE: Stacked White Accordion Cards on Soft Neutral Ground */}
        <aside
          className={`${
            mobilePane === "edit" ? "block" : "hidden"
          } lg:block w-full lg:w-[49%] xl:w-[48%] max-w-[680px] shrink-0 bg-[#F4F5F7] border-r border-slate-300/70 overflow-y-auto cv-scroll`}
        >
          <div className="p-4 sm:p-6 space-y-3.5 pb-16">
            {aiError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{aiError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAiError(null)}
                  className="text-red-500 hover:text-red-800"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* 1. Personal details card (Signature CVwizard top card) */}
            <section className="rounded-xl bg-white border border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAccordion("personal")}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-slate-500">
                    <User className="w-4 h-4" />
                  </span>
                  <span className="font-display text-[15px] font-bold text-slate-900">
                    Personal details
                  </span>
                </div>
                {openSections.personal ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>

              {openSections.personal && (
                <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-4">
                  <div className="flex flex-col sm:flex-row gap-4 pt-3">
                    {/* Photo box (left square just like CVwizard) */}
                    <div className="shrink-0 flex flex-col items-start gap-1.5">
                      <span className="text-xs font-medium text-slate-600">
                        Photo
                      </span>
                      <div className="relative group w-[88px] h-[96px] rounded-lg border border-dashed border-slate-300 bg-[#F8FAFC] overflow-hidden flex items-center justify-center">
                        {cv.personal.photoDataUrl ? (
                          <>
                            <img
                              src={cv.personal.photoDataUrl}
                              alt="Profile"
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updatePersonal({ photoDataUrl: "" })
                              }
                              className="absolute top-1 right-1 p-1 rounded bg-slate-900/75 text-white hover:bg-red-600 transition-colors"
                              title="Remove photo"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => photoInputRef.current?.click()}
                            className="w-full h-full flex flex-col items-center justify-center gap-1 text-slate-400 hover:text-[#1D4ED8] transition-colors"
                          >
                            <Upload className="w-4 h-4" />
                            <span className="text-[11px] font-medium">
                              Upload
                            </span>
                          </button>
                        )}
                      </div>
                      <input
                        ref={photoInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </div>

                    <div className="flex-1 grid sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Full name</label>
                        <input
                          type="text"
                          value={cv.personal.fullName}
                          onChange={(e) =>
                            updatePersonal({ fullName: e.target.value })
                          }
                          placeholder="Enter your full name"
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Desired job title</label>
                        <input
                          type="text"
                          value={cv.personal.jobTitle}
                          onChange={(e) =>
                            updatePersonal({ jobTitle: e.target.value })
                          }
                          placeholder="e.g., Product Designer"
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Email address</label>
                      <input
                        type="email"
                        value={cv.personal.email}
                        onChange={(e) =>
                          updatePersonal({ email: e.target.value })
                        }
                        placeholder="you@example.com"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Phone number</label>
                      <input
                        type="tel"
                        value={cv.personal.phone}
                        onChange={(e) =>
                          updatePersonal({ phone: e.target.value })
                        }
                        placeholder="+92 300 000 0000"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>City / Country</label>
                      <input
                        type="text"
                        value={cv.personal.location}
                        onChange={(e) =>
                          updatePersonal({ location: e.target.value })
                        }
                        placeholder="Lahore, Pakistan"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Website / Portfolio</label>
                      <input
                        type="text"
                        value={cv.personal.website}
                        onChange={(e) =>
                          updatePersonal({ website: e.target.value })
                        }
                        placeholder="yoursite.com"
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>LinkedIn</label>
                      <input
                        type="text"
                        value={cv.personal.linkedin}
                        onChange={(e) =>
                          updatePersonal({ linkedin: e.target.value })
                        }
                        placeholder="linkedin.com/in/yourname"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  {/* Additional optional fields (CVwizard signature) */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowMorePersonal(!showMorePersonal)}
                      className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                    >
                      {showMorePersonal
                        ? "Hide additional details"
                        : "+ Additional details (DOB, Nationality, License)"}
                    </button>

                    {showMorePersonal && (
                      <div className="grid sm:grid-cols-3 gap-3 mt-3">
                        <div>
                          <label className={labelCls}>Date of birth</label>
                          <input
                            type="text"
                            value={cv.personal.dateOfBirth || ""}
                            onChange={(e) =>
                              updatePersonal({ dateOfBirth: e.target.value })
                            }
                            placeholder="12 May 1998"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Nationality</label>
                          <input
                            type="text"
                            value={cv.personal.nationality || ""}
                            onChange={(e) =>
                              updatePersonal({ nationality: e.target.value })
                            }
                            placeholder="Pakistani"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Driving license</label>
                          <input
                            type="text"
                            value={cv.personal.drivingLicense || ""}
                            onChange={(e) =>
                              updatePersonal({ drivingLicense: e.target.value })
                            }
                            placeholder="Category B"
                            className={inputCls}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* 2. Reorderable Core Section Accordion Cards */}
            {sectionOrder.map((key, sIdx) => {
              const meta = SECTION_META[key];
              const isOpen = Boolean(openSections[key]);
              const visible = isSectionVisible(key);
              const count = getSectionCount(key);

              return (
                <section
                  key={key}
                  className={`rounded-xl bg-white border border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden transition-opacity ${
                    visible ? "opacity-100" : "opacity-75"
                  }`}
                >
                  <div className="px-5 py-4 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors">
                    <button
                      type="button"
                      onClick={() => toggleAccordion(key)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left"
                    >
                      <span className="text-slate-500 shrink-0">
                        {meta.icon}
                      </span>
                      <span className="font-display text-[15px] font-bold text-slate-900 truncate">
                        {langLabels[key] || meta.defaultLabel}
                      </span>
                      <span className="text-xs text-slate-400 tabular-nums shrink-0">
                        {count}
                      </span>
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveSection(key, -1)}
                        disabled={sIdx === 0}
                        title="Move section up"
                        className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-25 rounded-md"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(key, 1)}
                        disabled={sIdx === sectionOrder.length - 1}
                        title="Move section down"
                        className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-25 rounded-md"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSectionVisibility(key)}
                        title={
                          visible ? "Hide on resume" : "Show on resume"
                        }
                        className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md"
                      >
                        {visible ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleAccordion(key)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md"
                        aria-label={isOpen ? "Collapse" : "Expand"}
                      >
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-3 border-t border-slate-100">
                      {renderCoreSectionBody(key)}
                    </div>
                  )}
                </section>
              );
            })}

            {/* 3. Custom Sections */}
            {(cv.customSections || []).map((sec) => {
              const isOpen = Boolean(openSections[sec.id]);
              return (
                <section
                  key={sec.id}
                  className="rounded-xl bg-white border border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
                >
                  <div className="px-5 py-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <FilePlus2 className="w-4 h-4 text-slate-500 shrink-0" />
                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) =>
                          update({
                            customSections: (cv.customSections || []).map((s) =>
                              s.id === sec.id
                                ? { ...s, title: e.target.value }
                                : s
                            ),
                          })
                        }
                        className="font-display text-[15px] font-bold text-slate-900 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 rounded px-1.5 py-0.5 min-w-0 flex-1"
                      />
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          update({
                            customSections: (cv.customSections || []).map((s) =>
                              s.id === sec.id
                                ? { ...s, visible: !s.visible }
                                : s
                            ),
                          })
                        }
                        className="p-1.5 text-slate-400 hover:text-slate-700"
                        title="Toggle visibility"
                      >
                        {sec.visible ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          update({
                            customSections: (cv.customSections || []).filter(
                              (s) => s.id !== sec.id
                            ),
                          })
                        }
                        className="p-1.5 text-slate-400 hover:text-red-600"
                        title="Delete section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleAccordion(sec.id)}
                        className="p-1.5 text-slate-400 hover:text-slate-700"
                      >
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3">
                      {sec.entries.map((entry) => (
                        <div
                          key={entry.id}
                          className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 space-y-2.5"
                        >
                          <div className="grid sm:grid-cols-2 gap-2.5">
                            <input
                              type="text"
                              value={entry.heading}
                              placeholder="Title / Item"
                              onChange={(e) =>
                                update({
                                  customSections: (cv.customSections || []).map(
                                    (s) =>
                                      s.id === sec.id
                                        ? {
                                            ...s,
                                            entries: s.entries.map((en) =>
                                              en.id === entry.id
                                                ? {
                                                    ...en,
                                                    heading: e.target.value,
                                                  }
                                                : en
                                            ),
                                          }
                                        : s
                                  ),
                                })
                              }
                              className={inputCls}
                            />
                            <input
                              type="text"
                              value={entry.date}
                              placeholder="Date / Year"
                              onChange={(e) =>
                                update({
                                  customSections: (cv.customSections || []).map(
                                    (s) =>
                                      s.id === sec.id
                                        ? {
                                            ...s,
                                            entries: s.entries.map((en) =>
                                              en.id === entry.id
                                                ? { ...en, date: e.target.value }
                                                : en
                                            ),
                                          }
                                        : s
                                  ),
                                })
                              }
                              className={inputCls}
                            />
                            <input
                              type="text"
                              value={entry.subheading}
                              placeholder="Organization / Subtitle"
                              onChange={(e) =>
                                update({
                                  customSections: (cv.customSections || []).map(
                                    (s) =>
                                      s.id === sec.id
                                        ? {
                                            ...s,
                                            entries: s.entries.map((en) =>
                                              en.id === entry.id
                                                ? {
                                                    ...en,
                                                    subheading: e.target.value,
                                                  }
                                                : en
                                            ),
                                          }
                                        : s
                                  ),
                                })
                              }
                              className={`${inputCls} sm:col-span-2`}
                            />
                            <textarea
                              rows={2}
                              value={entry.description}
                              placeholder="Details..."
                              onChange={(e) =>
                                update({
                                  customSections: (cv.customSections || []).map(
                                    (s) =>
                                      s.id === sec.id
                                        ? {
                                            ...s,
                                            entries: s.entries.map((en) =>
                                              en.id === entry.id
                                                ? {
                                                    ...en,
                                                    description: e.target.value,
                                                  }
                                                : en
                                            ),
                                          }
                                        : s
                                  ),
                                })
                              }
                              className={`${inputCls} sm:col-span-2 resize-none`}
                            />
                          </div>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                update({
                                  customSections: (cv.customSections || []).map(
                                    (s) =>
                                      s.id === sec.id
                                        ? {
                                            ...s,
                                            entries: s.entries.filter(
                                              (en) => en.id !== entry.id
                                            ),
                                          }
                                        : s
                                  ),
                                })
                              }
                              className="text-xs font-medium text-red-600 hover:underline"
                            >
                              Remove entry
                            </button>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          update({
                            customSections: (cv.customSections || []).map((s) =>
                              s.id === sec.id
                                ? {
                                    ...s,
                                    entries: [
                                      ...s.entries,
                                      {
                                        id: uid("ce"),
                                        heading: "",
                                        subheading: "",
                                        date: "",
                                        description: "",
                                      },
                                    ],
                                  }
                                : s
                            ),
                          })
                        }
                        className="w-full py-2 text-xs font-semibold text-[#1D4ED8] border border-dashed border-[#1D4ED8]/40 rounded-lg hover:bg-[#EFF6FF]"
                      >
                        + Add entry
                      </button>
                    </div>
                  )}
                </section>
              );
            })}

            {/* 4. Add Extra Section Strip (Signature CVwizard footer action) */}
            <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-4">
              <p className="text-xs font-semibold text-slate-600 mb-3">
                Add section
              </p>
              <div className="flex flex-wrap gap-2">
                {["Achievements", "References", "Internships", "Custom Section"].map(
                  (preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleAddCustomSection(preset)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-[#1D4ED8] hover:text-[#1D4ED8] rounded-lg transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{preset}</span>
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* RIGHT PANE: Calm Slate Preview Canvas + Floating Bottom Design Bar */}
        <section
          ref={previewWrapRef}
          className={`${
            mobilePane === "preview" ? "flex" : "hidden"
          } lg:flex flex-1 min-w-0 flex-col bg-[#DDE2E8] relative overflow-hidden`}
        >
          {/* Quiet Top Meta Line */}
          <div className="h-9 shrink-0 px-5 flex items-center justify-between text-xs text-slate-600">
            <span className="truncate">
              {activeTemplateMeta.name} · A4 (210 × 297 mm)
            </span>
            <span className="tabular-nums shrink-0 font-mono text-[11px]">
              {Math.round(effectiveZoom * 100)}%
            </span>
          </div>

          {/* Centered A4 Paper Sheet */}
          <div className="flex-1 overflow-auto cv-scroll px-6 pt-2 pb-24 flex justify-center items-start">
            <div
              className="origin-top transition-transform duration-150 shrink-0"
              style={{
                transform: `scale(${effectiveZoom})`,
                marginBottom: `${(effectiveZoom - 1) * A4_HEIGHT_PX}px`,
              }}
            >
              <div className="shadow-[0_18px_50px_-12px_rgba(15,23,42,0.28)] ring-1 ring-black/5 bg-white">
                <CVDocumentRenderer cv={cv} />
              </div>
            </div>
          </div>

          {/* SIGNATURE CVwizard Floating Bottom Design Toolbar */}
          <div
            ref={toolbarRef}
            className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2.5 max-w-[calc(100%-24px)]"
          >
            {/* Popover Panels */}
            {popover === "template" && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 w-[min(92vw,440px)]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Choose Template
                  </h3>
                  <button
                    type="button"
                    onClick={() => setPopover(null)}
                    className="p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2.5 max-h-[340px] overflow-y-auto cv-scroll pr-1">
                  {TEMPLATES.map((tpl) => {
                    const selected = cv.design.templateId === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() =>
                          updateDesign({
                            templateId: tpl.id as CVTemplateId,
                            fontPreset: tpl.defaultFont,
                          })
                        }
                        className={`p-1.5 rounded-xl border text-left transition-all ${
                          selected
                            ? "border-[#1D4ED8] bg-[#EFF6FF] ring-2 ring-[#1D4ED8]/25"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        }`}
                      >
                        <div className="rounded overflow-hidden border border-slate-200/80 mb-1.5">
                          <ScaledCVPreview
                            cv={{
                              ...cv,
                              design: {
                                ...cv.design,
                                templateId: tpl.id,
                                fontPreset: tpl.defaultFont,
                              },
                            }}
                          />
                        </div>
                        <p className="text-[11px] font-bold text-slate-900 text-center truncate">
                          {tpl.name}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {popover === "color" && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 w-[min(92vw,320px)]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Accent Color
                  </h3>
                  <button
                    type="button"
                    onClick={() => setPopover(null)}
                    className="p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {ACCENT_OPTIONS.map((opt) => {
                    const active =
                      cv.design.accentHex.toLowerCase() ===
                      opt.hex.toLowerCase();
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateDesign({ accentHex: opt.hex })}
                        title={opt.label}
                        className={`w-8 h-8 rounded-full transition-transform ${
                          active
                            ? "ring-2 ring-offset-2 ring-slate-900 scale-105"
                            : "hover:scale-110"
                        }`}
                        style={{ backgroundColor: opt.hex }}
                      />
                    );
                  })}
                  <label
                    title="Custom color"
                    className="w-8 h-8 rounded-full border border-dashed border-slate-400 flex items-center justify-center cursor-pointer overflow-hidden relative"
                  >
                    <input
                      type="color"
                      value={cv.design.accentHex}
                      onChange={(e) =>
                        updateDesign({ accentHex: e.target.value })
                      }
                      className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                    />
                    <Plus className="w-3.5 h-3.5 text-slate-600" />
                  </label>
                </div>
              </div>
            )}

            {popover === "font" && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 w-[min(92vw,340px)] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Typography
                  </h3>
                  <button
                    type="button"
                    onClick={() => setPopover(null)}
                    className="p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-1.5">
                  {FONT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateDesign({ fontPreset: preset.id })}
                      className={`w-full px-3 py-2 rounded-lg border text-left transition-colors ${
                        cv.design.fontPreset === preset.id
                          ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]"
                          : "border-slate-200 hover:border-slate-300 text-slate-800"
                      }`}
                    >
                      <p className="text-xs font-bold">{preset.label}</p>
                      <p className="text-[11px] opacity-75">{preset.preview}</p>
                    </button>
                  ))}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-600 mb-1.5">
                    Font size
                  </p>
                  <div className="inline-flex p-1 bg-slate-100 rounded-lg w-full">
                    {(
                      [
                        ["sm", "Small"],
                        ["md", "Medium"],
                        ["lg", "Large"],
                      ] as Array<[FontSizeScale, string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => updateDesign({ fontSizeScale: id })}
                        className={`flex-1 py-1 text-xs font-semibold rounded-md transition-colors ${
                          (cv.design.fontSizeScale || "md") === id
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-600"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {popover === "spacing" && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 w-[min(92vw,310px)] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Layout &amp; Spacing
                  </h3>
                  <button
                    type="button"
                    onClick={() => setPopover(null)}
                    className="p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-600 mb-1.5">
                    Page density
                  </p>
                  <div className="inline-flex p-1 bg-slate-100 rounded-lg w-full">
                    {DENSITY_PRESETS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => updateDesign({ density: d.id })}
                        className={`flex-1 py-1 text-xs font-semibold rounded-md transition-colors ${
                          cv.design.density === d.id
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-600"
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-600 mb-1.5">
                    Skills indicator
                  </p>
                  <div className="inline-flex p-1 bg-slate-100 rounded-lg w-full">
                    {(["text", "dots", "bars"] as SkillDisplayMode[]).map(
                      (m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => updateDesign({ skillDisplay: m })}
                          className={`flex-1 py-1 text-xs font-semibold rounded-md capitalize transition-colors ${
                            (cv.design.skillDisplay || "text") === m
                              ? "bg-white text-slate-900 shadow-sm"
                              : "text-slate-600"
                          }`}
                        >
                          {m}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Main Dark Floating Pill Bar */}
            <div className="bg-slate-900/95 backdrop-blur-md text-white rounded-full shadow-[0_12px_32px_rgba(15,23,42,0.32)] px-2 py-1.5 flex items-center gap-0.5 sm:gap-1 border border-white/10">
              <button
                type="button"
                onClick={() =>
                  setPopover(popover === "template" ? null : "template")
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                  popover === "template"
                    ? "bg-white text-slate-900"
                    : "text-white/90 hover:bg-white/10"
                }`}
              >
                <LayoutTemplate className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Template</span>
              </button>

              <button
                type="button"
                onClick={() => setPopover(popover === "color" ? null : "color")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                  popover === "color"
                    ? "bg-white text-slate-900"
                    : "text-white/90 hover:bg-white/10"
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Color</span>
              </button>

              <button
                type="button"
                onClick={() => setPopover(popover === "font" ? null : "font")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                  popover === "font"
                    ? "bg-white text-slate-900"
                    : "text-white/90 hover:bg-white/10"
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Font</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setPopover(popover === "spacing" ? null : "spacing")
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                  popover === "spacing"
                    ? "bg-white text-slate-900"
                    : "text-white/90 hover:bg-white/10"
                }`}
              >
                <Rows3 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Spacing</span>
              </button>

              <div className="h-4 w-px bg-white/20 mx-1 hidden sm:block" />

              <button
                type="button"
                onClick={() =>
                  setZoomOverride(
                    Math.max(0.38, Number((effectiveZoom - 0.08).toFixed(2)))
                  )
                }
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-full hidden sm:inline-flex"
                title="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setZoomOverride(
                    Math.min(1.15, Number((effectiveZoom + 0.08).toFixed(2)))
                  )
                }
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-full hidden sm:inline-flex"
                title="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={onExportPDF}
                className="ml-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-blue-600 rounded-full transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
