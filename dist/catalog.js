import { readRelease } from "./release.js?v=linux-1";

const statusText = document.querySelector("#status");
const packages = document.querySelector("#packages");
const summary = document.querySelector("#release-summary");
const version = document.querySelector("#release-version");
const highlights = document.querySelector("#release-highlights");
const sizeFormat = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 2 });
const notes = document.querySelector("#notes-text");
const retry = document.querySelector("#retry");

function element(tag, content) {
  const node = document.createElement(tag);
  node.textContent = content;
  return node;
}

function packageCard(file) {
  const size = sizeFormat.format(file.bytes / 1e6) + " MB";
  const link = element("a", "Descargar · " + size);
  link.className = "button";
  link.href = file.url;
  link.setAttribute("aria-label", "Descargar " + file.label + " · " + size);
  const details = document.createElement("details");
  details.append(element("summary", "Ver SHA-256"), element("code", file.sha256));
  const card = document.createElement("article");
  card.append(element("h3", file.label), link, details);
  return card;
}

function renderRelease(release) {
  if (!release) {
    statusText.textContent = "Todavía no hay descargas publicadas.";
    notes.textContent = "Aquí aparecerán las notas de la primera versión.";
    return;
  }

  const cards = release.files.map(packageCard);
  const changes = release.version === "1.0.4" &&
    release.notes === "Actualización Beta 1.4 con mejoras de rendimiento, nuevo instalador x86 verificado para Windows 7/8/10, integración con dc.wowleito.fun y soporte de OptiFine."
    ? [
        "Mejoras de rendimiento en el launcher.",
        "Nuevo instalador x86 para Windows 7, 8 y 10.",
        "Acceso al Discord de WowLeito.",
        "Soporte para OptiFine.",
      ]
    : [];

  packages.replaceChildren(...cards);
  statusText.textContent = "Versión " + release.version + " disponible";
  statusText.classList.add("release-ready");
  version.textContent = "Versión " + release.version;
  highlights.replaceChildren(...changes.map(change => element("li", change)));
  highlights.hidden = changes.length === 0;
  notes.hidden = changes.length > 0;
  notes.textContent = release.notes || "Esta versión se publicó sin notas.";
  summary.hidden = false;
}

async function loadRelease() {
  retry.hidden = true;
  statusText.textContent = "Consultando la última versión…";
  notes.textContent = "Consultando las notas de la versión…";
  try {
    renderRelease(await readRelease());
  } catch {
    packages.replaceChildren();
    summary.hidden = true;
    statusText.classList.remove("release-ready");
    statusText.textContent = "No se pudo cargar el catálogo de descargas.";
    notes.hidden = false;
    notes.textContent = "Las notas estarán disponibles cuando vuelva a cargar el catálogo.";
    retry.hidden = false;
  }
}

retry.addEventListener("click", loadRelease);
loadRelease();
