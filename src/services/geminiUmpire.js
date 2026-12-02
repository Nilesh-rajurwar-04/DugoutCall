import { GoogleGenAI, Type } from '@google/genai';

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    callRating: {
      type: Type.STRING,
      description:
        'Must be exactly one of: "MASTERSTROKE 🎯", "BOLD GAMBLE ⚡", "HIGH RISK ⚠️", "TRAP WALKED INTO ❌"',
    },
    headline: {
      type: Type.STRING,
      description: 'Punchy 5-7 word sports broadcast tactical headline',
    },
    tacticalBreakdown: {
      type: Type.STRING,
      description:
        '2 crisp sentences grounded in the exact live score, dew/boundary context, and batter-bowler matchup numbers.',
    },
    upside: {
      type: Type.STRING,
      description: 'Concise 1-sentence best-case tactical payoff',
    },
    danger: {
      type: Type.STRING,
      description: 'Concise 1-sentence worst-case tactical vulnerability',
    },
    projectedRunsThisOver: {
      type: Type.STRING,
      description: 'Short expected outcome band, e.g. "6–9 runs • 38% wicket chance"',
    },
    captainIQDelta: {
      type: Type.INTEGER,
      description: 'Integer between -15 and +25 reflecting tactical soundness',
    },
    whatsAppBrag: {
      type: Type.STRING,
      description: 'Witty 1-liner ready to drop in a live match WhatsApp group',
    },
  },
  required: [
    'callRating',
    'headline',
    'tacticalBreakdown',
    'upside',
    'danger',
    'projectedRunsThisOver',
    'captainIQDelta',
    'whatsAppBrag',
  ],
};

