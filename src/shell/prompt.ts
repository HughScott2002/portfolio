import nixosLogo from "../icons/nixos.svg?raw";
import { getDeviceLabel } from "./theme";

const deviceArtwork = {
  Windows: '<path d="M2 5l8-1v7H2zm10-1.3L22 2v9H12zM2 13h8v7l-8-1zm10 0h10v9l-10-1.7z"/>',
  Linux: '<ellipse cx="12" cy="9" rx="5.5" ry="7"/><path d="M7 9 3 18l3 1-2 3h6l2-2 2 2h6l-2-3 3-1-4-9z"/><ellipse cx="12" cy="15" rx="4" ry="5" fill="white"/><path d="m9 9 3 2 3-2-3-1z" fill="white"/><circle cx="10" cy="6.5" r="1" fill="white"/><circle cx="14" cy="6.5" r="1" fill="white"/>',
  macOS: '<rect x="2" y="3" width="20" height="14" rx="2" fill="none" stroke="black" stroke-width="2"/><path d="M10 17h4v3h4v2H6v-2h4zM7 7h2v2H7zm8 0h2v2h-2z"/><path d="M8 11q4 4 8 0" fill="none" stroke="black" stroke-width="1.5"/>',
  iOS: '<rect x="6" y="1" width="12" height="22" rx="3"/><rect x="8" y="4" width="8" height="15" rx="1" fill="white"/><circle cx="12" cy="21" r="1" fill="white"/>',
  Android: '<path d="m5 4 3 4m11-4-3 4" stroke="black" stroke-width="1.5"/><path d="M2 18a10 10 0 0 1 20 0z"/><g fill="white"><circle cx="7.5" cy="13" r="1"/><circle cx="16.5" cy="13" r="1"/></g>',
};

function deviceBadge(label: ReturnType<typeof getDeviceLabel>) {
  if (label === "Web") return label;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18">${deviceArtwork[label]}</svg>`;
  return `<img src="data:image/svg+xml,${encodeURIComponent(svg)}" alt="${label}" title="${label}">`;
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
