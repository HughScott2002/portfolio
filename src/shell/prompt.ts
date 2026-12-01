import nixosLogo from "../icons/nixos.svg?raw";
import { getDeviceLabel } from "./theme";

const deviceArtwork = {
  Windows: "windows.svg",
  Linux: "tux.png",
  macOS: "apple.svg",
  iOS: "apple.svg",
  Android: "android.svg",
};

function deviceBadge(label: ReturnType<typeof getDeviceLabel>) {
  if (label === "Web") return label;
  return `<img src="/os/${deviceArtwork[label]}" height="22" alt="${label}" title="${label}">`;
}

function nixosLogoHtml(extraClass = "") {
  const className = `nixos-logo${extraClass ? ` ${extraClass}` : ""}`;
  const svg = nixosLogo.replace("<svg ", `<svg aria-hidden="true" `);
  return `
                <span class="${className}" aria-label="NixOS" role="img">${svg}</span>`;
}

function commandInputHtml() {
  return `
	              <span class="command-input-wrap">
	                <span id="command-input-mirror" class="command-input-mirror" aria-hidden="true"></span>
	                <span class="command-input-cursor" aria-hidden="true"></span>
	                <button id="command-input-suggestion" class="command-input-suggestion" type="button" hidden></button>
	                <input id="user-input" type="text" enterkeyhint="Enter" spellcheck="false" autocapitalize="none"
	                  autocomplete="off" aria-label="Terminal command" />
	              </span>`;
}

export function createPromptHtml(options: { active?: boolean; device?: ReturnType<typeof getDeviceLabel> } = {}) {
  return `<div class="prompt-line prompt-line-top">
            <span class="prompt-corner">╭─</span>
            <span class="prompt-segments">
              <span class="prompt-block prompt-logo-block" aria-label="NixOS" role="img">${nixosLogoHtml("prompt-logo")}
              </span>
              <span class="prompt-block prompt-user">hugh</span>
              <span class="prompt-block prompt-path">~/portfolio</span>
              <span class="prompt-block prompt-device">${deviceBadge(options.device ?? "Web")}</span>
              <span class="prompt-block prompt-theme">system</span>
            </span>
          </div>
          <div class="prompt-line prompt-line-bottom">
            <span class="prompt-corner">╰─</span><span class="prompt-chevron">❯</span>${options.active ? commandInputHtml() : ""}
          </div>`;
}

export function renderPromptUi(options: {
  promptTemplate: HTMLElement;
  activePrompt: HTMLElement;
}) {
  const device = getDeviceLabel();
  options.promptTemplate.innerHTML = createPromptHtml({ device });
  options.activePrompt.innerHTML = createPromptHtml({ active: true, device });
}
