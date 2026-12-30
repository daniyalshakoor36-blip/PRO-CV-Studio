import { Printer, X, Check } from "lucide-react";

interface PrintGuideModalProps {
  cvTitle: string;
  onClose: () => void;
  onConfirmPrint: () => void;
}

export function PrintGuideModal({
  cvTitle,
  onClose,
  onConfirmPrint,
}: PrintGuideModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-slate-900">
            Export Crisp A4 PDF
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed">
            Ready to save <span className="font-semibold text-slate-900">{cvTitle}</span>{" "}
            as a sharp, selectable vector PDF with zero clipped text. In the
            browser print dialog, confirm these three settings:
          </p>

          <ul className="space-y-2.5 text-sm text-slate-700">
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-[#1D4ED8] shrink-0" />
              <span>
                Destination: <strong className="text-slate-900">Save as PDF</strong>
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-[#1D4ED8] shrink-0" />
              <span>
                Paper size: <strong className="text-slate-900">A4</strong> ·
                Margins: <strong className="text-slate-900">None</strong>
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-[#1D4ED8] shrink-0" />
              <span>
                Options: enable{" "}
                <strong className="text-slate-900">Background graphics</strong>
              </span>
            </li>
          </ul>

          <p className="text-xs text-slate-500 pt-1">
            Tip: Uncheck “Headers and footers” to remove page URLs and dates.
          </p>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirmPrint}
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Open PDF Export</span>
          </button>
        </div>
      </div>
    </div>
  );
}
