import { describe, expect, it, vi } from "vitest";
import {
  TUTORIAL_STEPS,
  TUTORIAL_STORAGE_KEY,
  TUTORIAL_REFRESH_MS,
  isLastTutorialStep,
  nextTutorialStep,
  previousTutorialStep,
  recordTutorialVisit,
  shouldShowTutorial,
  tutorialStepCount,
} from "./tutorial";

describe("tutorial steps", () => {
  it("opens with a welcome card that continues to the introduction", () => {
    expect(TUTORIAL_STEPS).toHaveLength(2);
    expect(TUTORIAL_STEPS[0]).toMatchObject({
      variant: "welcome",
      title: "WELCOME",
      actionLabel: "GO",
      image: "/tutorial/astronaut.webp",
      imageAlt: "",
    });
    expect(TUTORIAL_STEPS[0].body).toContain("Explore Hugh Scott's portfolio");
  });

  it("ends with the cat introduction that runs help", () => {
    const intro = TUTORIAL_STEPS[1];

    expect(intro).toMatchObject({
      variant: "intro",
      title: "RUNS ON YOUR EVERY COMMAND",
      actionLabel: "Try it!",
      image: "/tutorial/hugh-cat.webp",
      command: "help",
    });
    expect(intro.imageAlt).toContain("cat");
    expect(intro.body).toBe(
      "Your power let's you navagate this site with commands. What commands? Type `help`.",
    );
  });

  it("stops at the first and last step", () => {
    expect(previousTutorialStep(0)).toBe(0);
    expect(nextTutorialStep(tutorialStepCount() - 1)).toBe(tutorialStepCount() - 1);
    expect(nextTutorialStep(0)).toBe(1);
    expect(isLastTutorialStep(tutorialStepCount() - 1)).toBe(true);
    expect(isLastTutorialStep(0)).toBe(false);
  });
});

describe("tutorial storage", () => {
  const now = 1_767_225_600_000;

  it("shows the tutorial on every load in dev", () => {
    const seenRecently = { getItem: () => String(now - 1000) };
    expect(shouldShowTutorial(seenRecently, { now, dev: true })).toBe(true);
  });

  it("shows the tutorial to first-time visitors", () => {
    expect(shouldShowTutorial({ getItem: () => null }, { now })).toBe(true);
    expect(shouldShowTutorial({ getItem: () => "1" }, { now })).toBe(true);
  });

  it("stays quiet until the visitor has been away for a month", () => {
    const recent = { getItem: () => String(now - 1000) };
    const monthAgo = { getItem: () => String(now - TUTORIAL_REFRESH_MS) };
    const longer = { getItem: () => String(now - TUTORIAL_REFRESH_MS - 1) };

    expect(shouldShowTutorial(recent, { now })).toBe(false);
    expect(shouldShowTutorial(monthAgo, { now })).toBe(false);
    expect(shouldShowTutorial(longer, { now })).toBe(true);
  });

  it("still shows the tutorial when storage is blocked", () => {
    const blockedRead = {
      getItem: () => {
        throw new Error("blocked");
      },
    };
    const blockedWrite = {
      setItem: () => {
        throw new Error("blocked");
      },
    };

    expect(shouldShowTutorial(blockedRead, { now })).toBe(true);
    expect(() => recordTutorialVisit(blockedWrite, now)).not.toThrow();
  });

  it("records the visit so the next load stays quiet", () => {
    const setItem = vi.fn();

    recordTutorialVisit({ setItem }, now);

    expect(setItem).toHaveBeenCalledWith(TUTORIAL_STORAGE_KEY, String(now));
    expect(
      shouldShowTutorial({ getItem: () => String(now) }, { now: now + 1000 }),
    ).toBe(false);
  });
});
