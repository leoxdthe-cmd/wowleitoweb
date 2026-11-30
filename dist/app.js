import { readRelease } from "./release.js";

const statusText = document.querySelector("#status");
const packages = document.querySelector("#packages");
const notes = document.querySelector("#notes-text");
const retry = document.querySelector("#retry");

function element(tag, content) {
  const node = document.createElement(tag);
  node.textContent = content;
  return node;
}

function packageCard(file) {
  const size = new Intl.NumberFormat("es-MX", { style: "unit", unit: "megabyte", maximumFractionDigits: 2 })
    .format(file.bytes / 1e6);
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

async function loadRelease() {
  retry.hidden = true;
  packages.replaceChildren();
  statusText.textContent = "Consultando la última versión…";
  notes.textContent = "Aquí aparecerán las notas de la versión publicada.";
  try {
    const release = await readRelease();
    if (!release) {
      statusText.textContent = "Todavía no hay descargas publicadas.";
      return;
    }
    packages.replaceChildren(...release.files.map(packageCard));
    statusText.textContent = "Última versión · " + release.version;
    notes.textContent = release.notes || "Esta versión se publicó sin notas.";
  } catch {
    statusText.textContent = "Las descargas no están disponibles en este momento.";
    retry.hidden = false;
  }
}

retry.addEventListener("click", loadRelease);
loadRelease();
