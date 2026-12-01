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
    actionLabel: "Next",
  },
  {
    variant: "intro",
    title: "RUNS ON YOUR EVERY COMMAND",
    body: "Select a link or type a command. Start with a project to see what I’ve built.",
    image: "/tutorial/hugh-cat.webp",
    imageAlt: "Hugh Scott, illustrated as a glowing cat, with technology icons.",
    actionLabel: "View projects",
    command: "projects",
  },
];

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