const PRESET_TACTICAL_VERDICTS = {
  'kuldeep-now': {
    callRating: 'MASTERSTROKE 🎯',
    headline: 'FIGHT FIRE WITH WRIST SPIN',
    tacticalBreakdown:
      'Maxwell strikes at 153 vs Kuldeep, yet the dipping wrong’un has already dismissed him 3 times in T20s. Spending Kuldeep’s final over now protects Bumrah for the 18th and 20th.',
    upside: 'Buys the massive wicket of Maxwell before the final 18-ball sprint.',
    danger: 'One misread length on a 64m straight hit can turn into a 16-run over.',
    projectedRunsThisOver: '9–13 runs • 42% wicket chance',
    captainIQDelta: 18,
    whatsAppBrag: 'You don’t hide your wrist-spinner from Maxwell—you bait his ego with the wrong’un.',
  },
  'bumrah-now': {
    callRating: 'BOLD GAMBLE ⚡',
    headline: 'SPEND THE ACE TO BREAK MAXWELL',
    tacticalBreakdown:
      'Bumrah holds Maxwell to a 109.1 strike rate with 2 dismissals, making him India’s safest wicket weapon right now. The trade-off is exposing Hardik or Kuldeep to a wet ball in the final three overs.',
    upside: 'Dismissing Maxwell at 16.2 virtually ends Australia’s chase.',
    danger: 'If Maxwell survives 6 balls for 7 runs, Australia feast on the remaining overs.',
    projectedRunsThisOver: '5–8 runs • 35% wicket chance',
    captainIQDelta: 11,
    whatsAppBrag: 'Why save Bumrah for a 20th over that might never matter if Maxwell stays in?',
  },
  'hardik-cutters': {
    callRating: 'HIGH RISK ⚠️',
    headline: 'DEW PUNISHES PACE-OFF SEAMERS',
    tacticalBreakdown:
      'Hardik has already gone for 12 RPO tonight (2-0-24-0), and heavy Bengaluru dew makes gripping wide slower cutters unreliable. Maxwell’s 200.0 strike rate loves medium-pace sitting up.',
    upside: 'Preserves both Bumrah and Kuldeep for Overs 18–20 if Hardik sneaks out an 8-run over.',
    danger: 'A 20-run 17th over drops the required rate from 12.0 to 9.3 overnight.',
    projectedRunsThisOver: '13–18 runs • 14% wicket chance',
    captainIQDelta: -9,
    whatsAppBrag: 'Giving Hardik the 17th against Maxwell in wet dew is donating free real estate.',
  },
  'bumrah-18': {
    callRating: 'MASTERSTROKE 🎯',
    headline: 'CHOKE THE NEW BATTER IMMEDIATELY',
    tacticalBreakdown:
      'With Maxwell gone and Stoinis on 0*(0), Bumrah owns a 111.8 SR and 2 dismissals over Stoinis. Bowling the 18th also keeps Bumrah locked in for the 20th.',
    upside: 'Starves Stoinis of sighters and spikes the required rate past 14.5 RPO.',
    danger: 'Leaves Arshdeep with the pivotal 19th over against a set Inglis.',
    projectedRunsThisOver: '6–8 runs • 32% wicket chance',
    captainIQDelta: 19,
    whatsAppBrag: 'Bumrah 18th & 20th is the oldest cheat code in T20 captaincy for a reason.',
  },
  'arshdeep-18': {
    callRating: 'BOLD GAMBLE ⚡',
    headline: 'BACK-LOADING THE CHEAT CODE FOR 19–20',
    tacticalBreakdown:
      'Holding Bumrah for consecutive death overs is tempting, though Inglis already strikes at 172.2 against Arshdeep’s left-arm angle. One big over here hands momentum right back after Maxwell’s wicket.',
    upside: 'Unleashes Bumrah for 12 of the final 12 deliveries.',
    danger: 'Inglis ramps left-arm pace cleanly on the 74m square pocket.',
    projectedRunsThisOver: '10–14 runs • 20% wicket chance',
    captainIQDelta: 6,
    whatsAppBrag: 'Saving Bumrah for 19 & 20 only works if the chase isn’t down to 18 off 12 first.',
  },
  'hardik-18': {
    callRating: 'TRAP WALKED INTO ❌',
    headline: 'LETTING STOINIS SETTLE FOR FREE',
    tacticalBreakdown:
      'Stoinis thrives on hitting through the line against 132 kph seamers once he gets 3 balls to gauge the bounce. At 36 off 18 with dew on the outfield, India cannot afford a low-control over.',
    upside: 'Unlocks Bumrah + Arshdeep to close out 19 and 20 cleanly.',
    danger: 'Two early boundaries put Stoinis into overdrive before Bumrah even returns.',
    projectedRunsThisOver: '12–17 runs • 12% wicket chance',
    captainIQDelta: -11,
    whatsAppBrag: 'Why hand a power-hitter free sighters right after breaking a 60-run stand?',
  },
  'arshdeep-19': {
    callRating: 'BOLD GAMBLE ⚡',
    headline: 'TRUST THE YORKER, GUARD THE 20TH',
    tacticalBreakdown:
      'Guaranteeing Bumrah the final over is elite insurance when 12+ is needed, even though Arshdeep faces a hostile 172.2 SR matchup against Inglis. If Arshdeep keeps it under 15, Bumrah stays favorite.',
    upside: 'Keeps the world’s best death bowler holding the last 6 balls.',
    danger: 'A 17+ run over here shrinks the 20th-over cushion to razor-thin margins.',
    projectedRunsThisOver: '11–16 runs • 22% wicket chance',
    captainIQDelta: 12,
    whatsAppBrag: 'Survive the 19th with 12+ in the bank and let Bumrah close the curtains.',
  },
  'bumrah-19': {
    callRating: 'BOLD GAMBLE ⚡',
    headline: 'TRY TO FINISH IT ONE OVER EARLY',
    tacticalBreakdown:
      'Bowling Bumrah out in the 19th aims to leave 22+ for Arshdeep in the 20th—an aggressive knockout swing. The catch is that even a tidy 8-run Bumrah over leaves Arshdeep defending 21 against wet-ball hitting.',
    upside: 'A wicket or 5-run 19th puts the game completely out of reach.',
    danger: 'If Australia steal 10 off Bumrah, Arshdeep must defend 19 under maximum pressure.',
    projectedRunsThisOver: '7–10 runs • 36% wicket chance',
    captainIQDelta: 10,
    whatsAppBrag: 'Bowling Bumrah in the 19th is either genius or an instant migraine in the 20th.',
  },
  'hardik-19': {
    callRating: 'TRAP WALKED INTO ❌',
    headline: 'WRONG MATCHUP IN THE PRESSURE COOKER',
    tacticalBreakdown:
      'With 29 needed off 12 and two set power-hitters, Hardik’s 10.60 death economy is the exact release valve Australia is praying for. Even saving Bumrah for the 20th won’t help if only 6 runs remain.',
    upside: 'Sneaks through slower bouncers if batters mistime into the deep.',
    danger: 'Could realistically concede 20+ and kill the 20th over before it starts.',
    projectedRunsThisOver: '16–22 runs • 10% wicket chance',
    captainIQDelta: -14,
    whatsAppBrag: 'Bowling Hardik in the 19th with Arshdeep sitting on an over is pure panic.',
  },
  'stump-yorkers': {
    callRating: 'MASTERSTROKE 🎯',
    headline: 'FORCE THEM TO HIT STRAIGHT UNDER DEW',
    tacticalBreakdown:
      'With 12 needed off 6 and a slippery ball, wide cutters risk wides or slot misses; 144 kph tailing yorkers at middle-leg take both edges into play. Keeping fine leg up dares a high-risk scoop.',
    upside: 'Near-zero margin for clean sixes; puts bowleds and LBWs right in play.',
    danger: 'A missed yorker turns into a low full-toss over short fine leg.',
    projectedRunsThisOver: '7–10 runs • 40% wicket chance',
    captainIQDelta: 22,
    whatsAppBrag: '12 off 6? Aim at the base of leg stump and make them earn every inch.',
  },
  'wide-cutters': {
    callRating: 'HIGH RISK ⚠️',
    headline: 'SLIPPERY SEAM BETRAYS WIDE CUTTERS',
    tacticalBreakdown:
      'Heavy dew stops the cutter from gripping, turning wide off-pace deliveries into hittable half-trackers or bonus wides. Inglis has already shown he reaches across well to carve deep point.',
    upside: 'Extra-cover ring catches miscued slices off slower pace.',
    danger: 'One wide call gives Australia a free extra delivery when defending just 12.',
    projectedRunsThisOver: '10–14 runs • 18% wicket chance',
    captainIQDelta: -5,
    whatsAppBrag: 'With a ball like soap, why abandon Bumrah’s 144 kph yorker?',
  },
  'body-bouncers': {
    callRating: 'HIGH RISK ⚠️',
    headline: 'SHORT SQUARE POCKETS INVITE PULLS',
    tacticalBreakdown:
      'Both Inglis and Stoinis clear their front legs rapidly on true Chinnaswamy bounce, and the 64m straight hit punishes anything chest-high. Bumrah’s yorker is far harder to line up than predictable bumpers.',
    upside: 'One rushed top-edge can fly straight to deep square leg.',
    danger: 'A single 84m pull six cuts 12 off 6 down to 6 off 5 instantly.',
    projectedRunsThisOver: '11–16 runs • 20% wicket chance',
    captainIQDelta: -7,
    whatsAppBrag: 'Bowling bouncers on a 64m Chinnaswamy strip is playing the batter’s game.',
  },
};

