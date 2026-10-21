export const TUTORIAL_STORAGE_KEY = "webshell-tutorial-seen";
export const TUTORIAL_REFRESH_MS = 30 * 24 * 60 * 60 * 1000;

export type TutorialStep = {
  title: string;
  body: string;
  command?: string;
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: "This site is a terminal.",
    body: "No menus to hunt through. You type a command, and the shell answers right here in the window.",
  },
  {
    title: "Type it, press Enter.",
    body: "Every command works the same way — <span class='command'>projects</span>, <span class='command'>ex</span>, <span class='command'>contact</span>. Typing is the whole interface.",
    command: "help",
  },
  {
    title: "Start with help.",
    body: "It lists every command, including the silly ones. Type <span class='command'>tutorial</span> to bring this back whenever you like.",
  },
];

type ReadStorage = Pick<Storage, "getItem">;
type WriteStorage = Pick<Storage, "setItem">;

export function tutorialStepCount() {
  return TUTORIAL_STEPS.length;
}

export function isLastTutorialStep(step: number) {
  return step >= tutorialStepCount() - 1;
}

export function nextTutorialStep(step: number) {
  return Math.min(step + 1, tutorialStepCount() - 1);
}

export function previousTutorialStep(step: number) {
  return Math.max(step - 1, 0);
}

export function shouldShowTutorial(
  storage: ReadStorage,
  options: { now?: number; dev?: boolean } = {},
): boolean {
  // Vite sets DEV at build time; no environment variable needed. In dev the
  // tutorial opens on every load so it can actually be worked on.
  if (options.dev) return true;

  let lastVisit = Number.NaN;
  try {
    lastVisit = Number.parseInt(storage.getItem(TUTORIAL_STORAGE_KEY) ?? "", 10);
  } catch {
    return true;
  }

  if (!Number.isFinite(lastVisit)) return true;

  return (options.now ?? Date.now()) - lastVisit > TUTORIAL_REFRESH_MS;
}

export function recordTutorialVisit(storage: WriteStorage, now = Date.now()) {
  try {
    storage.setItem(TUTORIAL_STORAGE_KEY, String(now));
  } catch {
    // Storage can be unavailable (private mode). The tutorial shows again next visit.
  }
}
