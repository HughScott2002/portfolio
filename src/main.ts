import command from "../config.json" assert { type: "json" };
import { BANNER_HINTS } from "./commands/banner";
import {
  autocompleteCommand,
  autocompleteSuffix,
  isKnownCommand,
} from "./shell/commands";
import {
  createInitialShellMode,
  enterBareMode,
  enterPasswordMode,
  exitPasswordMode,
  submitPassword,
} from "./shell/mode";
import { renderPromptUi } from "./shell/prompt";
import { runCommand, type ShellEffect } from "./shell/runner";
import {
  TUTORIAL_STEPS,
  isLastTutorialStep,
  nextTutorialStep,
  previousTutorialStep,
} from "./shell/tutorial";
import {
  applyBrowserTheme,
  getBrowserDeviceInfo,
  getStoredThemePreference,
  type ThemePreference,
} from "./shell/theme";
import {
  createPromptHistoryEntry,
  writeTranscriptLines,
} from "./shell/transcript";

//mutWriteLines gets deleted and reassigned
let mutWriteLines = document.getElementById("write-lines");
let historyIdx = 0;
let tempInput = "";
let userInput: string;
let shellMode = createInitialShellMode();
let asciiMeasureContext: CanvasRenderingContext2D | null = null;

//WRITELINESCOPY is used to during the "clear" command
const WRITELINESCOPY = mutWriteLines;
const TERMINAL = document.getElementById("terminal");
const INPUT_HIDDEN = document.getElementById("input-hidden");
const PASSWORD = document.getElementById("password-input");
const PASSWORD_INPUT = document.getElementById(
  "password-field",
) as HTMLInputElement;
const PROMPT = document.getElementById("prompt-template");
const ACTIVE_PROMPT = document.getElementById("active-prompt");
let asciiFitFrame = 0;
let tutorialDialog: HTMLElement | null = null;
let tutorialStep = 0;
let tutorialPreviousFocus: HTMLElement | null = null;
let tutorialDraft = "";

if (PROMPT && ACTIVE_PROMPT) {
  renderPromptUi({ promptTemplate: PROMPT, activePrompt: ACTIVE_PROMPT });
}

const USERINPUT = document.getElementById("user-input") as HTMLInputElement;
const COMMAND_INPUT_MIRROR = document.getElementById("command-input-mirror");
const COMMAND_INPUT_SUGGESTION = document.getElementById(
  "command-input-suggestion",
);
const HISTORY: string[] = [];
const SUDO_PASSWORD = command.password;
const REPO_LINK = command.repoLink;

function applyTheme(themePreference: ThemePreference, persist = true) {
  applyBrowserTheme(themePreference, persist);
}

function syncCommandInput() {
  if (!COMMAND_INPUT_MIRROR) return;
  COMMAND_INPUT_MIRROR.textContent = USERINPUT.value;
  COMMAND_INPUT_MIRROR.classList.toggle(
    "is-valid-command",
    isKnownCommand(USERINPUT.value),
  );
  if (COMMAND_INPUT_SUGGESTION) {
    const suffix = autocompleteSuffix(USERINPUT.value);
    COMMAND_INPUT_SUGGESTION.textContent = suffix;
    COMMAND_INPUT_SUGGESTION.hidden = suffix.length === 0;
    COMMAND_INPUT_SUGGESTION.setAttribute(
      "aria-label",
      `Complete command: ${USERINPUT.value}${suffix}`,
    );
  }
}

function tutorialMarkup() {
  return `
    <div class="tutorial-card" data-variant="welcome" role="dialog" aria-modal="true" aria-labelledby="tutorial-title" aria-describedby="tutorial-body">
      <button class="tutorial-close" type="button" data-tutorial-action="close" aria-label="Close tutorial"></button>
      <div class="tutorial-main">
        <p class="tutorial-kicker">My name is</p>
        <img class="tutorial-image" alt="" />
        <div class="tutorial-content" aria-live="polite">
          <div class="tutorial-heading">
            <svg class="tutorial-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            <h2 class="tutorial-title" id="tutorial-title"></h2>
          </div>
          <p class="tutorial-body" id="tutorial-body"></p>
          <div class="tutorial-demo" aria-hidden="true">
            <span class="tutorial-demo-prompt">❯</span>
            <span class="tutorial-demo-command"></span>
            <span class="tutorial-demo-cursor"></span>
          </div>
        </div>
        <div class="tutorial-footer">
          <div class="tutorial-pager">
            <button class="tutorial-pager-back" type="button" data-tutorial-action="back" aria-label="Back to welcome" disabled><span class="tutorial-dot is-active"></span></button>
            <span class="tutorial-dot" aria-hidden="true"></span>
          </div>
          <button class="tutorial-button tutorial-button-primary" type="button" data-tutorial-action="next"><span class="tutorial-button-pill"></span></button>
        </div>
      </div>
    </div>`;
}