function buildLocalChallengeFallback(promptText, context) {
  const lower = promptText.toLowerCase();

  if (lower.includes('kuldeep') || lower.includes('maxwell') || lower.includes('spin')) {
    return {
      callRating: 'BOLD GAMBLE ⚡',
      headline: 'HIGH-WIRE SPIN TRAP PAYS ON DRIFT',
      tacticalBreakdown:
        'Maxwell hits spin hard on 64m boundaries, yet Kuldeep has dismissed him 3 times in 32 balls (SR 153.1) because the wrong’un dips beneath his sweep arc. Buying a wicket in the 17th is worth risking 12 runs.',
      upside: 'Removes Australia’s most dangerous finisher before the final 3 overs.',
      danger: 'One flat drag-down disappears 85m over cow corner.',
      projectedRunsThisOver: '10–13 runs • 42% wicket chance',
      captainIQDelta: 15,
      whatsAppBrag: 'Risky? Yes. Worth it? Kuldeep owns Maxwell’s ego with that wrong’un.',
      source: 'local-engine',
    };
  }

  if (lower.includes('19th') || lower.includes('arshdeep') || lower.includes('save bumrah')) {
    return {
      callRating: 'BOLD GAMBLE ⚡',
      headline: 'INSURANCE FOR THE 20TH VS EARLY KILL',
      tacticalBreakdown: `At ${context.score}, saving Bumrah for the 20th ensures your best bowler owns the final 6 balls, even though Inglis strikes at 172.2 against left-arm pace. Bowling Bumrah in the 19th only works if he leaves 20+ for Arshdeep.`,
      upside: 'Guarantees Bumrah has the ball in hand when nerves peak at 19.1.',
      danger: 'A 17-run 19th shrinks the 20th-over defense to 12 runs.',
      projectedRunsThisOver: '11–16 runs • 25% wicket chance',
      captainIQDelta: 12,
      whatsAppBrag: 'Never burn your last Bumrah over early unless you know 22+ is left for the 20th.',
      source: 'local-engine',
    };
  }

  if (lower.includes('dew') || lower.includes('cutter') || lower.includes('yorker') || lower.includes('wide')) {
    return {
      callRating: 'MASTERSTROKE 🎯',
      headline: 'YORKERS BEAT DEW WHEN PACE STAYS HIGH',
      tacticalBreakdown:
        'Heavy Bengaluru dew kills seam grip on wide slower balls, turning them into free slot hits or extra-run wides. Driving 144 kph yorkers at base of leg stump removes the boundary arc even with a wet ball.',
      upside: 'Forces batters to manufacture scoops under extreme pace.',
      danger: 'Missing by 3 inches creates a low full-toss behind square.',
      projectedRunsThisOver: '7–10 runs • 40% wicket chance',
      captainIQDelta: 19,
      whatsAppBrag: 'Wet ball rule #1: trust high-pace straight yorkers, not cute cutters.',
      source: 'local-engine',
    };
  }

  if (lower.includes('hardik') || lower.includes('pandya')) {
    return {
      callRating: 'HIGH RISK ⚠️',
      headline: 'HARDIK FACES BRUTAL DEATH MATCHUPS',
      tacticalBreakdown: `Hardik has conceded 24 off 2 overs (12.0 RPO) while Australia’s middle order is primed on a skiddy pitch. Unless Bumrah and Arshdeep are completely out of overs, forcing Hardik into ${context.overLabel} invites a 16+ run swing.`,
      upside: 'Preserves frontline overs if Hardik nails wide back-of-a-length cutters.',
      danger: 'One over of 18 runs flips the entire chase in Australia’s favor.',
      projectedRunsThisOver: '13–18 runs • 15% wicket chance',
      captainIQDelta: -6,
      whatsAppBrag: 'Bringing Hardik on at the death right now is a heartbeat test nobody asked for.',
      source: 'local-engine',
    };
  }

  return {
    callRating: 'BOLD GAMBLE ⚡',
    headline: 'PRESSURE ON BOWLER IN SHORT-BOUNDARY CHASE',
    tacticalBreakdown: `At ${context.score} (${context.equation}), every tactical call trades boundary protection for wicket-taking threat under heavy dew. With Bumrah holding a 6.12 death economy, India’s smartest play is funneling strikes toward his straight-stump plan.`,
    upside: 'Forces a low-percentage aerial risk into the 74m square pockets.',
    danger: '64m straight hits punish even slight misses in length.',
    projectedRunsThisOver: '8–12 runs • 28% wicket chance',
    captainIQDelta: 10,
    whatsAppBrag: 'In a Chinnaswamy death chase, one dot ball is worth more than three loud appeals.',
    source: 'local-engine',
  };
}

