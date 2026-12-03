export function planScenes(text, {maxSeconds = 10, wordsPerMinute = 150} = {}) {
  if (typeof text !== "string") throw new TypeError("text must be a string");
  if (!Number.isFinite(maxSeconds) || maxSeconds < 1 || maxSeconds > 60 ||
      !Number.isFinite(wordsPerMinute) || wordsPerMinute < 60 || wordsPerMinute > 300) {
    throw new RangeError("maxSeconds must be 1–60 and wordsPerMinute 60–300");
  }
  const words = text.trim().split(/\s+/u).filter(Boolean);
  const capacity = Math.floor(maxSeconds * wordsPerMinute / 60);
  const scenes = [];
  let startMs = 0;
  while (words.length) {
    const limit = Math.min(capacity, words.length);
    let count = limit;
    if (words.length > limit) {
      for (let i = limit - 1; i >= Math.ceil(limit / 2) - 1; i--) {
        if (/[.!?।]["'”’)]?$/u.test(words[i])) { count = i + 1; break; }
      }
    }
    const narration = words.splice(0, count).join(" ");
    const durationMs = Math.min(Math.floor(maxSeconds * 1000),
      Math.max(1000, Math.ceil(count * 60000 / wordsPerMinute)));
    scenes.push({scene: scenes.length + 1, startMs, endMs: startMs + durationMs, narration});
    startMs += durationMs;
  }
  return scenes;
}

export function srtTime(ms) {
  if (!Number.isSafeInteger(ms) || ms < 0) throw new RangeError("Invalid timestamp");
  const pad = (v, n=2) => String(v).padStart(n, "0");
  return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)},${pad(ms % 1000, 3)}`;
}

export function toSrt(scenes) {
  return scenes.map((s, i) => `${i+1}\n${srtTime(s.startMs)} --> ${srtTime(s.endMs)}\n${s.narration}`).join("\n\n") + (scenes.length ? "\n" : "");
}
