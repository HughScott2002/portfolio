import { describe, expect, it } from "vitest";
import {
  TUTORIAL_STEPS,
  isLastTutorialStep,
  nextTutorialStep,
  previousTutorialStep,
  tutorialStepCount,
} from "./tutorial";

describe("optional tour", () => {
  it("takes visitors from the welcome card to their first project list", () => {
    expect(TUTORIAL_STEPS[0]).toMatchObject({ variant: "welcome", actionLabel: "Next" });
    const last = nextTutorialStep(0);
    expect(isLastTutorialStep(last)).toBe(true);
    expect(TUTORIAL_STEPS[last]).toMatchObject({ actionLabel: "View projects", command: "projects" });
    expect(TUTORIAL_STEPS[last].imageAlt).toContain("Hugh Scott");
  });

  it("stops at the first and last step", () => {
    expect(previousTutorialStep(0)).toBe(0);
    expect(nextTutorialStep(tutorialStepCount() - 1)).toBe(tutorialStepCount() - 1);
    expect(previousTutorialStep(1)).toBe(0);
    expect(isLastTutorialStep(0)).toBe(false);
  });
});
