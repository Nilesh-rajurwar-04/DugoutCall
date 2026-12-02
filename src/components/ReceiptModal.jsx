import { useEffect, useState } from 'react';
import { X, Download, Copy, Check } from 'lucide-react';
import { generateReceiptPngDataUrl } from '../utils/receiptCanvas';

export default function ReceiptModal({ receipt, captainIQ, onClose }) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [copiedText, setCopiedText] = useState(false);

  useEffect(() => {
    if (!receipt) return;
    const url = generateReceiptPngDataUrl({
      ...receipt,
      captainIQ,
    });
    setPreviewUrl(url);
  }, [receipt, captainIQ]);

  if (!receipt) return null;

  const shareText = `🏏 DugoutCall Tactical Receipt (${receipt.matchSnapshot})\nCall: "${receipt.userCall}"\nVerdict: ${receipt.callRating} (${receipt.captainIQDelta >= 0 ? '+' : ''}${receipt.captainIQDelta} IQ)\n${receipt.headline} — ${receipt.whatsAppBrag}`;

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    } catch {
      setCopiedText(false);
    }
  };

  const handleDownloadPng = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = `dugoutcall-receipt-over-${receipt.overNum || 'live'}.png`;
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="stadium-card w-full max-w-lg rounded-2xl p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="font-[var(--font-display)] text-sm font-bold text-white">
              Shareable Tactical Receipt
            </h3>
            <p className="text-[11px] text-slate-400">
              Ready for WhatsApp, X, or your watch-party group
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Rendered PNG Graphic Card Preview */}
        <div className="stadium-inset mt-4 overflow-hidden rounded-xl">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="DugoutCall Tactical Receipt Card"
              className="mx-auto max-h-[430px] w-auto object-contain"
            />
          ) : (
            <div className="p-8 text-center text-xs text-slate-400">Rendering receipt...</div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            <Download className="h-4 w-4" />
            Download PNG Card
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-bold text-white ring-1 ring-slate-700 transition hover:bg-slate-700"
          >
            {copiedText ? (
              <Check className="h-4 w-4 text-emerald-400" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copiedText ? 'Copied WhatsApp Text!' : 'Copy WhatsApp Text'}
          </button>
        </div>
      </div>
    </div>
  );
}
