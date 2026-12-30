import { useState } from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import type { CVDocument, CVTemplateCategory, CVTemplateId } from "../../types/cv";
import {
  ACCENT_OPTIONS,
  TEMPLATES,
  createTemplateShowcaseCV,
} from "../../data/templates";
import { ScaledCVPreview } from "../cv/ScaledCVPreview";

interface TemplatesViewProps {
  activeCV: CVDocument | null;
  onBack: () => void;
  onSelectTemplate: (templateId: CVTemplateId, accentHex?: string) => void;
  onOpenAI: (templateId: CVTemplateId) => void;
}

const CATEGORIES: Array<"All" | CVTemplateCategory> = [
  "All",
  "Modern",
  "Classic",
  "Executive",
  "Minimal",
  "Creative",
  "Technical",
];

export function TemplatesView({
  activeCV,
  onBack,
  onSelectTemplate,
  onOpenAI,
}: TemplatesViewProps) {
  const [category, setCategory] = useState<"All" | CVTemplateCategory>("All");
  const [previewAccent, setPreviewAccent] = useState<string | null>(null);
  const [useMyData, setUseMyData] = useState(Boolean(activeCV));

  const list =
    category === "All"
      ? TEMPLATES
      : TEMPLATES.filter((t) => t.category === category);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A]">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <h1 className="font-display text-base font-bold text-slate-900 whitespace-nowrap">
            Resume Templates
          </h1>

          <button
            type="button"
            onClick={() => onOpenAI("cobalt")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Generator</span>
          </button>
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-6 py-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
              Choose a printable A4 layout
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Every template supports exact vector PDF output and live accent
              customization.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Accent Color Swatches */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Preview color:</span>
              <div className="flex items-center gap-1.5">
                {ACCENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.label}
                    onClick={() =>
                      setPreviewAccent(
                        previewAccent === opt.hex ? null : opt.hex
                      )
                    }
                    className={`w-5 h-5 rounded-full transition-transform ${
                      previewAccent === opt.hex
                        ? "ring-2 ring-offset-2 ring-slate-900 scale-110"
                        : "hover:scale-110"
                    }`}
                    style={{ backgroundColor: opt.hex }}
                  />
                ))}
              </div>
            </div>

            {activeCV && (
              <div className="flex items-center p-1 bg-slate-200/70 rounded-lg">
                <button
                  type="button"
                  onClick={() => setUseMyData(false)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                    !useMyData
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600"
                  }`}
                >
                  Sample data
                </button>
                <button
                  type="button"
                  onClick={() => setUseMyData(true)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                    useMyData
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600"
                  }`}
                >
                  My CV data
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg w-fit mb-9">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                category === c
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {list.map((tpl) => {
            const base =
              useMyData && activeCV
                ? activeCV
                : createTemplateShowcaseCV(tpl.id);
            const renderedCV: CVDocument = {
              ...base,
              design: {
                ...base.design,
                templateId: tpl.id,
                accentHex: previewAccent || tpl.defaultAccent,
                fontPreset: tpl.defaultFont,
              },
            };

            return (
              <article
                key={tpl.id}
                className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-slate-300 transition-colors flex flex-col"
              >
                <div className="bg-[#ECEEF2] p-5 border-b border-slate-200/80">
                  <div className="rounded-sm overflow-hidden shadow-md ring-1 ring-black/5 transition-transform duration-200 group-hover:-translate-y-0.5">
                    <ScaledCVPreview cv={renderedCV} />
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {tpl.name}
                      </h3>
                      <span className="text-xs text-slate-500">
                        {tpl.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {tpl.description}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                      Best for: {tpl.bestFor}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectTemplate(
                          tpl.id,
                          previewAccent || tpl.defaultAccent
                        )
                      }
                      className="flex-1 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-md transition-colors"
                    >
                      Use template
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAI(tpl.id)}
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
      </main>
    </div>
  );
}
