// Lightweight Web Speech TTS helper (client only).

let voice: SpeechSynthesisVoice | null = null;

function pickVoice() {
  if (typeof speechSynthesis === "undefined") return;
  const voices = speechSynthesis.getVoices().filter((v) => /en/i.test(v.lang));
  if (!voices.length) return;
  const hints = ["samantha", "victoria", "karen", "moira", "tessa", "serena", "female"];
  voice =
    voices.find((v) => hints.some((h) => v.name.toLowerCase().includes(h))) ||
    voices.find((v) => /en-GB/.test(v.lang)) ||
    voices[0];
}

if (typeof speechSynthesis !== "undefined") {
  speechSynthesis.onvoiceschanged = () => {
    voice = null;
  };
}

export function speak(text: string, onState?: (speaking: boolean) => void) {
  if (typeof speechSynthesis === "undefined") return;
  if (!voice) pickVoice();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.rate = 0.92;
  u.lang = voice?.lang || "en-GB";
  if (onState) {
    onState(true);
    u.onend = u.onerror = () => onState(false);
  }
  speechSynthesis.speak(u);
}