function renderTutorialStep() {
  const dialog = tutorialDialog;
  if (!dialog) return;

  const step = TUTORIAL_STEPS[tutorialStep];
  const card = dialog.querySelector<HTMLElement>(".tutorial-card");
  const image = dialog.querySelector<HTMLImageElement>(".tutorial-image");
  const title = dialog.querySelector<HTMLElement>("#tutorial-title");
  const body = dialog.querySelector<HTMLElement>("#tutorial-body");
  const demo = dialog.querySelector<HTMLElement>(".tutorial-demo");
  const demoCommand = dialog.querySelector<HTMLElement>(
    ".tutorial-demo-command",
  );
  const dots = dialog.querySelectorAll<HTMLElement>(".tutorial-dot");
  const content = dialog.querySelector<HTMLElement>(".tutorial-content");
  const back = dialog.querySelector<HTMLButtonElement>(
    "[data-tutorial-action='back']",
  );
  const next = dialog.querySelector<HTMLButtonElement>(
    "[data-tutorial-action='next']",
  );
  const pill = dialog.querySelector<HTMLElement>(".tutorial-button-pill");

  if (
    !card ||
    !image ||
    !title ||
    !body ||
    !demo ||
    !demoCommand ||
    !content ||
    !back ||
    !next ||
    !pill
  )
    return;

  card.dataset.variant = step.variant;
  image.src = step.image;
  image.alt = step.imageAlt;
  title.textContent = step.title;
  body.textContent = step.body;
  demo.hidden = !step.command;
  demoCommand.textContent = step.command ?? "";
  pill.textContent = step.actionLabel;

  back.disabled = step.variant === "welcome";
  dots.forEach((dot, index) => {
    dot.classList.toggle("is-active", index === tutorialStep);
  });

  const active = document.activeElement;
  if (
    !active ||
    !dialog.contains(active) ||
    (active instanceof HTMLElement &&
      (active.hidden ||
        active.closest("[hidden]") !== null ||
        (active as HTMLButtonElement).disabled))
  ) {
    next.focus({ preventScroll: true });
  }

  content.classList.remove("is-entering");
  void content.offsetWidth;
  content.classList.add("is-entering");
}

function onTutorialClick(event: MouseEvent) {
  const action = (event.target as HTMLElement | null)?.closest<HTMLElement>(
    "[data-tutorial-action]",
  )?.dataset.tutorialAction;
  if (!action) return;

  if (action === "close") {
    closeTutorial();
    return;
  }

  if (action === "back") {
    tutorialStep = previousTutorialStep(tutorialStep);
    renderTutorialStep();
    return;
  }

  if (action !== "next") return;

  if (isLastTutorialStep(tutorialStep)) {
    const command = TUTORIAL_STEPS[tutorialStep].command;
    if (command) finishTutorial(command);
    return;
  }

  tutorialStep = nextTutorialStep(tutorialStep);
  renderTutorialStep();
}

