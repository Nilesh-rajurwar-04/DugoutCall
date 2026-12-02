import { useState } from 'react';
import { Share2, Copy, Check, TrendingUp, AlertTriangle, Sparkles } from 'lucide-react';

const BADGE_STYLES = {
  'MASTERSTROKE 🎯': 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300',
  'BOLD GAMBLE ⚡': 'border-amber-500/45 bg-amber-500/15 text-amber-300',
  'HIGH RISK ⚠️': 'border-orange-500/45 bg-orange-500/15 text-orange-300',
  'TRAP WALKED INTO ❌': 'border-red-500/45 bg-red-500/15 text-red-300',
};

export default function VerdictCard({ verdictItem, onShareReceipt }) {
  const [copied, setCopied] = useState(false);

  const badgeStyle =
    BADGE_STYLES[verdictItem.callRating] || 'border-amber-500/40 bg-amber-500/15 text-amber-300';

  const handleCopyLine = async () => {
    try {
      await navigator.clipboard.writeText(verdictItem.whatsAppBrag || verdictItem.headline);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="stadium-card rounded-2xl bg-gradient-to-br from-[#131D2E] via-[#0F1623] to-[#0B101A] p-4">
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-xs font-extrabold ${badgeStyle}`}
          >
            {verdictItem.callRating}
          </span>
          <span
            className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold ${
              verdictItem.captainIQDelta >= 0
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'bg-red-500/15 text-red-300'
            }`}
          >
            {verdictItem.captainIQDelta >= 0 ? '+' : ''}
            {verdictItem.captainIQDelta} IQ
          </span>
        </div>

        <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          <Sparkles className="h-3 w-3 text-emerald-400" />
          {verdictItem.source === 'gemini-2.5-flash' ? 'Gemini 2.5' : 'Tactical Engine'} •{' '}
          {verdictItem.matchSnapshot}
        </span>
      </div>

      {/* User Call Echo */}
      <div className="mt-3 rounded-xl bg-[#0B0F17]/80 px-3 py-2 text-xs text-slate-300 ring-1 ring-slate-800">
        <span className="font-semibold text-slate-500">Your Call: </span>
        <span className="font-medium text-white">“{verdictItem.userCall}”</span>
      </div>

      {/* Headline & Stat Receipt */}
      <h3 className="mt-3 font-[var(--font-display)] text-base font-bold tracking-tight text-white">
        {verdictItem.headline}
      </h3>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
        {verdictItem.tacticalBreakdown}
      </p>

      {/* Upside vs Danger */}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl bg-emerald-500/8 p-2.5 ring-1 ring-emerald-500/25">
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            <TrendingUp className="h-3 w-3" />
            Upside
          </div>
          <p className="mt-1 text-[11px] leading-snug text-slate-200">
            {verdictItem.upside || verdictItem.riskReward?.upside}
          </p>
        </div>

        <div className="rounded-xl bg-red-500/8 p-2.5 ring-1 ring-red-500/25">
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-red-400">
            <AlertTriangle className="h-3 w-3" />
            Danger
          </div>
          <p className="mt-1 text-[11px] leading-snug text-slate-200">
            {verdictItem.danger || verdictItem.riskReward?.danger}
          </p>
        </div>
      </div>

      {/* Projection + Reality Check */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/90 pt-3">
        <span className="font-mono text-[11px] text-amber-300">
          Proj: {verdictItem.projectedRunsThisOver}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLine}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied!' : 'WhatsApp Line'}
          </button>

          <button
            type="button"
            onClick={() => onShareReceipt(verdictItem)}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-500/40 transition hover:bg-emerald-500/25"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share Receipt
          </button>
        </div>
      </div>
    </div>
  );
}