export async function evaluateTacticalCall({ optionId, userPrompt, matchContext, runtimeApiKey }) {
  const apiKey = (runtimeApiKey || import.meta.env?.VITE_GEMINI_API_KEY || '').trim();

  if (!apiKey) {
    // Realistic brief thinking micro-delay so the UI transition feels natural
    await new Promise((resolve) => setTimeout(resolve, 350));
    if (optionId && PRESET_TACTICAL_VERDICTS[optionId]) {
      return { ...PRESET_TACTICAL_VERDICTS[optionId], source: 'local-engine' };
    }
    return buildLocalChallengeFallback(userPrompt, matchContext);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction = `You are DugoutCall, an elite T20 tactical co-pilot & broadcast analyst (think Jarrod Kimber meets Harsha Bhogle).
Evaluate the fan's live captaincy call or tactical challenge strictly against the live match state, dew/boundary dimensions, and historical player matchups.
Be sharp, crisp, insightful, and entertaining—never generic. Use exact numbers from the context provided.`;

    const prompt = `
LIVE MATCH STATE:
- Match: IND 195/6 vs AUS ${matchContext.score} (${matchContext.overLabel})
- Equation: ${matchContext.equation}
- Venue Conditions: ${matchContext.conditions}
- Batters at crease: ${matchContext.batters}
- Remaining Bowler Quotas: ${matchContext.bowlers}
- Key Head-to-Head Matchups: ${matchContext.matchups}

FAN'S TACTICAL CALL / QUESTION:
"${userPrompt}"

Return strict JSON matching the schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.7,
      },
    });

    const parsed = JSON.parse(response.text);
    return {
      ...parsed,
      source: 'gemini-2.5-flash',
    };
  } catch (error) {
    console.warn('Gemini API unavailable, switching seamlessly to Local Tactical Engine:', error);
    if (optionId && PRESET_TACTICAL_VERDICTS[optionId]) {
      return { ...PRESET_TACTICAL_VERDICTS[optionId], source: 'local-fallback' };
    }
    return {
      ...buildLocalChallengeFallback(userPrompt, matchContext),
      source: 'local-fallback',
    };
  }
}
