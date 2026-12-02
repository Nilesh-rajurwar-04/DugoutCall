import { useEffect, useMemo, useState } from 'react';
import {
  BALL_BY_BALL,
  INITIAL_BOWLERS,
  MATCHUP_RECORDS,
  MATCH_META,
} from './data/matchData';
import { evaluateTacticalCall } from './services/geminiUmpire';
import ScoreHeader from './components/ScoreHeader';
import LiveFeed from './components/LiveFeed';
import TacticalDeck from './components/TacticalDeck';
import ReceiptModal from './components/ReceiptModal';

const INITIAL_BATTERS = {
  striker: { name: 'G. Maxwell', runs: 42, balls: 21, fours: 3, sixes: 3 },
  nonStriker: { name: 'J. Inglis', runs: 19, balls: 12, fours: 2, sixes: 0 },
};

function formatOversDisplay(ballIndex) {
  if (ballIndex === 0) return '16.0';
  if (ballIndex % 6 === 0) return `${16 + ballIndex / 6}.0`;
  return BALL_BY_BALL[ballIndex - 1].ballLabel;
}

export default function App() {
  const [ballIndex, setBallIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [iqByOver, setIqByOver] = useState({});
  const [customIqTotal, setCustomIqTotal] = useState(0);
  const [selectedCallsByOver, setSelectedCallsByOver] = useState({});
  const [verdicts, setVerdicts] = useState([]);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [runtimeApiKey, setRuntimeApiKey] = useState('');

  const captainIQ = useMemo(() => {
    const overSum = Object.values(iqByOver).reduce((acc, v) => acc + v, 0);
    return 100 + overSum + customIqTotal;
  }, [iqByOver, customIqTotal]);

  const hasGeminiKey = Boolean(
    (runtimeApiKey || import.meta.env?.VITE_GEMINI_API_KEY || '').trim()
  );
  const isMatchComplete = ballIndex >= BALL_BY_BALL.length;

  useEffect(() => {
    if (!isPlaying || isMatchComplete) return undefined;
    const timer = setInterval(() => {
      setBallIndex((prev) => {
        if (prev + 1 >= BALL_BY_BALL.length) {
          setIsPlaying(false);
          return BALL_BY_BALL.length;
        }
        return prev + 1;
      });
    }, 3500);

    return () => clearInterval(timer);
  }, [isPlaying, isMatchComplete]);

  const feedEvents = useMemo(() => BALL_BY_BALL.slice(0, ballIndex), [ballIndex]);
  const lastBall = ballIndex > 0 ? BALL_BY_BALL[ballIndex - 1] : null;

  const scoreRuns = lastBall ? lastBall.scoreRuns : MATCH_META.initialState.runs;
  const scoreWickets = lastBall ? lastBall.scoreWickets : MATCH_META.initialState.wickets;
  const ballsRemaining = lastBall
    ? lastBall.ballsRemaining
    : 24;
  const oversDisplay = formatOversDisplay(ballIndex);
  const runsNeeded = Math.max(0, MATCH_META.target - scoreRuns);
  const requiredRunRate =
    ballsRemaining > 0 ? ((runsNeeded / ballsRemaining) * 6).toFixed(2) : '0.00';

  const battersState = lastBall ? lastBall.battersState : INITIAL_BATTERS;

  const activeOverNum = useMemo(() => {
    if (ballIndex < 6) return 17;
    if (ballIndex < 12) return 18;
    if (ballIndex < 18) return 19;
    return 20;
  }, [ballIndex]);

  const activeBowlerId = useMemo(() => {
    if (activeOverNum === 17) return 'kuldeep';
    if (activeOverNum === 18) return 'bumrah';
    if (activeOverNum === 19) return 'arshdeep';
    return 'bumrah';
  }, [activeOverNum]);

  const bowlerQuotas = useMemo(() => {
    const clone = {};
    Object.keys(INITIAL_BOWLERS).forEach((key) => {
      clone[key] = {
        ...INITIAL_BOWLERS[key],
        ballsThisPhase: 0,
        oversDisplay: `${INITIAL_BOWLERS[key].oversDone}.0`,
      };
    });

    feedEvents.forEach((ev) => {
      const b = clone[ev.bowlerId];
      if (!b) return;
      b.ballsThisPhase += 1;
      b.runsConceded += ev.runs;
      if (ev.isWicket) b.wickets += 1;
      const completed = b.oversDone + Math.floor(b.ballsThisPhase / 6);
      const rem = b.ballsThisPhase % 6;
      b.oversDisplay = `${completed}.${rem}`;
    });

    // Update oversDone to reflect completed overs for remaining quota display
    Object.values(clone).forEach((b) => {
      b.oversDone = b.oversDone + Math.floor(b.ballsThisPhase / 6);
    });

    return clone;
  }, [feedEvents]);

  const buildMatchContext = () => ({
    score: `${scoreRuns}/${scoreWickets}`,
    overLabel: `${oversDisplay} overs`,
    equation: isMatchComplete
      ? `IND won by ${196 - scoreRuns - 1} runs`
      : `Need ${runsNeeded} off ${ballsRemaining} (RRR ${requiredRunRate})`,
    conditions: `${MATCH_META.venue} (${MATCH_META.boundaries}) • ${MATCH_META.pitchAndDew}`,
    batters: `${battersState.striker.name} ${battersState.striker.runs}*(${battersState.striker.balls}), ${battersState.nonStriker.name} ${battersState.nonStriker.runs}*(${battersState.nonStriker.balls})`,
    bowlers: Object.values(bowlerQuotas)
      .map((b) => `${b.shortName} (${b.oversDisplay}-${b.runsConceded}-${b.wickets}, ${Math.max(0, b.maxOvers - b.oversDone)} ov left)`)
      .join('; '),
    matchups: MATCHUP_RECORDS.map((m) => `${m.batter} vs ${m.bowler}: ${m.summary}`).join(' | '),
  });

  const handleSelectCrossroadOption = async (crossroad, option) => {
    if (isEvaluating) return;
    if (selectedCallsByOver[crossroad.overNumber] === option.id) return;

    setSelectedCallsByOver((prev) => ({
      ...prev,
      [crossroad.overNumber]: option.id,
    }));

    setIsEvaluating(true);
    const verdict = await evaluateTacticalCall({
      optionId: option.id,
      userPrompt: `${option.label} — ${option.sub}`,
      matchContext: buildMatchContext(),
      runtimeApiKey,
    });

    setIqByOver((prev) => ({
      ...prev,
      [crossroad.overNumber]: verdict.captainIQDelta || 0,
    }));
    setVerdicts((prev) => [
      {
        id: `${Date.now()}-${option.id}`,
        overNum: crossroad.overNumber,
        matchSnapshot: `AUS ${scoreRuns}/${scoreWickets} (${oversDisplay})`,
        userCall: option.label,
        ...verdict,
      },
      ...prev,
    ]);
    setIsEvaluating(false);
  };

  const handleSubmitCustomChallenge = async (promptText) => {
    if (isEvaluating) return;
    setIsEvaluating(true);

    const verdict = await evaluateTacticalCall({
      optionId: null,
      userPrompt: promptText,
      matchContext: buildMatchContext(),
      runtimeApiKey,
    });

    setCustomIqTotal((prev) => prev + (verdict.captainIQDelta || 0));
    setVerdicts((prev) => [
      {
        id: `${Date.now()}-custom`,
        overNum: activeOverNum,
        matchSnapshot: `AUS ${scoreRuns}/${scoreWickets} (${oversDisplay})`,
        userCall: promptText,
        ...verdict,
      },
      ...prev,
    ]);
    setIsEvaluating(false);
  };

  const handleStepBall = () => {
    setIsPlaying(false);
    setBallIndex((prev) => Math.min(BALL_BY_BALL.length, prev + 1));
  };

  const handleJumpClutch = () => {
    setIsPlaying(false);
    setBallIndex(18); // Start of Over 20 (19.1, 12 needed off 6)
  };

  const handleSimulateActiveOver = () => {
    setIsPlaying(false);
    const overEndTarget = (activeOverNum - 16) * 6;
    setBallIndex(Math.min(BALL_BY_BALL.length, overEndTarget));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setBallIndex(0);
    setIqByOver({});
    setCustomIqTotal(0);
    setSelectedCallsByOver({});
    setVerdicts([]);
  };

  return (
    <div className="min-h-screen text-slate-100">
      <ScoreHeader
        scoreRuns={scoreRuns}
        scoreWickets={scoreWickets}
        oversDisplay={oversDisplay}
        runsNeeded={runsNeeded}
        ballsRemaining={ballsRemaining}
        requiredRunRate={requiredRunRate}
        isPlaying={isPlaying}
        isMatchComplete={isMatchComplete}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onStepBall={handleStepBall}
        onJumpClutch={handleJumpClutch}
        onReset={handleReset}
        captainIQ={captainIQ}
        hasGeminiKey={hasGeminiKey}
        runtimeApiKey={runtimeApiKey}
        onSaveRuntimeKey={setRuntimeApiKey}
      />

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <LiveFeed
              battersState={battersState}
              bowlerQuotas={bowlerQuotas}
              activeBowlerId={activeBowlerId}
              feedEvents={feedEvents}
              currentOverNum={activeOverNum}
              ballIndex={ballIndex}
            />
          </div>

          <div className="lg:col-span-6">
            <TacticalDeck
              activeOverNum={activeOverNum}
              ballIndex={ballIndex}
              selectedCallsByOver={selectedCallsByOver}
              verdicts={verdicts}
              isEvaluating={isEvaluating}
              isMatchComplete={isMatchComplete}
              onSelectCrossroadOption={handleSelectCrossroadOption}
              onSubmitCustomChallenge={handleSubmitCustomChallenge}
              onSimulateActiveOver={handleSimulateActiveOver}
              onShareReceipt={setActiveReceipt}
              captainIQ={captainIQ}
            />
          </div>
        </div>
      </main>

      <ReceiptModal
        receipt={activeReceipt}
        captainIQ={captainIQ}
        onClose={() => setActiveReceipt(null)}
      />
    </div>
  );
}
