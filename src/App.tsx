import { useEffect, useState } from "react";
import type { AppView, CVDocument, CVTemplateId } from "./types/cv";
import { createBlankCV, TEMPLATES } from "./data/templates";
import { duplicateCV, loadCVs, saveCVs } from "./utils/storage";
import { LandingPage } from "./components/views/LandingPage";
import { DashboardView } from "./components/views/DashboardView";
import { TemplatesView } from "./components/views/TemplatesView";
import { EditorView } from "./components/views/EditorView";
import { AIGeneratorModal } from "./components/modals/AIGeneratorModal";
import { PrintGuideModal } from "./components/modals/PrintGuideModal";
import { CVDocumentRenderer } from "./components/cv/CVDocumentRenderer";

export default function App() {
  const [docs, setDocs] = useState<CVDocument[]>(() => loadCVs());
  const [view, setView] = useState<AppView>("editor");
  const [activeDocId, setActiveDocId] = useState<string | null>(
    () => loadCVs()[0]?.id || null
  );

  // Undo/Redo history for active editing session
  const [historyPast, setHistoryPast] = useState<CVDocument[]>([]);
  const [historyFuture, setHistoryFuture] = useState<CVDocument[]>([]);

  // Modals
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiInitialTemplate, setAiInitialTemplate] =
    useState<CVTemplateId>("cobalt");
  const [printDoc, setPrintDoc] = useState<CVDocument | null>(null);
  const [printGuideOpen, setPrintGuideOpen] = useState(false);

  // Persist to localStorage automatically (Guest Mode)
  useEffect(() => {
    saveCVs(docs);
  }, [docs]);

  const activeDoc = docs.find((d) => d.id === activeDocId) || docs[0] || null;

  const openEditorFor = (id: string) => {
    setActiveDocId(id);
    setHistoryPast([]);
    setHistoryFuture([]);
    setView("editor");
  };

  const handleStartBlank = (templateId: CVTemplateId = "cobalt") => {
    const newDoc = createBlankCV(templateId);
    setDocs((prev) => [newDoc, ...prev]);
    openEditorFor(newDoc.id);
  };

  const handleOpenAI = (templateId: CVTemplateId = "cobalt") => {
    setAiInitialTemplate(templateId);
    setAiModalOpen(true);
  };

  const handleAIGenerated = (doc: CVDocument) => {
    setDocs((prev) => [doc, ...prev]);
    setAiModalOpen(false);
    openEditorFor(doc.id);
  };

  const handleUpdateActiveDoc = (next: CVDocument) => {
    if (activeDoc) {
      setHistoryPast((prev) => [...prev.slice(-24), activeDoc]);
      setHistoryFuture([]);
    }
    setDocs((prev) => prev.map((d) => (d.id === next.id ? next : d)));
  };

  const handleUndo = () => {
    if (historyPast.length === 0 || !activeDoc) return;
    const previous = historyPast[historyPast.length - 1];
    setHistoryPast((prev) => prev.slice(0, -1));
    setHistoryFuture((prev) => [activeDoc, ...prev.slice(0, 24)]);
    setDocs((prev) => prev.map((d) => (d.id === previous.id ? previous : d)));
  };

  const handleRedo = () => {
    if (historyFuture.length === 0 || !activeDoc) return;
    const next = historyFuture[0];
    setHistoryFuture((prev) => prev.slice(1));
    setHistoryPast((prev) => [...prev.slice(-24), activeDoc]);
    setDocs((prev) => prev.map((d) => (d.id === next.id ? next : d)));
  };

  const handleDuplicate = (id: string) => {
    const source = docs.find((d) => d.id === id);
    if (!source) return;
    const copy = duplicateCV(source);
    setDocs((prev) => [copy, ...prev]);
  };

  const handleDelete = (id: string) => {
    setDocs((prev) => prev.filter((d) => d.id !== id));
    if (activeDocId === id) {
      setActiveDocId(null);
    }
  };

  const handleSelectTemplate = (templateId: CVTemplateId, accentHex?: string) => {
    const meta = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[2];
    if (activeDoc) {
      const updated: CVDocument = {
        ...activeDoc,
        updatedAt: new Date().toISOString(),
        design: {
          ...activeDoc.design,
          templateId,
          accentHex: accentHex || meta.defaultAccent,
          fontPreset: meta.defaultFont,
        },
      };
      setDocs((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      openEditorFor(updated.id);
    } else {
      const created = createBlankCV(templateId);
      created.design.accentHex = accentHex || meta.defaultAccent;
      setDocs((prev) => [created, ...prev]);
      openEditorFor(created.id);
    }
  };

  const handleImportDocs = (imported: CVDocument[]) => {
    setDocs((prev) => {
      const existingIds = new Set(prev.map((d) => d.id));
      const normalized = imported.map((item) =>
        existingIds.has(item.id)
          ? { ...item, id: `${item.id}-${Date.now()}` }
          : item
      );
      return [...normalized, ...prev];
    });
  };

  const handleTriggerPDF = (doc: CVDocument) => {
    setPrintDoc(doc);
    setPrintGuideOpen(true);
  };

  const executePrint = () => {
    setPrintGuideOpen(false);
    // Give React one tick to ensure the isolated print container reflects the latest document
    const originalTitle = document.title;
    if (printDoc?.title) {
      document.title = printDoc.title.replace(/[^\w\s-]/g, "").trim() || "Resume";
    }
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.title = originalTitle;
      }, 400);
    }, 80);
  };

  return (
    <>
      {/* Main interactive app shell — hidden automatically during print */}
      <div id="app-shell-root">
        {view === "landing" && (
          <LandingPage
            savedCount={docs.length}
            onStartBlank={handleStartBlank}
            onOpenAI={handleOpenAI}
            onOpenDashboard={() => setView("dashboard")}
            onOpenTemplates={() => setView("templates")}
          />
        )}

        {view === "dashboard" && (
          <DashboardView
            docs={docs}
            onGoHome={() => setView("landing")}
            onOpenTemplates={() => setView("templates")}
            onOpenAI={() => handleOpenAI()}
            onCreateBlank={() => handleStartBlank("cobalt")}
            onEditDoc={openEditorFor}
            onDuplicateDoc={handleDuplicate}
            onDeleteDoc={handleDelete}
            onExportPDF={handleTriggerPDF}
            onImportDocs={handleImportDocs}
          />
        )}

        {view === "templates" && (
          <TemplatesView
            activeCV={activeDoc}
            onBack={() => setView(docs.length > 0 ? "dashboard" : "landing")}
            onSelectTemplate={handleSelectTemplate}
            onOpenAI={handleOpenAI}
          />
        )}

        {view === "editor" && activeDoc && (
          <EditorView
            cv={activeDoc}
            canUndo={historyPast.length > 0}
            canRedo={historyFuture.length > 0}
            onChange={handleUpdateActiveDoc}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onBack={() => setView("dashboard")}
            onExportPDF={() => handleTriggerPDF(activeDoc)}
            onOpenAI={() => handleOpenAI(activeDoc.design.templateId)}
          />
        )}

        {aiModalOpen && (
          <AIGeneratorModal
            initialTemplateId={aiInitialTemplate}
            onClose={() => setAiModalOpen(false)}
            onGenerated={handleAIGenerated}
          />
        )}

        {printGuideOpen && printDoc && (
          <PrintGuideModal
            cvTitle={printDoc.title}
            onClose={() => setPrintGuideOpen(false)}
            onConfirmPrint={executePrint}
          />
        )}
      </div>

      {/* Isolated vector A4 print target — ONLY visible during window.print() */}
      <div id="cv-print-root" aria-hidden="true">
        {(printDoc || activeDoc) && (
          <CVDocumentRenderer cv={(printDoc || activeDoc)!} />
        )}
      </div>
    </>
  );
}
