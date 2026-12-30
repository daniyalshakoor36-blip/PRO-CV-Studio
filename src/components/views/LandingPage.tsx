import { useState } from "react";
import { ArrowRight, FileText, Sparkles, Printer, Layers, Check } from "lucide-react";
import type { CVTemplateCategory, CVTemplateId } from "../../types/cv";
import {
  ASSET_IMAGES,
  TEMPLATES,
  createTemplateShowcaseCV,
} from "../../data/templates";
import { ScaledCVPreview } from "../cv/ScaledCVPreview";

interface LandingPageProps {
  savedCount: number;
  onStartBlank: (templateId?: CVTemplateId) => void;
  onOpenAI: (templateId?: CVTemplateId) => void;
  onOpenDashboard: () => void;
  onOpenTemplates: () => void;
}

const FILTER_CATEGORIES: Array<"All" | CVTemplateCategory> = [
  "All",
  "Modern",
  "Classic",
  "Executive",
  "Minimal",
  "Creative",
  "Technical",
];

export function LandingPage({
  savedCount,
  onStartBlank,
  onOpenAI,
  onOpenDashboard,
  onOpenTemplates,
}: LandingPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | CVTemplateCategory
  >("All");
  const [heroImgError, setHeroImgError] = useState(false);

  const visibleTemplates =
    selectedCategory === "All"
      ? TEMPLATES
      : TEMPLATES.filter((t) => t.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A]">
      {/* Exact 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F7F8FA]/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            FolioCV
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#templates"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Templates
            </a>
            <a
              href="#capabilities"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <button
              type="button"
              onClick={() => onOpenAI()}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              AI Generator
            </button>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Dashboard
            </button>
          </nav>

          <button
            type="button"
            onClick={onOpenDashboard}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
          >
            {savedCount > 0 ? "Open My CVs" : "Create CV"}
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero Split Section */}
        <section className="max-w-[1200px] mx-auto px-6 pt-12 pb-14 lg:pt-20 lg:pb-16">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-slate-500 mb-4">
                Guest Mode included · No account required · Instant A4 PDF
              </p>

              <h1
                className="font-display font-bold tracking-tight text-slate-900 leading-[1.08]"
                style={{
                  fontSize: "clamp(2.25rem, 4.1vw, 3.65rem)",
                  textWrap: "balance",
                }}
              >
                Build a resume hiring managers actually want to read.
              </h1>

              <p className="mt-5 text-base lg:text-[17px] text-slate-600 leading-relaxed max-w-[54ch]">
                Draft a complete CV from your name, education, and skills with
                AI, refine every section inside a live A4 editor, and download
                a razor-sharp PDF with zero misaligned text.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenAI()}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Generate CV with AI</span>
                </button>

                <button
                  type="button"
                  onClick={() => onStartBlank("cobalt")}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Start in Guest Mode</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  Saves privately in your browser
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  ATS-friendly vector text
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  6 printable A4 layouts
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-200 bg-slate-200">
                {!heroImgError ? (
                  <img
                    src={ASSET_IMAGES.heroDesk}
                    alt="Minimalist studio desk featuring crisp printed A4 resumes and a cobalt portfolio folder"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-100 via-white to-blue-50 flex items-center justify-center p-10">
                    <div className="text-center">
                      <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                      <p className="text-sm font-medium text-slate-600">
                        Precision A4 Resume Studio
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Quiet Proof Strip */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                0
              </p>
              <p className="text-sm text-slate-600 mt-0.5">
                Signups required to build
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                6
              </p>
              <p className="text-sm text-slate-600 mt-0.5">
                Distinct A4 print templates
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                3 inputs
              </p>
              <p className="text-sm text-slate-600 mt-0.5">
                Needed for a full AI draft
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                210 × 297
              </p>
              <p className="text-sm text-slate-600 mt-0.5">
                Exact millimeter A4 output
              </p>
            </div>
          </div>
        </section>

        {/* Capabilities — Asymmetric Bento Layout */}
        <section
          id="capabilities"
          className="bg-white border-y border-slate-200 py-16 lg:py-24"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-medium text-[#1D4ED8] mb-2">
                Built for speed and clarity
              </p>
              <h2
                className="font-display text-3xl lg:text-4xl font-bold tracking-tight text-slate-900"
                style={{ textWrap: "balance" }}
              >
                Everything you need to go from blank page to ready-to-send PDF.
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2 p-8 rounded-xl border border-slate-200 bg-[#F7F8FA] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      01
                    </span>
                    <Sparkles className="w-5 h-5 text-[#1D4ED8]" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    AI CV Generator from three basics
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mt-2 max-w-[60ch]">
                    Enter just your name, education, and skills. FolioCV drafts
                    a tailored executive summary, action-oriented experience
                    bullets, structured skill groups, and relevant project
                    highlights directly inside the live editor.
                  </p>
                </div>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => onOpenAI()}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] transition-colors"
                  >
                    <span>Try the AI generator</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-8 rounded-xl border border-slate-200 bg-[#F7F8FA]">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    02
                  </span>
                  <FileText className="w-5 h-5 text-slate-700" />
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Instant Guest Mode
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-2">
                  No registration screen or password reset. Start building right
                  away and manage multiple resume versions saved automatically
                  in your browser.
                </p>
              </div>

              <div className="p-8 rounded-xl border border-slate-200 bg-[#F7F8FA]">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    03
                  </span>
                  <Layers className="w-5 h-5 text-slate-700" />
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  One-click layout switching
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-2">
                  Switch between Meridian, Geneva, Cobalt, Zurich, Atelier, and
                  Verge anytime with custom colors, typography, and spacing
                  without losing a word.
                </p>
              </div>

              <div className="md:col-span-2 p-8 rounded-xl border border-slate-200 bg-[#F7F8FA] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      04
                    </span>
                    <Printer className="w-5 h-5 text-[#1D4ED8]" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Vector A4 PDF export with zero clipping
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mt-2 max-w-[60ch]">
                    Unlike blurry screenshot PDF tools, FolioCV prints directly
                    to crisp vector text with exact A4 dimensions, background
                    color preservation, and smart page-break rules that keep
                    every role and section intact.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-6 text-xs text-slate-500">
                  <span>Selectable ATS text</span>
                  <span>Exact 210mm width</span>
                  <span>Zero clipped lines</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Template Showcase */}
        <section id="templates" className="py-16 lg:py-24">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-sm font-medium text-[#1D4ED8] mb-2">
                  Printable Resume Templates
                </p>
                <h2 className="font-display text-3xl lg:text-4xl font-bold tracking-tight text-slate-900">
                  Designed to look sharp on screen and paper.
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenTemplates}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View full gallery</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Interactive filter controls */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg w-fit mb-10">
              {FILTER_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === category
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {visibleTemplates.map((template) => {
                const sampleDoc = createTemplateShowcaseCV(template.id);
                return (
                  <article
                    key={template.id}
                    className="group flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-slate-300 transition-colors"
                  >
                    <div className="bg-[#ECEEF2] p-5 border-b border-slate-200/80">
                      <div className="rounded-sm overflow-hidden shadow-md ring-1 ring-black/5 transition-transform duration-200 group-hover:-translate-y-0.5">
                        <ScaledCVPreview cv={sampleDoc} />
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-display text-lg font-bold text-slate-900">
                            {template.name}
                          </h3>
                          <span className="text-xs text-slate-500">
                            {template.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {template.bestFor}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => onStartBlank(template.id)}
                          className="flex-1 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-md transition-colors whitespace-nowrap"
                        >
                          Use template
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenAI(template.id)}
                          className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
                        >
                          Fill with AI
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Proof / Testimonials */}
        <section className="bg-white border-t border-slate-200 py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="mb-10">
              <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">
                Built for graduates, builders, and hiring leads.
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <blockquote className="p-7 rounded-xl border border-slate-200 bg-[#F7F8FA] flex flex-col justify-between gap-6">
                <p className="text-sm lg:text-[15px] text-slate-700 leading-relaxed">
                  “I skipped signing up, typed my degree and five skills, and
                  had a clean first draft in seconds. Switching from a two-column
                  layout to Geneva for consulting interviews took one click.”
                </p>
                <div className="flex items-center gap-3.5">
                  <img
                    src={ASSET_IMAGES.testimonialOne}
                    alt="Portrait of Sana Farooq"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover bg-slate-200 shrink-0"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Sana Farooq
                    </p>
                    <p className="text-xs text-slate-500">
                      Product Manager · Payloop Financial
                    </p>
                  </div>
                </div>
              </blockquote>

              <blockquote className="p-7 rounded-xl border border-slate-200 bg-[#F7F8FA] flex flex-col justify-between gap-6">
                <p className="text-sm lg:text-[15px] text-slate-700 leading-relaxed">
                  “Most free CV builders break formatting when you export to PDF.
                  Verge printed straight to crisp selectable text on a single A4
                  sheet with exact alignment.”
                </p>
                <div className="flex items-center gap-3.5">
                  <img
                    src={ASSET_IMAGES.testimonialTwo}
                    alt="Portrait of David Miller"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover bg-slate-200 shrink-0"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      David Miller
                    </p>
                    <p className="text-xs text-slate-500">
                      Engineering Lead · Harborline Cloud
                    </p>
                  </div>
                </div>
              </blockquote>
            </div>

            {/* Final CTA band */}
            <div className="mt-14 p-8 lg:p-12 rounded-xl bg-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h3 className="font-display text-2xl lg:text-3xl font-bold tracking-tight">
                  Ready to draft your next CV?
                </h3>
                <p className="text-sm text-slate-300 mt-2 max-w-xl">
                  Create unlimited resume versions in Guest Mode, tailor copy
                  with AI, and export print-ready A4 PDFs immediately.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenAI()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate with AI</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="px-5 py-2.5 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
                >
                  Open Dashboard
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-[#F7F8FA]">
        <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-bold text-slate-900">
              FolioCV
            </span>
            <span aria-hidden="true">·</span>
            <span>Guest Mode local storage · Print-ready A4 PDF studio</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenTemplates}
              className="hover:text-slate-900 transition-colors"
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => onOpenAI()}
              className="hover:text-slate-900 transition-colors"
            >
              AI Generator
            </button>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="hover:text-slate-900 transition-colors"
            >
              My CVs
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
