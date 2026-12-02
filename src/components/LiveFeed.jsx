import { Activity, Flame, MapPin, Target, Swords, CircleDot } from 'lucide-react';
import { BALL_BY_BALL, MATCH_META, MATCHUP_RECORDS } from '../data/matchData';

function OutcomePill({ badge, size = 'md' }) {
  const styles = {
    '6': 'bg-emerald-500 text-slate-950 font-extrabold ring-emerald-300 shadow-sm shadow-emerald-500/30',
    '4': 'bg-sky-500/20 text-sky-300 font-bold ring-sky-400/50',
    W: 'bg-red-500 text-white font-extrabold ring-red-300 shadow-sm shadow-red-500/30',
    '0': 'bg-slate-800/90 text-slate-400 font-semibold ring-slate-700',
    '1': 'bg-slate-800/70 text-slate-200 font-semibold ring-slate-700',
    '2': 'bg-amber-500/20 text-amber-300 font-bold ring-amber-400/40',
  };

  const dims = size === 'sm' ? 'h-6 w-6 text-[11px]' : 'h-7 w-7 text-xs';

  return (
    <span
      className={`inline-flex ${dims} shrink-0 items-center justify-center rounded-lg font-mono ring-1 ${
        styles[badge] || styles['1']
      }`}
    >
      {badge}
    </span>
  );
}

