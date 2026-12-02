import { useState } from 'react';
import {
  Compass,
  Send,
  Sparkles,
  CheckCircle2,
  Trophy,
  FastForward,
  Award,
  GitCompare,
} from 'lucide-react';
import {
  OVER_SUMMARIES,
  PRESET_CHALLENGES,
  TACTICAL_CROSSROADS,
} from '../data/matchData';
import VerdictCard from './VerdictCard';

export default function TacticalDeck({
  activeOverNum,
  ballIndex,
  selectedCallsByOver,
  verdicts,
  isEvaluating,
  isMatchComplete,
  onSelectCrossroadOption,
  onSubmitCustomChallenge,
  onSimulateActiveOver,
  onShareReceipt,
  captainIQ,
}) {
  const [customInput, setCustomInput] = useState('');
  const crossroad = TACTICAL_CROSSROADS[activeOverNum];
  const selectedCallId = selectedCallsByOver[activeOverNum];

  // Completed overs based on ballIndex (6 -> Over 17 done, 12 -> 18 done, 18 -> 19 done, 24 -> 20 done)
  const completedOvers = [17, 18, 19, 20].filter(
    (overNum) => ballIndex >= (overNum - 16) * 6
  );

  const matchedSkipperCount = completedOvers.filter(
    (overNum) => selectedCallsByOver[overNum] === OVER_SUMMARIES[overNum].realCallId
  ).length;

  const calledOversCount = completedOvers.filter(
    (overNum) => Boolean(selectedCallsByOver[overNum])
  ).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed || isEvaluating) return;
    onSubmitCustomChallenge(trimmed);
    setCustomInput('');
  };

  const handleMintFinalScorecard = () => {
    const rank =
      captainIQ >= 145
        ? 'MASTERMIND SKIPPER'
        : captainIQ >= 120
          ? 'SHARP IPL TACTICIAN'
          : 'ARMCHAIR CAPTAIN';

    onShareReceipt({
      id: 'final-scorecard',
      overNum: 'FINAL',
      matchSnapshot: 'FINAL: IND 195/6 beat AUS 192/6 by 3 runs',
      userCall: `${rank} (${calledOversCount}/4 overs called, ${matchedSkipperCount} matched skipper)`,
      callRating: captainIQ >= 120 ? 'MASTERSTROKE 🎯' : 'BOLD GAMBLE ⚡',
      captainIQDelta: captainIQ - 100,
      headline: `FINAL CAPTAIN IQ: ${captainIQ} • ${rank}`,
      tacticalBreakdown:
        'Death-overs breakdown: Kuldeep’s 16.6 wrong’un broke Maxwell (49), Bumrah strangled Stoinis in the 18th (7 runs), and 145 kph stump yorkers defended 12 off 6 under heavy dew.',
      upside: `Matched the winning skipper on ${matchedSkipperCount} tactical inflection points.`,
      danger: 'Bengaluru 64m straight hits + wet ball gave zero margin for missed lengths.',
      projectedRunsThisOver: 'IND WON BY 3 RUNS',
      whatsAppBrag: `Finished IND vs AUS with ${captainIQ} Captain IQ on DugoutCall (${rank}).`,
    });
  };

  return (
    <section className="flex flex-col gap-4">
      {/* 1-Tap Tactical Crossroad Card */}
      <div className="stadium-card rounded-2xl border-emerald-500/30 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/35">
              <Compass className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                {isMatchComplete
                  ? 'Match Complete • Post-Match Debrief'
                  : `Live Tactical Crossroad • Over ${activeOverNum}`}
              </h2>
              {crossroad && !isMatchComplete && (
                <p className="font-mono text-[11px] font-semibold text-amber-300">
                  {crossroad.triggerLabel}
                </p>
              )}
            </div>
          </div>

          {!isMatchComplete && (
            <button
              type="button"
              onClick={onSimulateActiveOver}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/90 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 ring-1 ring-slate-700 transition hover:bg-slate-700"
            >
              <FastForward className="h-3.5 w-3.5 text-amber-400" />
              Play Out Over {activeOverNum}
            </button>
          )}
        </div>

        {isMatchComplete ? (
          <div className="mt-4 rounded-xl bg-gradient-to-br from-emerald-500/15 via-emerald-500/8 to-sky-500/10 p-4 ring-1 ring-emerald-500/35">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                <Trophy className="h-5 w-5" />
                India Defend 195 by 3 Runs!
              </div>
              <span className="rounded-lg bg-[#090E17] px-2.5 py-1 font-mono text-xs font-extrabold text-white ring-1 ring-emerald-500/30">
                FINAL IQ: {captainIQ}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">
              {captainIQ >= 130
                ? 'Elite death-overs instincts—you read the Kuldeep–Maxwell matchup and wet-ball yorker plan like a seasoned skipper.'
                : 'Wild Chinnaswamy finish! Review how your calls stacked up against the real skipper below or mint your final scorecard.'}
            </p>
            <button
              type="button"
              onClick={handleMintFinalScorecard}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <Award className="h-4 w-4" />
              Mint Final Captaincy Receipt
            </button>
          </div>
        ) : crossroad ? (
          <>
            <h3 className="mt-3 font-[var(--font-display)] text-base font-bold text-white">
              {crossroad.dilemmaTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {crossroad.contextPrompt}
            </p>

            {/* 1-Tap Choice Buttons */}
            <div className="mt-3 grid gap-2.5">
              {crossroad.options.map((opt) => {
                const isSelected = selectedCallId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isEvaluating}
                    onClick={() => onSelectCrossroadOption(crossroad, opt)}
                    className={`group flex w-full items-start justify-between gap-3 rounded-xl p-3 text-left transition ring-1 ${
                      isSelected
                        ? 'bg-emerald-500/15 ring-emerald-400'
                        : 'stadium-inset hover:bg-slate-900/90 hover:ring-sky-500/50'
                    } disabled:opacity-60`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white">{opt.label}</span>
                        <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300 ring-1 ring-sky-500/25">
                          {opt.tag}
                        </span>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Your Call
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">{opt.sub}</p>
                    </div>
                    <span className="mt-0.5 shrink-0 text-[11px] font-bold text-emerald-400 opacity-85 group-hover:opacity-100">
                      {isSelected ? 'Locked' : 'Call It →'}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedCallId && (
              <div className="mt-3 rounded-xl bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200 ring-1 ring-amber-500/30">
                <span className="font-bold text-amber-300">Real Skipper’s Move: </span>
                {crossroad.realCaptainSummary}
              </div>
            )}
          </>
        ) : null}
      </div>

      {/* Over-by-Over Reality Check: Your Call vs. Skipper */}
      {completedOvers.length > 0 && (
        <div className="stadium-card rounded-2xl p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
              <GitCompare className="h-3.5 w-3.5 text-sky-400" />
              Reality Check: Your Call vs. Skipper
            </h2>
            <span className="font-mono text-[11px] text-slate-400">
              {completedOvers.length} over{completedOvers.length > 1 ? 's' : ''} finished
            </span>
          </div>
          <div className="space-y-2">
            {[...completedOvers].reverse().map((overNum) => {
              const summary = OVER_SUMMARIES[overNum];
              const userChoiceId = selectedCallsByOver[overNum];
              const userChoiceObj = TACTICAL_CROSSROADS[overNum]?.options.find(
                (o) => o.id === userChoiceId
              );
              const matched = userChoiceId === summary.realCallId;

              return (
                <div key={overNum} className="stadium-inset rounded-xl p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
                        OV {overNum}
                      </span>
                      <span className="font-semibold text-slate-200">
                        {summary.bowler}: {summary.runs}/{summary.wickets}
                      </span>
                      <span className="font-mono text-[11px] text-amber-300">
                        → {summary.scoreAfter}
                      </span>
                    </div>

                    {userChoiceObj ? (
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          matched
                            ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/35'
                            : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/35'
                        }`}
                      >
                        {matched ? 'Matched Skipper' : `You: ${userChoiceObj.label}`}
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium text-slate-500">
                        Skipped Decision
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                    {summary.realityVerdict}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Challenge the Captain (Custom Input + 15-sec Presets) */}
      <div className="stadium-card rounded-2xl p-4">
        <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
          Second-Guess Anything (1-Tap Presets or Custom)
        </h2>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {PRESET_CHALLENGES.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={isEvaluating}
              onClick={() => onSubmitCustomChallenge(preset.label)}
              className="stadium-inset rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-300 transition hover:text-emerald-300 hover:ring-1 hover:ring-emerald-500/40 disabled:opacity-50"
            >
              “{preset.label}”
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Ask e.g. 'Why keep fine leg up?' or 'Bowl Hardik in 19th?'"
            className="stadium-inset min-w-0 flex-1 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={!customInput.trim() || isEvaluating}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
            {isEvaluating ? 'Analyzing...' : 'Ask AI'}
          </button>
        </form>
      </div>

      {/* AI Tactical Verdict Feed */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Dugout AI Verdicts &amp; Receipts
          </h2>
          <span className="font-mono text-[11px] text-slate-500">{verdicts.length} generated</span>
        </div>

        {isEvaluating && (
          <div className="stadium-card animate-pulse rounded-2xl border-emerald-500/35 p-4 text-xs text-emerald-300">
            Consulting pitch telemetry, dew factor, and T20 death matchups...
          </div>
        )}

        {verdicts.length === 0 && !isEvaluating ? (
          <div className="stadium-card rounded-2xl border-dashed p-6 text-center text-xs text-slate-400">
            Tap any <span className="font-semibold text-emerald-300">Tactical Call</span> or{' '}
            <span className="font-semibold text-amber-300">Preset Question</span> above to see the
            AI Co-Pilot break down the move and mint a shareable receipt.
          </div>
        ) : (
          verdicts.map((item) => (
            <VerdictCard key={item.id} verdictItem={item} onShareReceipt={onShareReceipt} />
          ))
        )}
      </div>
    </section>
  );
}
