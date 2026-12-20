/**
 * PLUUGABLE SPEECH & PRONUNCIATION ASSESSMENT ADAPTER (Phase 1–3)
 * Section 16 Recorded Setting:
 * - Uses browser SpeechSynthesis (en-IN / en-GB / en-US) and SpeechRecognition when available.
 * - Pluggable hook `externalCloudEvaluator` ready for Azure Speech Pronunciation Assessment later.
 * - Transparent honesty rule (Section 8): NEVER fabricates phoneme scores. Reports separate measures:
 *   recognitionConfidence, accuracyMatch, and passed (based on configurable age/level threshold).
 * - Fairness rule (Section 6D): Silence / noise / network drop / speech error NEVER counts as a wrong attempt.
 */

export const ACCENT_LOCALES = {
  indian: { code: "en-IN", label: "Indian English (en-IN)" },
  british: { code: "en-GB", label: "British English (en-GB)" },
  american: { code: "en-US", label: "American English (en-US)" },
};

export function speakModelAudio({
  text,
  accent = "indian",
  rate = 1.0,
  onBoundaryWord,
  onEnd,
}) {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    // Graceful simulated timing fallback when TTS engine is unavailable (e.g. headless browser)
    const words = String(text || "").split(/\s+/).filter(Boolean);
    let idx = 0;
    const timer = setInterval(() => {
      if (idx >= words.length) {
        clearInterval(timer);
        if (onEnd) onEnd();
        return;
      }
      if (onBoundaryWord) onBoundaryWord(idx);
      idx += 1;
    }, Math.max(160, Math.round(320 / Math.max(0.5, rate))));
    return () => clearInterval(timer);
  }

  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(text || ""));
    utter.lang = (ACCENT_LOCALES[accent] || ACCENT_LOCALES.indian).code;
    utter.rate = rate;

    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const targetPrefix = utter.lang.toLowerCase();
    const matchedVoice =
      voices.find((v) => v.lang && v.lang.toLowerCase() === targetPrefix) ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en"));
    if (matchedVoice) {
      utter.voice = matchedVoice;
    }

    const words = String(text || "").split(/\s+/).filter(Boolean);
    let fallbackIdx = 0;
    const fallbackTick = setInterval(() => {
      if (fallbackIdx < words.length && onBoundaryWord) {
        onBoundaryWord(fallbackIdx);
        fallbackIdx += 1;
      }
    }, Math.max(180, Math.round(360 / Math.max(0.5, rate))));

    utter.onend = () => {
      clearInterval(fallbackTick);
      if (onEnd) onEnd();
    };
    utter.onerror = () => {
      clearInterval(fallbackTick);
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utter);
    return () => {
      clearInterval(fallbackTick);
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        // ignore cancel error
      }
    };
  } catch (e) {
    if (onEnd) onEnd();
    return () => {};
  }
}

function normalizeToken(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function levenshteinDistance(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export function evaluateSpokenText({
  expectedText,
  spokenTranscript,
  asrConfidence = null,
  threshold = 0.65,
}) {
  const expTokens = String(expectedText || "")
    .split(/\s+/)
    .map(normalizeToken)
    .filter(Boolean);
  const gotTokens = String(spokenTranscript || "")
    .split(/\s+/)
    .map(normalizeToken)
    .filter(Boolean);

  if (!gotTokens.length) {
    return {
      status: "unclear",
      passed: false,
      fairRetryMessage: "I couldn't hear you clearly. Let's try again.",
      recognitionConfidence: asrConfidence,
      wordMatchRatio: 0,
      unclearWords: expTokens,
    };
  }

  const matched = [];
  const unclear = [];

  expTokens.forEach((expW) => {
    let bestSim = 0;
    gotTokens.forEach((gotW) => {
      if (gotW === expW) {
        bestSim = 1;
      } else {
        const dist = levenshteinDistance(expW, gotW);
        const sim = Math.max(0, 1 - dist / Math.max(expW.length, gotW.length, 1));
        if (sim > bestSim) bestSim = sim;
      }
    });
    if (bestSim >= 0.72) {
      matched.push(expW);
    } else {
      unclear.push(expW);
    }
  });

  const wordMatchRatio = expTokens.length ? matched.length / expTokens.length : 0;
  const passed = wordMatchRatio >= threshold;

  return {
    status: passed ? "passed" : "practice",
    passed,
    recognitionConfidence:
      typeof asrConfidence === "number" ? Math.round(asrConfidence * 100) : null,
    wordMatchRatio: Math.round(wordMatchRatio * 100),
    unclearWords: unclear,
    sourceLabel: "Browser Speech Recognition + Word Alignment (No fabricated phoneme score)",
  };
}

export function isSpeechRecognitionSupported() {
  if (typeof window === "undefined") return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function listenOnceForSpeech({ accent = "indian", onResult, onUnclearOrError }) {
  if (!isSpeechRecognitionSupported()) {
    if (onUnclearOrError) {
      onUnclearOrError(
        "Microphone speech recognition is not supported in this browser. Listen to the model pronunciation and practise speaking, or use Practice Check below."
      );
    }
    return () => {};
  }

  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const rec = new Rec();
  rec.lang = (ACCENT_LOCALES[accent] || ACCENT_LOCALES.indian).code;
  rec.interimResults = false;
  rec.maxAlternatives = 2;

  let finished = false;
  rec.onresult = (event) => {
    finished = true;
    const alt = event.results?.[0]?.[0];
    if (!alt || !alt.transcript) {
      if (onUnclearOrError) {
        onUnclearOrError("I couldn't hear you clearly. Let's try again.");
      }
      return;
    }
    if (onResult) {
      onResult({
        transcript: alt.transcript,
        confidence: typeof alt.confidence === "number" ? alt.confidence : null,
      });
    }
  };

  rec.onerror = (ev) => {
    finished = true;
    if (onUnclearOrError) {
      const msg =
        ev.error === "not-allowed"
          ? "Microphone permission was denied. Please enable microphone access or use Listen & Practise mode."
          : "I couldn't hear you clearly. Let's try again.";
      onUnclearOrError(msg, ev.error === "not-allowed");
    }
  };

  rec.onend = () => {
    if (!finished && onUnclearOrError) {
      onUnclearOrError("I couldn't hear you clearly. Let's try again.");
    }
  };

  try {
    rec.start();
  } catch (e) {
    if (onUnclearOrError) {
      onUnclearOrError("I couldn't hear you clearly. Let's try again.");
    }
  }

  return () => {
    try {
      rec.stop();
    } catch (e) {
      // ignore
    }
  };
}
