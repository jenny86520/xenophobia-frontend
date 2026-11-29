/**
 * How a pop gets the member's attention (spec scrim-matchmaking 成局通知): a beep, a system
 * notification when allowed, and a flashing tab title. Shared by the queue page's `QueueLive` and
 * the floating `QueueIndicator` on every other page. Browser-only: call these from effects.
 */

export const POP_TITLE = "找到對戰了";
const FLASH_MS = 1000;

/** A short two-tone beep through Web Audio (no sound file); silent when the browser refuses. */
export function beep(): void {
  try {
    const Context =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return;
    const audio = new Context();
    [880, 1320].forEach((frequency, i) => {
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      tone.frequency.value = frequency;
      gain.gain.value = 0.15;
      tone.connect(gain).connect(audio.destination);
      tone.start(audio.currentTime + i * 0.18);
      tone.stop(audio.currentTime + i * 0.18 + 0.15);
    });
  } catch {
    // Some browsers refuse sound before the visitor has touched the page.
  }
}

export function notify(): void {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  try {
    new Notification(POP_TITLE, { body: "60 秒內回到排隊頁按「接受」。", tag: "xpa-queue-pop" });
  } catch {
    // Mobile browsers only notify through a service worker; the page still flashes and beeps.
  }
}

/**
 * Flashes the tab title (a steady prefix under reduced motion) until the returned function is
 * called, which puts the title back.
 */
export function flashTitle(): () => void {
  const original = document.title;
  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  if (still) {
    document.title = `${POP_TITLE}｜${original}`;
    return () => {
      document.title = original;
    };
  }
  let on = false;
  const flash = window.setInterval(() => {
    on = !on;
    document.title = on ? `【${POP_TITLE}】` : original;
  }, FLASH_MS);
  return () => {
    window.clearInterval(flash);
    document.title = original;
  };
}

/** Beep, notify and flash for one pop; the returned function stops the flashing. */
export function alertPop(): () => void {
  beep();
  notify();
  return flashTitle();
}
