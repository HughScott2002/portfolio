export const TUTORIAL_STORAGE_KEY = "webshell-tutorial-seen";
export const TUTORIAL_REFRESH_MS = 30 * 24 * 60 * 60 * 1000;

export type TutorialStep = {
  variant: "welcome" | "intro";
  title: string;
  body: string;
  image: string;
  imageAlt: string;
  actionLabel: string;
  command?: string;
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    variant: "welcome",
    title: "WELCOME",
    body: "Explore Hugh Scott's portfolio. Continue for a quick introduction to using commands.",
    image: "/tutorial/astronaut.webp",
    imageAlt: "",
    actionLabel: "GO",
  },
  {
    variant: "intro",
    title: "RUNS ON YOUR EVERY COMMAND",
    body: "Your power let's you navagate this site with commands. What commands? Type `help`.",
    image: "/tutorial/hugh-cat.webp",
    imageAlt: "Hugh Scott, illustrated as a glowing cat, with technology icons.",
    actionLabel: "Try it!",
    command: "help",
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