export default function LiveFeed({
  battersState,
  bowlerQuotas,
  activeBowlerId,
  feedEvents,
  currentOverNum,
  ballIndex,
}) {
  const calcSR = (r, b) => (b > 0 ? ((r / b) * 100).toFixed(1) : '0.0');

  // Compute the 6 slots of the current/last active over for visual over tracking
  const displayOverNum =
    ballIndex > 0 && ballIndex % 6 === 0 ? 16 + ballIndex / 6 : currentOverNum;
  const overStartIdx = (displayOverNum - 17) * 6;
  const overBalls = BALL_BY_BALL.slice(overStartIdx, overStartIdx + 6);
  const playedInOver = overBalls.filter((b) => b.id < ballIndex);

  return (
    <section className="flex flex-col gap-4">
      {/* Venue & Current Over 6-Ball Tracker */}
      <div className="stadium-card rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <MapPin className="h-4 w-4 text-emerald-400" />
            {MATCH_META.venue}
          </div>
          <span className="rounded-md bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300 ring-1 ring-sky-500/25">
            {MATCH_META.boundaries}
          </span>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
          <span className="font-semibold text-slate-200">Pitch &amp; Dew: </span>
          {MATCH_META.pitchAndDew}
        </p>

        {/* Live 6-Ball Over Strip */}
        <div className="stadium-inset mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
            <CircleDot className="h-3.5 w-3.5 text-amber-400" />
            Over {displayOverNum} Tracker
          </div>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: 6 }).map((_, idx) => {
              const b = playedInOver[idx];
              return b ? (
                <OutcomePill key={b.id} badge={b.outcomeBadge} size="sm" />
              ) : (
                <span
                  key={`empty-${idx}`}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-dashed border-slate-700 text-[10px] text-slate-600"
                >
                  •
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Crease & Remaining Bowling Quotas */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Batters at Crease (AUS Solar Gold accent) */}
        <div className="stadium-card rounded-2xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              AUS At The Crease
            </h2>
            <span className="font-mono text-[11px] text-slate-500">OVER {currentOverNum}/20</span>
          </div>
          <div className="space-y-2.5">
            {[
              { ...battersState.striker, onStrike: true },
              { ...battersState.nonStriker, onStrike: false },
            ].map((b) => (
              <div
                key={b.name}
                className={`flex items-center justify-between rounded-xl px-3 py-2.5 ${
                  b.onStrike
                    ? 'bg-amber-500/10 ring-1 ring-amber-400/35'
                    : 'stadium-inset'
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                    {b.name}
                    {b.onStrike && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400"
                        title="On Strike"
                      />
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {b.fours}x4 • {b.sixes}x6
                  </div>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-sm font-extrabold text-white">
                    {b.runs}
                    <span className="text-xs font-normal text-slate-400">({b.balls})</span>
                  </div>
                  <div className="text-[11px] text-amber-300">SR {calcSR(b.runs, b.balls)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bowler Resources (IND Emerald/Sky accent) */}
        <div className="stadium-card rounded-2xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Target className="h-3.5 w-3.5 text-emerald-400" />
              IND Bowling Resources
            </h2>
            <span className="text-[11px] text-slate-500">Max 4 ov</span>
          </div>
          <div className="space-y-2">
            {Object.values(bowlerQuotas).map((bw) => {
              const oversLeft = Math.max(0, bw.maxOvers - Math.floor(bw.oversDone));
              const isBowlingNow = bw.id === activeBowlerId;
              return (
                <div
                  key={bw.id}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${
                    isBowlingNow
                      ? 'bg-emerald-500/12 ring-1 ring-emerald-400/40'
                      : 'stadium-inset'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-slate-100">
                      {bw.shortName}
                      {isBowlingNow && (
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-300 ring-1 ring-emerald-500/30">
                          Bowling
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Death Econ {bw.deathEconomy}
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="font-bold text-slate-200">
                      {bw.oversDisplay || `${bw.oversDone}.0`}-{bw.runsConceded}-{bw.wickets}
                    </div>
                    <div
                      className={`text-[10px] font-semibold ${
                        oversLeft === 0 ? 'text-slate-500' : 'text-sky-300'
                      }`}
                    >
                      {oversLeft === 0 ? 'Spell Done' : `${oversLeft} ov left`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Head-to-Head Matchup Cheat Sheet */}
      <div className="stadium-card rounded-2xl p-4">
        <h2 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
          <Swords className="h-3.5 w-3.5 text-sky-400" />
          Key Death Matchups (Historical T20)
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {MATCHUP_RECORDS.map((m) => (
            <div key={m.id} className="stadium-inset rounded-xl p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-100">
                  {m.batter} vs {m.bowler}
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                    m.edge.includes('BOWLER')
                      ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                      : m.edge.includes('BATTER')
                        ? 'bg-red-500/15 text-red-300 ring-1 ring-red-500/30'
                        : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30'
                  }`}
                >
                  {m.edge}
                </span>
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-300">{m.summary}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Ball-by-Ball Feed */}
      <div className="stadium-card rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
            Ball-by-Ball Telemetry
          </h2>
          <span className="font-mono text-[11px] text-slate-500">{feedEvents.length} / 24 balls</span>
        </div>

        {feedEvents.length === 0 ? (
          <div className="stadium-inset rounded-xl border border-dashed border-slate-700/80 p-5 text-center text-xs text-slate-400">
            Match paused at <span className="font-mono font-bold text-amber-300">16.0 overs</span>.
            Lock in your <span className="font-semibold text-emerald-300">17th Over Call</span> on
            the right, then hit <span className="font-semibold text-white">Play Live</span> or{' '}
            <span className="font-semibold text-amber-300">Jump to 19.1</span>.
          </div>
        ) : (
          <div className="max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
            {[...feedEvents].reverse().map((ev) => (
              <div key={ev.id} className="stadium-inset flex gap-3 rounded-xl p-3">
                <div className="flex flex-col items-center gap-1 pt-0.5">
                  <OutcomePill badge={ev.outcomeBadge} />
                  <span className="font-mono text-[10px] text-slate-500">{ev.ballLabel}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-slate-400">
                    {ev.bowlerName} to {ev.batterName}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-100">{ev.commentary}</p>
                  <p className="mt-1 text-[11px] text-sky-300/90">
                    <span className="font-semibold">Subtext:</span> {ev.tacticalNote}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
