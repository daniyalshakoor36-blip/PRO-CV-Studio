import { useState } from "react";
import { X, Sparkles, Loader2, AlertCircle } from "lucide-react";
import type { CVDocument, CVTemplateId } from "../../types/cv";
import { TEMPLATES, ACCENT_OPTIONS } from "../../data/templates";
import { uid } from "../../utils/storage";

interface AIGeneratorModalProps {
  initialTemplateId?: CVTemplateId;
  onClose: () => void;
  onGenerated: (doc: CVDocument) => void;
}

const EXPERIENCE_LEVELS = [
  "Student / Fresher",
  "Early Career (1–2 yrs)",
  "Mid-Level (3–5 yrs)",
  "Senior (6+ yrs)",
  "Career Changer",
];

const TONES = [
  "Professional & Concise",
  "Impact & Metrics",
  "Executive & Formal",
  "Creative & Clear",
];

export function AIGeneratorModal({
  initialTemplateId = "cobalt",
  onClose,
  onGenerated,
}: AIGeneratorModalProps) {
  const [fullName, setFullName] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [education, setEducation] = useState("");
  const [skills, setSkills] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Mid-Level (3–5 yrs)");
  const [tone, setTone] = useState("Professional & Concise");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [templateId, setTemplateId] = useState<CVTemplateId>(initialTemplateId);
  const [showOptional, setShowOptional] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedTemplate =
    TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[2];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!education.trim() && !skills.trim() && !targetRole.trim()) {
      setError("Add your education, skills, or target role so AI can tailor your CV.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/generate-cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          targetRole: targetRole.trim(),
          education: education.trim(),
          skills: skills.trim(),
          experienceLevel,
          tone,
          email: email.trim(),
          phone: phone.trim(),
          location: location.trim(),
          notes: notes.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to generate CV. Please try again.");
      }

      const aiCV = data.cv;
      const now = new Date().toISOString();
      const accentHex =
        selectedTemplate.defaultAccent || ACCENT_OPTIONS[0].hex;

      const generatedDoc: CVDocument = {
        id: uid("cv"),
        title: `${fullName.trim()} — ${aiCV.jobTitle || targetRole.trim() || "Resume"}`,
        createdAt: now,
        updatedAt: now,
        personal: {
          fullName: fullName.trim(),
          jobTitle: aiCV.jobTitle || targetRole.trim() || "",
          email: email.trim(),
          phone: phone.trim(),
          location: location.trim(),
          website: "",
          linkedin: "",
          summary: aiCV.summary || "",
          photoDataUrl: "",
        },
        experiences: Array.isArray(aiCV.experiences)
          ? aiCV.experiences.map((exp: any) => ({
              id: uid("exp"),
              role: String(exp.role || ""),
              company: String(exp.company || ""),
              location: String(exp.location || ""),
              startDate: String(exp.startDate || ""),
              endDate: String(exp.endDate || ""),
              current: /present/i.test(String(exp.endDate || "")),
              highlights: Array.isArray(exp.highlights)
                ? exp.highlights.map((h: any) => String(h))
                : [],
            }))
          : [],
        education: Array.isArray(aiCV.education)
          ? aiCV.education.map((edu: any) => ({
              id: uid("edu"),
              degree: String(edu.degree || ""),
              school: String(edu.school || ""),
              location: String(edu.location || ""),
              startDate: String(edu.startDate || ""),
              endDate: String(edu.endDate || ""),
              details: String(edu.details || ""),
            }))
          : [],
        skillGroups: Array.isArray(aiCV.skillGroups)
          ? aiCV.skillGroups.map((g: any) => ({
              id: uid("sg"),
              category: String(g.category || "Skills"),
              items: Array.isArray(g.items)
                ? g.items.map((i: any) => String(i))
                : [],
            }))
          : [],
        projects: Array.isArray(aiCV.projects)
          ? aiCV.projects.map((p: any) => ({
              id: uid("proj"),
              name: String(p.name || ""),
              role: String(p.role || ""),
              date: String(p.date || ""),
              link: "",
              description: String(p.description || ""),
            }))
          : [],
        certifications: Array.isArray(aiCV.certifications)
          ? aiCV.certifications.map((c: any) => ({
              id: uid("cert"),
              name: String(c.name || ""),
              issuer: String(c.issuer || ""),
              year: String(c.year || ""),
            }))
          : [],
        languages: Array.isArray(aiCV.languages)
          ? aiCV.languages.map((l: any) => ({
              id: uid("lang"),
              name: String(l.name || ""),
              level: String(l.level || "Professional"),
            }))
          : [{ id: uid("lang"), name: "English", level: "Professional" }],
        design: {
          templateId: selectedTemplate.id,
          accentHex,
          fontPreset: selectedTemplate.defaultFont,
          density: "balanced",
          sections: {
            summary: true,
            experience: true,
            education: true,
            skills: true,
            projects: Array.isArray(aiCV.projects) && aiCV.projects.length > 0,
            certifications:
              Array.isArray(aiCV.certifications) &&
              aiCV.certifications.length > 0,
            languages: true,
            photo: false,
          },
        },
      };

      onGenerated(generatedDoc);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while generating your CV."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl my-auto overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                AI CV Generator
              </h2>
              <p className="text-xs text-slate-500">
                Enter your name, education, and skills — edit everything freely after.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto cv-scroll">
          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Daniyal Shakoor"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Target Role (Optional)
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Frontend Developer"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Education <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={2}
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="e.g., BS Computer Science, FAST University, 2020–2024, CGPA 3.6"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Key Skills <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={2}
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="e.g., React, TypeScript, Tailwind CSS, Node.js, UI Design, Figma"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] resize-none"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Experience Level
              </label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              >
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Writing Tone
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              >
                {TONES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Template selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Starting Template
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {TEMPLATES.map((tpl) => {
                const active = tpl.id === templateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={`px-2 py-2 text-xs font-semibold rounded-lg border transition-colors text-center ${
                      active
                        ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {tpl.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Contact / Notes Accordion */}
          <div className="border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={() => setShowOptional(!showOptional)}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              {showOptional ? "Hide" : "Add"} contact details &amp; extra notes (optional)
            </button>

            {showOptional && (
              <div className="mt-4 space-y-4">
                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone number"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City, Country"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  />
                </div>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional: mention past companies, internships, freelance projects, or achievements..."
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] resize-none"
                />
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              You can edit every word after generation.
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating CV...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Complete CV</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