function onTutorialKeydown(event: KeyboardEvent) {
  if (!tutorialDialog) return;

  if (event.key === "Escape") {
    event.preventDefault();
    closeTutorial();
    return;
  }

  if (event.key !== "Tab") return;

  const focusable = Array.from(
    tutorialDialog.querySelectorAll<HTMLElement>(
      "button:not([hidden]):not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
    ),
  );
  if (focusable.length === 0) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;

  if (
    event.shiftKey &&
    (active === first || !tutorialDialog.contains(active))
  ) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

function openTutorial(returnFocus?: HTMLElement) {
  if (tutorialDialog) return;

  tutorialStep = 0;
  tutorialDraft = USERINPUT.value;
  tutorialPreviousFocus = returnFocus ?? (document.activeElement as HTMLElement | null);

  const backdrop = document.createElement("div");
  backdrop.id = "tutorial";
  backdrop.className = "tutorial-backdrop";
  backdrop.innerHTML = tutorialMarkup();
  document.body.appendChild(backdrop);
  tutorialDialog = backdrop;

  backdrop.addEventListener("click", onTutorialClick);
  document.addEventListener("keydown", onTutorialKeydown);
  document.documentElement.classList.add("is-tutorial-open");

  renderTutorialStep();

  requestAnimationFrame(() => {
    backdrop.classList.add("is-open");
    backdrop
      .querySelector<HTMLElement>(".tutorial-button-primary")
      ?.focus({ preventScroll: true });
  });
}

function closeTutorial() {
  const dialog = tutorialDialog;
  if (!dialog) return;

  tutorialDialog = null;
  dialog.removeEventListener("click", onTutorialClick);
  document.removeEventListener("keydown", onTutorialKeydown);
  document.documentElement.classList.remove("is-tutorial-open");
  dialog.classList.remove("is-open");
  window.setTimeout(() => dialog.remove(), 200);

  const previous = tutorialPreviousFocus;
  tutorialPreviousFocus = null;
  (previous && document.contains(previous) ? previous : USERINPUT).focus({
    preventScroll: true,
  });
}

function finishTutorial(command: string) {
  const draft = tutorialDraft;
  closeTutorial();
  USERINPUT.value = command;
  enterKey();
  USERINPUT.value = draft;
  syncCommandInput();
  USERINPUT.focus({ preventScroll: true });
}

const hasCoarsePointer = () =>
  window.matchMedia("(pointer: coarse)").matches;

const scrollToBottom = () => {
  const MAIN = document.getElementById("main");
  if (!MAIN) return;

  MAIN.scrollTop = MAIN.scrollHeight;
};

function fitAsciiArt() {
  const MAIN = document.getElementById("main");
  const TERMINAL_CONTENT = document.getElementById("terminal");
  if (!MAIN || !TERMINAL_CONTENT) return;

  const artBlocks = Array.from(
    TERMINAL_CONTENT.querySelectorAll<HTMLPreElement>("pre.ascii-art"),
  );
  if (artBlocks.length === 0) return;

  MAIN.style.removeProperty("--ascii-fit-size");
  MAIN.classList.add("is-measuring-ascii");

  try {
    const styles = getComputedStyle(artBlocks[0]);
    const inlineBleed =
      parseFloat(styles.getPropertyValue("--ascii-inline-bleed")) || 0;
    const horizontalScale = Math.max(
      parseFloat(styles.getPropertyValue("--ascii-horizontal-scale")) || 1,
      0.5,
    );
    const availableWidth =
      TERMINAL_CONTENT.getBoundingClientRect().width + inlineBleed * 2;
    const maxSize = parseFloat(styles.fontSize);
    const fontFamily = styles.fontFamily;
    const fontWeight = styles.fontWeight;
    const fontStyle = styles.fontStyle;

    asciiMeasureContext =
      asciiMeasureContext ?? document.createElement("canvas").getContext("2d");

    if (!asciiMeasureContext) return;

    asciiMeasureContext.font = `${fontStyle} ${fontWeight} ${maxSize}px ${fontFamily}`;
    const widestLine = Math.max(
      ...artBlocks.map((block) => {
        const measuredLineWidth = (block.textContent ?? "")
          .split("\n")
          .reduce((widest, line) => {
            return Math.max(
              widest,
              asciiMeasureContext?.measureText(line).width ?? 0,
            );
          }, 0);

        return Math.max(block.scrollWidth, measuredLineWidth);
      }),
    );

    if (!availableWidth || !widestLine || !maxSize) return;

    const fittedSize = Math.min(
      maxSize,
      (maxSize * availableWidth * 0.998) / (widestLine * horizontalScale),
    );
    MAIN.style.setProperty(
      "--ascii-fit-size",
      `${Math.floor(fittedSize * 100) / 100}px`,
    );
  } finally {
    MAIN.classList.remove("is-measuring-ascii");
  }
}

function fitBannerContacts() {
  const lists = Array.from(
    document.querySelectorAll<HTMLElement>(".banner-contact-list"),
  );
  const terminalContent = document.getElementById("terminal");
  // Below 560px the stylesheet lays the contacts out itself; these classes only
  // exist to rescue the wide layout.
  const compactLayout = window.matchMedia("(max-width: 560px)").matches;

  lists.forEach((list) => {
    list.classList.remove("is-stacked");
    list.classList.remove("is-compact");

    if (compactLayout) return;

    const availableWidth = terminalContent?.clientWidth ?? list.clientWidth;
    const columnGap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const rows = Array.from(list.querySelectorAll<HTMLElement>(".banner-row"));
    const hasOverflowingRow = () =>
      rows.some((row) => {
        const label = row.querySelector<HTMLElement>(".banner-row-label");
        const value = row.querySelector<HTMLElement>(".banner-row-value");

        if (!label || !value) return false;

        return (
          label.scrollWidth + value.scrollWidth + columnGap > availableWidth + 1
        );
      });

    if (!hasOverflowingRow()) return;

    list.classList.add("is-compact");

    if (hasOverflowingRow()) {
      list.classList.add("is-stacked");
    }
  });
}

function queueAsciiFit() {
  if (asciiFitFrame) cancelAnimationFrame(asciiFitFrame);

  asciiFitFrame = requestAnimationFrame(() => {
    asciiFitFrame = 0;
    fitAsciiArt();
    fitBannerContacts();
  });
}

function userInputHandler(e: KeyboardEvent) {
  const key = e.key;

  switch (key) {
    case "Enter":
      e.preventDefault();
      if (!shellMode.isPasswordInput) {
        enterKey();
      } else {
        passwordHandler();
      }

      scrollToBottom();
      break;
    case "Escape":
      USERINPUT.value = "";
      syncCommandInput();
      break;
    case "ArrowUp":
      arrowKeys(key);
      e.preventDefault();
      break;
    case "ArrowDown":
      arrowKeys(key);
      break;
    case "Tab":
      if (
        !e.isComposing &&
        !e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        !shellMode.isPasswordInput &&
        COMMAND_INPUT_SUGGESTION &&
        !COMMAND_INPUT_SUGGESTION.hidden &&
        autocompleteSuffix(USERINPUT.value)
      ) {
        completeCommand();
        e.preventDefault();
      }
      break;
    case "ArrowRight":
      if (
        !e.isComposing &&
        !e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        !shellMode.isPasswordInput &&
        USERINPUT.selectionStart === USERINPUT.value.length &&
        USERINPUT.selectionEnd === USERINPUT.value.length &&
        autocompleteSuffix(USERINPUT.value)
      ) {
        completeCommand();
        e.preventDefault();
      }
      break;
  }

  requestAnimationFrame(syncCommandInput);
}

function enterKey() {
  if (!mutWriteLines || !PROMPT) return;
  const resetInput = "";
  userInput = USERINPUT.value;

  HISTORY.push(userInput);
  historyIdx = HISTORY.length;

  //if clear then early return
  if (userInput === "clear") {
    commandHandler(userInput.toLowerCase().trim());
    USERINPUT.value = resetInput;
    userInput = resetInput;
    syncCommandInput();
    return;
  }

  const div = createPromptHistoryEntry({
    input: userInput,
    promptHtml: PROMPT.innerHTML,
    bareMode: shellMode.bareMode,
    createElement: () => document.createElement("div"),
  });

  if (mutWriteLines.parentNode) {
    mutWriteLines.parentNode.insertBefore(div, mutWriteLines);
  }

  /*
  if input is empty or a collection of spaces,
  just insert a prompt before #write-lines
  */
  if (userInput.trim().length !== 0) {
    commandHandler(userInput.toLowerCase().trim());
  }

  USERINPUT.value = resetInput;
  userInput = resetInput;
  syncCommandInput();
}

function completeCommand() {
  if (USERINPUT.disabled) return;
  const match = autocompleteCommand(USERINPUT.value);

  if (match) {
    USERINPUT.value = match;
    USERINPUT.focus({ preventScroll: true });
    USERINPUT.setSelectionRange(match.length, match.length);
    syncCommandInput();
  }
}

function arrowKeys(e: string) {
  switch (e) {
    case "ArrowDown":
      if (historyIdx !== HISTORY.length) {
        historyIdx += 1;
        USERINPUT.value = HISTORY[historyIdx];
        if (historyIdx === HISTORY.length) USERINPUT.value = tempInput;
        syncCommandInput();
      }
      break;
    case "ArrowUp":
      if (historyIdx === HISTORY.length) tempInput = USERINPUT.value;
      if (historyIdx !== 0) {
        historyIdx -= 1;
        USERINPUT.value = HISTORY[historyIdx];
        syncCommandInput();
      }
      break;
  }
}

function resetTerminal(onReady?: () => void) {
  setTimeout(() => {
    if (!TERMINAL || !WRITELINESCOPY) return;
    TERMINAL.innerHTML = "";
    TERMINAL.appendChild(WRITELINESCOPY);
    mutWriteLines = WRITELINESCOPY;
    onReady?.();
  });
}

function showPasswordPrompt() {
  if (!PASSWORD) return;
  shellMode = enterPasswordMode(shellMode);
  USERINPUT.disabled = true;

  if (INPUT_HIDDEN) INPUT_HIDDEN.style.display = "none";
  PASSWORD.style.display = "block";
  setTimeout(() => {
    PASSWORD_INPUT.focus();
  }, 100);
}

function createCommandContext() {
  return {
    bareMode: shellMode.bareMode,
    isSudo: shellMode.isSudo,
    username: command.username,
    repoLink: REPO_LINK,
    email: command.social.email,
    deviceInfo: getBrowserDeviceInfo(getStoredThemePreference(localStorage)),
  };
}

function handleCommandEffect(effect?: ShellEffect) {
  switch (effect?.type) {
    case "clear":
      resetTerminal(() => {
        writeLines(["<br>", ...BANNER_HINTS, "<br>"]);
      });
      break;
    case "theme":
      applyTheme(effect.preference);
      break;
    case "open":
      setTimeout(() => {
        window.open(effect.url, "_blank");
      }, 500);
      break;
    case "download": {
      const downloadLink = document.createElement("a");
      downloadLink.href = effect.url;
      downloadLink.download = effect.filename;
      downloadLink.rel = "noopener";
      document.body.appendChild(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      break;
    }
    case "mailto":
      setTimeout(() => {
        window.location.href = `mailto:${effect.email}`;
      }, 500);
      break;
    case "passwordPrompt":
      showPasswordPrompt();
      break;
    case "tutorial":
      openTutorial();
      break;
    case "enterBareMode":
      shellMode = enterBareMode(shellMode);
      resetTerminal();
      easterEggStyles();
      setTimeout(() => {
        writeLines(["What made you think that was a good idea?", "<br>"]);
      }, 200);

      setTimeout(() => {
        writeLines(["Now everything is ruined.", "<br>"]);
      }, 1200);
      break;
  }
}

function commandHandler(input: string) {
  const result = runCommand(input, createCommandContext());
  handleCommandEffect(result.effect);

  if (result.lines.length > 0) {
    writeLines(result.lines, { scrollToStart: input === "whoami" });
  }
}

function writeLines(
  message: string[],
  options: { delayMs?: number; scrollToStart?: boolean; scroll?: boolean } = {},
) {
  if (!mutWriteLines) return;
  let firstLine: HTMLElement | null = null;

  writeTranscriptLines(message, {
    target: mutWriteLines,
    createParagraph: () => document.createElement("p"),
    insertBefore: (paragraph, target) => {
      firstLine ??= paragraph;
      target.parentNode?.insertBefore(paragraph, target);
      queueAsciiFit();
    },
    scrollToBottom: () => {
      if (options.scroll === false) return;
      if (options.scrollToStart && firstLine) {
        firstLine.scrollIntoView({ block: "start" });
      } else {
        scrollToBottom();
      }
    },
    delayMs: options.delayMs,
  });
}

function revertPasswordChanges() {
  if (!INPUT_HIDDEN || !PASSWORD) return;
  PASSWORD_INPUT.value = "";
  USERINPUT.disabled = false;
  INPUT_HIDDEN.style.display = "block";
  PASSWORD.style.display = "none";
  shellMode = exitPasswordMode(shellMode);

  setTimeout(() => {
    USERINPUT.focus();
  }, 200);
}

function passwordHandler() {
  const result = submitPassword(shellMode, PASSWORD_INPUT.value, SUDO_PASSWORD);
  shellMode = result.mode;

  if (result.status === "locked") {
    if (!INPUT_HIDDEN || !mutWriteLines || !PASSWORD) return;
    writeLines([
      "<br>",
      "INCORRECT PASSWORD.",
      "PERMISSION NOT GRANTED.",
      "<br>",
    ]);
    revertPasswordChanges();
    return;
  }

  if (result.status === "granted") {
    if (!mutWriteLines || !mutWriteLines.parentNode) return;
    writeLines([
      "<br>",
      "PERMISSION GRANTED.",
      "Try <span class='command'>'rm -rf'</span>",
      "<br>",
    ]);
    revertPasswordChanges();
    return;
  }

  PASSWORD_INPUT.value = "";
}

function easterEggStyles() {
  const bars = document.getElementById("bars");
  const body = document.body;
  const main = document.getElementById("main");
  const span = document.getElementsByTagName("span");

  if (!bars) return;
  bars.innerHTML = "";
  bars.remove();

  if (main) main.style.border = "none";

  body.style.backgroundColor = "black";
  body.style.fontFamily = "VT323, monospace";
  body.style.fontSize = "20px";
  body.style.color = "white";

  for (let i = 0; i < span.length; i++) {
    span[i].style.color = "white";
  }

  USERINPUT.style.backgroundColor = "black";
  USERINPUT.style.color = "white";
  USERINPUT.style.fontFamily = "VT323, monospace";
  USERINPUT.style.fontSize = "20px";
  if (PROMPT) PROMPT.style.color = "white";
  if (ACTIVE_PROMPT) ACTIVE_PROMPT.style.color = "white";
}

const initEventListeners = () => {
  applyTheme(getStoredThemePreference(localStorage), false);

  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", () => {
      if (getStoredThemePreference(localStorage) === "system") {
        applyTheme("system", false);
      }
    });

  writeLines(runCommand("banner", createCommandContext()).lines, {
    // Touch devices start at the top so the ASCII signature is the first paint
    // instead of the tail of the hint block.
    scroll: !hasCoarsePointer(),
  });

  USERINPUT.addEventListener("keypress", userInputHandler);
  USERINPUT.addEventListener("keydown", userInputHandler);
  USERINPUT.addEventListener("input", syncCommandInput);
  PASSWORD_INPUT.addEventListener("keypress", userInputHandler);

  // Touch keyboards shrink the viewport after focus, so pull the prompt back
  // into view whenever the input gains focus or the visual viewport resizes.
  const keepPromptVisible = () => {
    if (!hasCoarsePointer() || document.activeElement !== USERINPUT) return;
    scrollToBottom();
  };
  USERINPUT.addEventListener("focus", () => requestAnimationFrame(keepPromptVisible));
  window.visualViewport?.addEventListener("resize", keepPromptVisible);

  COMMAND_INPUT_SUGGESTION?.addEventListener("pointerdown", (event) => {
    // Keep the input focused so tapping a suggestion keeps the mobile keyboard open.
    event.preventDefault();
  });
  COMMAND_INPUT_SUGGESTION?.addEventListener("click", () => {
    if (autocompleteSuffix(USERINPUT.value)) completeCommand();
  });

  // A drag that travelled is a scroll, not a request to type; only a still tap
  // summons the keyboard.
  let pressOrigin: { x: number; y: number } | null = null;
  window.addEventListener(
    "pointerdown",
    (event) => {
      pressOrigin = { x: event.clientX, y: event.clientY };
    },
    { passive: true },
  );

  window.addEventListener("click", (event) => {
    if (tutorialDialog || !(event.target instanceof Element) || event.target.closest("#tutorial")) return;
    const launcher = event.target.closest<HTMLButtonElement>("[data-open-tour]");
    if (launcher) {
      launcher.focus();
      openTutorial(launcher);
      return;
    }

    const origin = pressOrigin;
    pressOrigin = null;
    if (
      origin &&
      Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 12
    ) {
      return;
    }

    USERINPUT.focus();
  });

  const MAIN = document.getElementById("main");
  if (MAIN && "ResizeObserver" in window) {
    new ResizeObserver(queueAsciiFit).observe(MAIN);
  } else {
    window.addEventListener("resize", queueAsciiFit);
  }

  if ("fonts" in document) {
    document.fonts.ready.then(queueAsciiFit);
    document.fonts.addEventListener?.("loadingdone", queueAsciiFit);
  }

  // console.log(
  //   `%cPassword: ${command.password}`,
  //   "color: red; font-size: 20px;",
  // );
};

initEventListeners();
