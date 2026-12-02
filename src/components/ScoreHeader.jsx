import { useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  Zap,
  RotateCcw,
  ShieldCheck,
  Cpu,
  KeyRound,
  X,
} from 'lucide-react';
import { MATCH_META } from '../data/matchData';

export default function ScoreHeader({
  scoreRuns,
  scoreWickets,
  oversDisplay,
  runsNeeded,
  ballsRemaining,
  requiredRunRate,
  isPlaying,
  isMatchComplete,
  onTogglePlay,
  onStepBall,
  onJumpClutch,
  onReset,
  captainIQ,
  hasGeminiKey,
  runtimeApiKey,
  onSaveRuntimeKey,
}) {
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [keyDraft, setKeyDraft] = useState(runtimeApiKey || '');
  const chasePct = Math.min(100, Math.round((scoreRuns / MATCH_META.target) * 100));
  const rrrNum = Number(requiredRunRate);
  const rrrColor =
    rrrNum >= 13.5 ? 'text-red-400' : rrrNum >= 10.5 ? 'text-amber-400' : 'text-emerald-400';

  return (
    <header className="sticky top-0 z-30 border-b border-[#1E293B] bg-[#070B12]/90 backdrop-blur-xl">
      {/* Top Broadcast Accent Strip */}
      <div className="h-0.5 w-full bg-gradient-to-r from-emerald-500 via-sky-400 to-amber-500" />

      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Brand + Live Score Strip */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-sky-500/10 ring-1 ring-emerald-400/40">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-[var(--font-display)] text-base font-bold tracking-tight text-white">
                    DugoutCall
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1 ${
                      isMatchComplete
                        ? 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/35'
                        : 'bg-red-500/15 text-red-400 ring-red-500/35'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isMatchComplete ? 'bg-emerald-400' : 'animate-pulse bg-red-400'
                      }`}
                    />
                    {isMatchComplete ? 'FINAL' : 'LIVE DEATH OVERS'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  <span className="font-semibold text-emerald-400">IND 195/6</span> vs{' '}
                  <span className="font-semibold text-amber-400">AUS</span> • Armchair Captain Co-Pilot
                </p>
              </div>
            </div>

            <div className="hidden h-9 w-px bg-slate-800 sm:block" />

            {/* Live Scoreboard Box + Chase Progress */}
            <div className="stadium-inset flex flex-col gap-1.5 rounded-xl px-3.5 py-2">
              <div className="flex items-center gap-4">
                <div className="flex items-baseline gap-2">
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-amber-300 ring-1 ring-amber-500/30">
                    AUS
                  </span>
                  <span className="font-mono text-xl font-extrabold tabular-nums text-white">
                    {scoreRuns}/{scoreWickets}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-400">
                    ({oversDisplay}/20)
                  </span>
                </div>

                <div className="h-5 w-px bg-slate-800" />

                <div className="text-xs">
                  {isMatchComplete ? (
                    <span className="font-bold text-emerald-400">
                      IND WON BY {196 - scoreRuns - 1} RUNS
                    </span>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3">
                      <span className="font-semibold text-slate-100">
                        Need <span className="font-mono tabular-nums text-amber-300">{runsNeeded}</span>{' '}
                        off{' '}
                        <span className="font-mono tabular-nums text-amber-300">
                          {ballsRemaining}
                        </span>
                      </span>
                      <span className={`font-mono text-[11px] font-bold tabular-nums ${rrrColor}`}>
                        RRR {requiredRunRate}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Chase Tension Bar */}
              <div className="flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800/90">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 transition-all duration-500"
                    style={{ width: `${chasePct}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] tabular-nums text-slate-500">
                  Target {MATCH_META.target}
                </span>
              </div>
            </div>
          </div>

          {/* Controls + Captain IQ + AI Badge */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Captain IQ Meter */}
            <div className="stadium-inset flex items-center gap-2 rounded-lg px-3 py-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Captain IQ
              </span>
              <span
                className={`font-mono text-sm font-extrabold tabular-nums ${
                  captainIQ >= 120
                    ? 'text-emerald-400'
                    : captainIQ < 95
                      ? 'text-orange-400'
                      : 'text-sky-400'
                }`}
              >
                {captainIQ}
              </span>
            </div>

            {/* AI Engine Status + Optional BYOK Gemini Key */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setKeyDraft(runtimeApiKey || '');
                  setShowKeyBox((v) => !v);
                }}
                title="Click to connect your own Gemini API key (optional)"
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ring-1 transition ${
                  hasGeminiKey
                    ? 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/30 hover:bg-emerald-500/20'
                    : 'bg-sky-500/10 text-sky-300 ring-sky-500/30 hover:bg-sky-500/20'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                {hasGeminiKey ? 'Gemini 2.5 Live' : 'Tactical Engine'}
              </button>

              {showKeyBox && (
                <div className="stadium-card absolute right-0 top-10 z-40 w-72 rounded-xl p-3 shadow-2xl">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold text-white">
                      <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
                      Optional Gemini API Key
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowKeyBox(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
                    Stored in this tab only. Leave blank to use the built-in Tactical Fallback
                    Engine.
                  </p>
                  <input
                    type="password"
                    value={keyDraft}
                    onChange={(e) => setKeyDraft(e.target.value)}
                    placeholder="AIza..."
                    className="stadium-inset mt-2 w-full rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <div className="mt-2 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onSaveRuntimeKey(keyDraft.trim());
                        setShowKeyBox(false);
                      }}
                      className="flex-1 rounded-lg bg-emerald-500 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      Apply Key
                    </button>
                    {runtimeApiKey && (
                      <button
                        type="button"
                        onClick={() => {
                          setKeyDraft('');
                          onSaveRuntimeKey('');
                          setShowKeyBox(false);
                        }}
                        className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:bg-slate-700"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Play / Pause */}
            <button
              type="button"
              onClick={onTogglePlay}
              disabled={isMatchComplete}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? 'Pause' : 'Play Live'}
            </button>

            {/* Next Ball */}
            <button
              type="button"
              onClick={onStepBall}
              disabled={isMatchComplete}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0F1623] px-2.5 py-1.5 text-xs font-semibold text-slate-200 ring-1 ring-slate-700 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SkipForward className="h-3.5 w-3.5 text-sky-400" />
              +1 Ball
            </button>

            {/* Jump to Clutch Over */}
            <button
              type="button"
              onClick={onJumpClutch}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300 ring-1 ring-amber-500/40 transition hover:bg-amber-500/25"
            >
              <Zap className="h-3.5 w-3.5" />
              Jump to 19.1
            </button>

            {/* Reset */}
            <button
              type="button"
              onClick={onReset}
              title="Restart from 16.1"
              className="inline-flex items-center justify-center rounded-lg bg-[#0F1623] p-1.5 text-slate-400 ring-1 ring-slate-800 transition hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
