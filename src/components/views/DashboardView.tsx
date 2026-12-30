import { useRef, useState } from "react";
import {
  Plus,
  Sparkles,
  Search,
  Copy,
  Trash2,
  Printer,
  Edit3,
  LayoutGrid,
  FileText,
  Home,
  Download,
  Upload,
} from "lucide-react";
import type { CVDocument } from "../../types/cv";
import { TEMPLATES } from "../../data/templates";
import { formatRelativeDate, downloadJSON } from "../../utils/storage";
import { ScaledCVPreview } from "../cv/ScaledCVPreview";

interface DashboardViewProps {
  docs: CVDocument[];
  onGoHome: () => void;
  onOpenTemplates: () => void;
  onOpenAI: () => void;
  onCreateBlank: () => void;
  onEditDoc: (id: string) => void;
  onDuplicateDoc: (id: string) => void;
  onDeleteDoc: (id: string) => void;
  onExportPDF: (doc: CVDocument) => void;
  onImportDocs: (imported: CVDocument[]) => void;
}

export function DashboardView({
  docs,
  onGoHome,
  onOpenTemplates,
  onOpenAI,
  onCreateBlank,
  onEditDoc,
  onDuplicateDoc,
  onDeleteDoc,
  onExportPDF,
  onImportDocs,
}: DashboardViewProps) {
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<CVDocument | null>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = docs.filter((doc) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      doc.title.toLowerCase().includes(q) ||
      doc.personal.fullName.toLowerCase().includes(q) ||
      doc.personal.jobTitle.toLowerCase().includes(q) ||
      doc.design.templateId.toLowerCase().includes(q)
    );
  });

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const list = Array.isArray(parsed) ? parsed : [parsed];
        const valid = list.filter(
          (item) => item && typeof item === "object" && item.personal && item.design
        ) as CVDocument[];
        if (valid.length === 0) {
          setImportFeedback("That JSON file does not contain valid FolioCV resumes.");
          return;
        }
        onImportDocs(valid);
        setImportFeedback(`Imported ${valid.length} resume${valid.length > 1 ? "s" : ""}.`);
        setTimeout(() => setImportFeedback(null), 3500);
      } catch {
        setImportFeedback("Could not read JSON file. Please choose a valid backup.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A] flex flex-col lg:flex-row">
      {/* Left Workspace Sidebar */}
      <aside className="w-full lg:w-[248px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onGoHome}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap"
          >
            FolioCV
          </button>
          <span className="text-xs text-slate-500">Guest Mode</span>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          <button
            type="button"
            className="flex items-center gap-2.5 px-3 py-2 text-sm font-semibold rounded-lg bg-[#EFF6FF] text-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>My CVs</span>
            <span className="ml-auto text-xs tabular-nums text-[#1D4ED8]/80 hidden lg:inline">
              {docs.length}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenTemplates}
            className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            <LayoutGrid className="w-4 h-4 shrink-0" />
            <span>Templates</span>
          </button>
          <button
            type="button"
            onClick={onOpenAI}
            className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>AI Generator</span>
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Homepage</span>
          </button>
        </nav>

        <div className="mt-auto p-4 border-t border-slate-200 hidden lg:block space-y-3">
          <div>
            <p className="text-xs font-semibold text-slate-800">
              Saved locally in browser
            </p>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              No account needed. Export a JSON backup anytime to move CVs across
              devices.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadJSON("foliocv-backup.json", docs)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Backup</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleFileImport}
              className="hidden"
            />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-500 min-w-0">
            <span className="hidden sm:inline">Workspace</span>
            <span className="hidden sm:inline" aria-hidden="true">
              /
            </span>
            <h1 className="font-display text-lg font-bold text-slate-900 truncate">
              My Resumes
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenAI}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate with AI</span>
            </button>
            <button
              type="button"
              onClick={onCreateBlank}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Blank CV</span>
            </button>
          </div>
        </header>

        <div className="p-6 lg:p-8 max-w-[1280px] w-full mx-auto flex-1">
          {importFeedback && (
            <div className="mb-5 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-medium">
              {importFeedback}
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, name, or template..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </div>

            <p className="text-xs text-slate-500 tabular-nums">
              {filtered.length} {filtered.length === 1 ? "resume" : "resumes"} ·
              Autosaved locally
            </p>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-12 text-center">
              <FileText className="w-8 h-8 text-slate-400 mx-auto mb-3" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                {search ? "No matching resumes found" : "Create your first CV"}
              </h2>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                {search
                  ? "Try clearing your search filter or create a new resume."
                  : "Generate a complete tailored CV with AI in seconds, or start from a clean blank template."}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={onOpenAI}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate with AI</span>
                </button>
                <button
                  type="button"
                  onClick={onCreateBlank}
                  className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Start Blank
                </button>
              </div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {/* Quick Create Card */}
              <button
                type="button"
                onClick={onOpenAI}
                className="group min-h-[340px] rounded-xl border border-dashed border-slate-300 bg-white hover:border-[#1D4ED8] hover:bg-[#EFF6FF]/40 transition-colors flex flex-col items-center justify-center p-6 text-center"
              >
                <div className="w-11 h-11 rounded-full bg-slate-100 group-hover:bg-[#1D4ED8] group-hover:text-white text-slate-600 flex items-center justify-center transition-colors mb-3">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="font-display text-base font-bold text-slate-900">
                  Create with AI
                </span>
                <span className="text-xs text-slate-500 mt-1 max-w-[200px] leading-relaxed">
                  Enter name, education, and skills for a complete tailored CV
                </span>
              </button>

              {filtered.map((doc) => {
                const tplName =
                  TEMPLATES.find((t) => t.id === doc.design.templateId)?.name ||
                  "Cobalt";
                return (
                  <article
                    key={doc.id}
                    className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-slate-300 transition-colors flex flex-col"
                  >
                    <div
                      onClick={() => onEditDoc(doc.id)}
                      className="bg-[#ECEEF2] p-4 border-b border-slate-200/80 cursor-pointer"
                    >
                      <div className="rounded-sm overflow-hidden shadow-sm ring-1 ring-black/5 transition-transform duration-200 group-hover:-translate-y-0.5">
                        <ScaledCVPreview cv={doc} />
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <button
                          type="button"
                          onClick={() => onEditDoc(doc.id)}
                          className="text-left font-display text-sm font-bold text-slate-900 hover:text-[#1D4ED8] line-clamp-1 transition-colors"
                        >
                          {doc.title}
                        </button>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {tplName} · {formatRelativeDate(doc.updatedAt)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 gap-1">
                        <button
                          type="button"
                          onClick={() => onEditDoc(doc.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 rounded-md transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => onExportPDF(doc)}
                            title="Export PDF"
                            className="p-1.5 text-slate-500 hover:text-[#1D4ED8] hover:bg-blue-50 rounded-md transition-colors"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateDoc(doc.id)}
                            title="Duplicate"
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(doc)}
                            title="Delete"
                            className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* In-UI Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-sm w-full p-6">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Delete this CV?
            </h3>
            <p className="text-sm text-slate-600 mt-2">
              “{deleteTarget.title}” will be removed from this browser. This
              cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteDoc(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
              >
                Delete CV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
