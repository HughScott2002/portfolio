# Contact icons

- `github.svg`: [Primer Octicons, mark-github-16](https://github.com/primer/octicons/blob/main/icons/mark-github-16.svg), covered by `Octicons-LICENSE.txt`.
- `hugging-face.svg`: [official Hugging Face brand assets](https://huggingface.co/brand), downloaded from `https://huggingface.co/front/assets/huggingface_logo-noborder.svg`. The SVG uses its original colors with a responsive viewBox.
- `nixos.svg`: official NixOS mark (solo version, `viewBox 0 0 128 128`), inlined in `index.html` and `src/shell/prompt.ts` via `?raw`.
- Email and LinkedIn icons are defined directly in `src/shell/icons.ts`.

SVGs are embedded in the page and hidden from assistive technology because each icon has an adjacent text label.

## Prompt OS badges (`public/os/`)

- `tux.png`: [Tux from the Linux Kernel Archives](https://www.kernel.org/theme/images/logos/tux.png), artwork by Larry Ewing. Kept in the project's published PNG format.
- `windows.svg`: Windows glyph from [Microsoft's Visual Studio Code download page](https://code.visualstudio.com/download), `#dl-win-name`.
- `apple.svg`: Apple logo from [Apple's home page](https://www.apple.com/), `.globalnav-link-apple`. Used for macOS and iOS, with the platform name as alternative text.
- `android.svg`: Android robot from the [Android Developers](https://developer.android.com/) SVG favicon. The Android robot is reproduced from work created and shared by Google and used according to terms described in the [Creative Commons 3.0 Attribution License](https://creativecommons.org/licenses/by/3.0/).
