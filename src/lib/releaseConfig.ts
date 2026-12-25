function cleanHttpsUrl(raw: string | undefined): string {
  const value = (raw ?? "").trim().replace(/\/+$/, "");
  return /^https:\/\/[^\s]+$/.test(value) ? value : "";
}

const downloadBaseUrl = cleanHttpsUrl(import.meta.env.VITE_DOWNLOAD_BASE_URL);
const releaseVersion = ((import.meta.env.VITE_RELEASE_VERSION ?? "4.0.0").trim() || "4.0.0").replace(/^v/i, "");
const buyoutUrl = cleanHttpsUrl(import.meta.env.VITE_BUYOUT_URL);

export interface ReleaseArtifact {
  id: "mac-arm64" | "mac-x64" | "win-x64";
  label: string;
  req: string;
  filename: string;
  size: string;
  downloadUrl: string;
  sha256: string;
  cmd: string;
}

export const RELEASE_VERSION = releaseVersion;
export const HAS_LIVE_DOWNLOADS = Boolean(downloadBaseUrl);
export const BUYOUT_URL = buyoutUrl;

const macArmFile = `NutriLint-${releaseVersion}-aarch64.dmg`;
const macX64File = `NutriLint-${releaseVersion}-x64.dmg`;
const winX64File = `NutriLint_${releaseVersion}_x64-setup.exe`;

export const RELEASE_ARTIFACTS: ReleaseArtifact[] = [
  {
    id: "mac-arm64",
    label: "macOS（Apple Silicon · M1–M4）",
    req: "macOS 13.0+ · 苹果公证签名 · 离线开箱即用",
    filename: macArmFile,
    size: "约 38 MB",
    downloadUrl: downloadBaseUrl ? `${downloadBaseUrl}/${macArmFile}` : "",
    sha256: (import.meta.env.VITE_SHA256_MAC_ARM64 ?? "").trim(),
    cmd: `shasum -a 256 ~/Downloads/${macArmFile}`,
  },
  {
    id: "mac-x64",
    label: "macOS（Intel 芯片）",
    req: "macOS 13.0+ · 苹果公证签名 · 离线开箱即用",
    filename: macX64File,
    size: "约 40 MB",
    downloadUrl: downloadBaseUrl ? `${downloadBaseUrl}/${macX64File}` : "",
    sha256: (import.meta.env.VITE_SHA256_MAC_X64 ?? "").trim(),
    cmd: `shasum -a 256 ~/Downloads/${macX64File}`,
  },
  {
    id: "win-x64",
    label: "Windows（64 位安装包）",
    req: "Windows 10 / 11 (x64) · 代码签名 · 离线开箱即用",
    filename: winX64File,
    size: "约 34 MB",
    downloadUrl: downloadBaseUrl ? `${downloadBaseUrl}/${winX64File}` : "",
    sha256: (import.meta.env.VITE_SHA256_WIN_X64 ?? "").trim(),
    cmd: `certutil -hashfile "%USERPROFILE%\\Downloads\\${winX64File}" SHA256`,
  },
];
