export const releaseOrigin = "https://actualizaciones.wowleito.fun";
const labels = {
  "x64-setup": "Windows x64 · Instalador",
  "x64-portable": "Windows x64 · Portátil",
  "x86-setup": "Windows x86 · Instalador",
  "x86-portable": "Windows x86 · Portátil",
  "linux-portable": "Linux x64 · Portátil",
  "linux-appimage": "Linux x64 · AppImage",
  source: "Código fuente",
};

export function parseRelease(release) {
  if (!Array.isArray(release?.files)) throw new Error("Manifiesto inválido");
  if (release.version === null && !release.files.length) return null;
  if (typeof release.version !== "string" || !/^\d+\.\d+\.\d+(?:-[\w.]+)?$/.test(release.version)) {
    throw new Error("Versión inválida");
  }

  const prefix = "/releases/" + release.version + "/";
  const files = [];
  for (const file of release.files) {
    if (!file || typeof file.type !== "string" || !Object.hasOwn(labels, file.type) ||
        typeof file.sha256 !== "string" || !/^[a-f0-9]{64}$/i.test(file.sha256) ||
        !Number.isSafeInteger(file.bytes) || file.bytes <= 0 || typeof file.url !== "string") continue;

    let url;
    try { url = new URL(file.url); } catch { continue; }
    if (url.origin !== releaseOrigin || url.username || url.password ||
        !url.pathname.startsWith(prefix) || url.pathname.length === prefix.length ||
        /%2f|%5c/i.test(url.pathname)) continue;
    files.push({ label: labels[file.type], url: url.href, bytes: file.bytes, sha256: file.sha256 });
  }
  if (!files.length) throw new Error("Sin paquetes válidos");
  return {
    version: release.version,
    files,
    notes: typeof release.notes === "string" ? release.notes.replace(": Soporte completo para Android arm64-v8a con Minecraft Java y acceso directo a Bedrock, nuevo soporte", ": Nuevo soporte").trim() : "",
  };
}

export async function readRelease() {
  const response = await fetch(releaseOrigin + "/version.json", {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Manifiesto no disponible");
  return parseRelease(await response.json());
}
