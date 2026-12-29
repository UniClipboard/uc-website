// Keep in sync with the app's README and CLI guide. The GUI Cask and CLI
// Formula share a name, and the default Nix package depends on the host OS.
export const installCommands = {
  mac: {
    Homebrew: "brew install --cask uniclipboard",
  },
  win: {
    WinGet: "winget install UniClipboard.UniClipboard",
    Scoop: "scoop bucket add extras\nscoop install uniclipboard",
    Chocolatey: "choco install uniclipboard",
  },
  linux: {
    Snap: "sudo snap install uniclipboard",
    AUR: "yay -S uniclipboard-official-bin",
    COPR: "sudo dnf copr enable mkdir700/uniclipboard && sudo dnf install uniclipboard",
    Nix: "nix profile install github:UniClipboard/UniClipboard",
  },
  cli: {
    npm: "npm install -g @uniclipboard/cli",
    Homebrew: "brew install --formula UniClipboard/tap/uniclipboard",
    Nix: "nix profile install github:UniClipboard/UniClipboard#unic",
  },
} as const;
