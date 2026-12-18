const CONTACT_CONFIG = {
  whatsappNumber: "22667600074",
  facebookUrl: "https://www.facebook.com/share/1c5vJA2J1D/",
  tiktokUrl: "https://www.tiktok.com/@jeune_scalper?_r=1&_t=ZS-9BcBW8Bxivo",
  snapchatUrl: "https://www.snapchat.com/add/htindanahire?share_id=ka2di_EqJo8&locale=fr-BF"
};

const generalWhatsAppMessage =
  "Bonjour, je souhaite échanger au sujet du trading et de l'analyse des marchés.";

function buildWhatsAppUrl(message) {
  const number = CONTACT_CONFIG.whatsappNumber.replace(/[^0-9]/g, "");
  if (!number) return "#";
  const base = `https://wa.me/${number}`;
  return `${base}?text=${encodeURIComponent(message)}`;
}

function setOptionalLink(id, url) {
  const element = document.getElementById(id);
  if (!element) return;
  element.href = url || "#";
  if (!url) {
    element.setAttribute("aria-disabled", "true");
    element.addEventListener("click", (event) => event.preventDefault());
  }
}

setOptionalLink("facebook-link", CONTACT_CONFIG.facebookUrl);
setOptionalLink("tiktok-link", CONTACT_CONFIG.tiktokUrl);
setOptionalLink("snapchat-link", CONTACT_CONFIG.snapchatUrl);

const whatsappLink = document.getElementById("whatsapp-link");
if (whatsappLink) {
  whatsappLink.href = buildWhatsAppUrl(generalWhatsAppMessage);
  whatsappLink.target = "_blank";
  whatsappLink.rel = "noopener noreferrer";
}

const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");

if (navToggle && navMenu) {
  function closeMenu() {
    navToggle.classList.remove("open");
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Ouvrir le menu");
  }

  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (!navMenu.contains(event.target) && !navToggle.contains(event.target)) {
      closeMenu();
    }
  });

  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...navMenu.querySelectorAll("a")];
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: "-35% 0px -55%", threshold: 0 });

  sections.forEach((section) => sectionObserver.observe(section));
}

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

function observeStaggeredChildren(container, selector) {
  [...container.children]
    .filter((element) => element.matches(selector))
    .forEach((element, index) => {
      element.classList.add("reveal");
      element.style.setProperty("--reveal-delay", `${Math.min(index * 70, 350)}ms`);
      revealObserver.observe(element);
    });
}

document.querySelectorAll(".gallery, .social-grid, .analysis-fields").forEach((container) => {
  const childSelector = container.matches(".gallery")
    ? ".gallery-item"
    : container.matches(".social-grid")
      ? ".social-card"
      : "label";
  observeStaggeredChildren(container, childSelector);
});

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxClose = document.querySelector(".lightbox-close");

if (lightbox && lightboxImage && lightboxClose) {
  document.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => {
      lightboxImage.src = item.dataset.src;
      lightboxImage.alt = item.dataset.alt;
      if (typeof lightbox.showModal === "function") {
        lightbox.showModal();
      } else {
        lightbox.setAttribute("open", "");
      }
    });
  });

  function closeLightbox() {
    if (typeof lightbox.close === "function") {
      lightbox.close();
    } else {
      lightbox.removeAttribute("open");
    }
  }

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
}

if (document.getElementById("tradingview-chart")) {
const chartContainer = document.getElementById("tradingview-chart");
const analysisWorkspace = document.querySelector(".analysis-workspace");
const fullscreenButton = document.getElementById("chart-fullscreen");
const fullscreenMessage = document.getElementById("chart-fullscreen-message");
const symbolSearch = document.getElementById("symbol-search");
const activeSymbol = document.getElementById("active-symbol");
const timeframeButtons = [...document.querySelectorAll("[data-timeframe]")];
const indicatorSelect = document.getElementById("indicator-select");
const analysisForm = document.getElementById("analysis-form");
const analysisMessage = document.getElementById("analysis-message");
const historyList = document.getElementById("analysis-history-list");
const ANALYSIS_STORAGE_KEY = "portfolio-market-analyses-v1";
const CHART_STORAGE_KEY = "portfolio-market-chart-v1";
const ANALYSIS_DRAFT_STORAGE_KEY = "portfolio-market-analysis-draft-v1";
const timeframeLabels = {
  "1": "M1", "5": "M5", "15": "M15", "30": "M30",
  "60": "H1", "240": "H4", D: "D1", W: "W1", M: "MN"
};
const commonSymbols = {
  XAUUSD: "OANDA:XAUUSD",
  EURUSD: "FX:EURUSD",
  GBPUSD: "FX:GBPUSD",
  USDJPY: "FX:USDJPY",
  BTCUSD: "BINANCE:BTCUSDT",
  BTCUSDT: "BINANCE:BTCUSDT",
  NAS100: "CAPITALCOM:US100",
  US30: "CAPITALCOM:US30"
};
let chartSymbol = "OANDA:XAUUSD";
let chartTimeframe = "D";
let chartStudies = [];
let analyses = [];
let storageAvailable = true;
const trendLabels = { Bullish: "Haussière", Bearish: "Baissière", Neutral: "Neutre" };
const statusLabels = {
  Active: "Active",
  Validated: "Validée",
  Invalidated: "Invalidée",
  Archived: "Archivée"
};

function readJsonStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    return fallback;
  }
}

function saveJsonStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function persistChartState() {
  try {
    saveJsonStorage(CHART_STORAGE_KEY, {
      symbol: chartSymbol,
      timeframe: chartTimeframe,
      studies: chartStudies
    });
  } catch (error) {
    showAnalysisMessage("Impossible d'enregistrer la configuration du graphique dans ce navigateur.", true);
  }
}

function persistAnalysisDraft() {
  if (!analysisForm) return;
  try {
    const draft = Object.fromEntries(new FormData(analysisForm).entries());
    draft.editingId = document.getElementById("analysis-id").value;
    saveJsonStorage(ANALYSIS_DRAFT_STORAGE_KEY, draft);
  } catch (error) {
    showAnalysisMessage("Impossible d'enregistrer le brouillon de l'analyse.", true);
  }
}

function showAnalysisMessage(message, isError) {
  analysisMessage.textContent = message;
  analysisMessage.classList.toggle("error", Boolean(isError));
}

function renderTradingViewChart() {
  chartContainer.replaceChildren();
  const widget = document.createElement("div");
  widget.className = "tradingview-widget-container__widget";
  chartContainer.appendChild(widget);

  const script = document.createElement("script");
  script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
  script.async = true;
  script.textContent = JSON.stringify({
    autosize: true,
    symbol: chartSymbol,
    interval: chartTimeframe,
    timezone: "Etc/UTC",
    theme: "dark",
    style: "1",
    locale: "fr",
    allow_symbol_change: true,
    hide_side_toolbar: false,
    withdateranges: true,
    details: false,
    hotlist: false,
    calendar: false,
    studies: chartStudies,
    support_host: "https://www.tradingview.com"
  });
  chartContainer.appendChild(script);
  activeSymbol.textContent = chartSymbol;
  symbolSearch.value = chartSymbol;
  timeframeButtons.forEach((button) => {
    button.classList.toggle("selected", button.dataset.timeframe === chartTimeframe);
  });
  persistChartState();
}

function resolveSymbol(value) {
  const requested = value.trim().toUpperCase();
  if (!requested) return "";
  if (commonSymbols[requested]) return commonSymbols[requested];
  return requested;
}

function loadRequestedSymbol() {
  const requested = resolveSymbol(symbolSearch.value);
  if (!requested) {
    showAnalysisMessage("Saisissez le symbole d'un marché à charger.", true);
    return;
  }
  chartSymbol = requested;
  renderTradingViewChart();
  persistChartState();
  showAnalysisMessage("", false);
}

document.getElementById("load-symbol").addEventListener("click", loadRequestedSymbol);
symbolSearch.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    loadRequestedSymbol();
  }
});

timeframeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    chartTimeframe = button.dataset.timeframe;
    renderTradingViewChart();
    persistChartState();
  });
});

document.getElementById("add-indicator").addEventListener("click", () => {
  chartStudies = indicatorSelect.value ? [indicatorSelect.value] : [];
  renderTradingViewChart();
  persistChartState();
});

function updateChartFullscreenState() {
  const isFullscreen = document.fullscreenElement === analysisWorkspace;
  fullscreenButton.textContent = isFullscreen ? "Quitter le plein écran" : "Plein écran";
  fullscreenButton.setAttribute("aria-label", isFullscreen
    ? "Quitter le plein écran"
    : "Afficher le graphique en plein écran");
  fullscreenButton.setAttribute("aria-pressed", String(isFullscreen));
  fullscreenMessage.textContent = "";
}

fullscreenButton.addEventListener("click", async () => {
  fullscreenMessage.textContent = "";
  try {
    if (document.fullscreenElement === analysisWorkspace) {
      await document.exitFullscreen();
    } else if (analysisWorkspace.requestFullscreen) {
      await analysisWorkspace.requestFullscreen();
    } else {
      fullscreenMessage.textContent = "Le plein écran n'est pas pris en charge par ce navigateur.";
    }
  } catch (error) {
    fullscreenMessage.textContent = `Impossible de modifier l'affichage plein écran : ${error.message}`;
  }
});

document.addEventListener("fullscreenchange", updateChartFullscreenState);

function readStoredAnalyses() {
  const stored = localStorage.getItem(ANALYSIS_STORAGE_KEY);
  if (!stored) return [];
  const parsed = JSON.parse(stored);
  if (!Array.isArray(parsed)) throw new Error("Stored analysis data is invalid.");
  return parsed;
}

function persistAnalyses() {
  localStorage.setItem(ANALYSIS_STORAGE_KEY, JSON.stringify(analyses));
}

function createHistoryField(label, value) {
  const paragraph = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = `${label}: `;
  paragraph.append(strong, document.createTextNode(value || "—"));
  return paragraph;
}

function renderAnalysisHistory() {
  const search = document.getElementById("history-search").value.trim().toLowerCase();
  const date = document.getElementById("history-date").value;
  const status = document.getElementById("history-status").value;
  const matching = analyses.filter((analysis) => {
    const matchesAsset = analysis.asset.toLowerCase().includes(search);
    const matchesDate = !date || analysis.createdAt.slice(0, 10) === date;
    const matchesStatus = !status || analysis.status === status;
    return matchesAsset && matchesDate && matchesStatus;
  });

  historyList.querySelectorAll(".history-card").forEach((card) => revealObserver.unobserve(card));
  historyList.replaceChildren();
  if (!matching.length) {
    const empty = document.createElement("p");
    empty.className = "history-empty";
    empty.textContent = analyses.length
      ? "Aucune analyse ne correspond à ces filtres."
      : "Aucune analyse enregistrée pour le moment.";
    historyList.appendChild(empty);
    return;
  }

  matching.sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt));
  matching.forEach((analysis) => {
    const card = document.createElement("article");
    card.className = "history-card";

    const heading = document.createElement("div");
    heading.className = "history-card-heading";
    const title = document.createElement("div");
    const asset = document.createElement("h4");
    asset.textContent = analysis.asset;
    const created = document.createElement("p");
    created.textContent = new Date(analysis.createdAt).toLocaleString("fr-FR");
    title.append(asset, created);

    const summary = document.createElement("p");
    summary.className = "history-summary";
    summary.textContent = `${analysis.timeframe} · ${trendLabels[analysis.trend] || analysis.trend}`;

    const statusSelect = document.createElement("select");
    statusSelect.className = "history-status-select";
    statusSelect.setAttribute("aria-label", `Statut pour ${analysis.asset}`);
    ["Active", "Validated", "Invalidated", "Archived"].forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = statusLabels[value];
      option.selected = analysis.status === value;
      statusSelect.appendChild(option);
    });
    statusSelect.addEventListener("change", () => updateAnalysisStatus(analysis.id, statusSelect.value));
    heading.append(title, summary, statusSelect);

    const details = document.createElement("details");
    details.className = "history-details";
    const summaryToggle = document.createElement("summary");
    summaryToggle.textContent = "Voir les détails de l'analyse";
    details.appendChild(summaryToggle);
    [
      ["Structure du marché", analysis.structure],
      ["Zone d'intérêt", analysis.zone],
      ["Scénario haussier", analysis.bullish],
      ["Scénario baissier", analysis.bearish],
      ["Prix d'entrée", analysis.entry],
      ["Stop loss", analysis.stopLoss],
      ["Take profit", analysis.takeProfit],
      ["Risque/rendement", analysis.riskReward],
      ["Notes personnelles", analysis.notes]
    ].forEach(([label, value]) => details.appendChild(createHistoryField(label, value)));
    const snapshotNote = document.createElement("p");
    snapshotNote.className = "snapshot-note";
    snapshotNote.textContent = "La capture et les dessins TradingView ne sont pas disponibles dans ce widget intégré.";
    details.appendChild(snapshotNote);

    const actions = document.createElement("div");
    actions.className = "history-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Modifier";
    edit.addEventListener("click", () => editAnalysis(analysis));
    const archive = document.createElement("button");
    archive.type = "button";
    archive.textContent = "Archiver";
    archive.disabled = analysis.status === "Archived";
    archive.addEventListener("click", () => updateAnalysisStatus(analysis.id, "Archived"));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Supprimer";
    remove.addEventListener("click", () => deleteAnalysis(analysis.id));
    actions.append(edit, archive, remove);

    card.append(heading, details, actions);
    historyList.appendChild(card);
  });
  observeStaggeredChildren(historyList, ".history-card");
}

function updateAnalysisStatus(id, status) {
  const previous = analyses;
  analyses = analyses.map((analysis) => analysis.id === id ? { ...analysis, status } : analysis);
  try {
    persistAnalyses();
    renderAnalysisHistory();
  } catch (error) {
    analyses = previous;
    renderAnalysisHistory();
    showAnalysisMessage(`Impossible d'enregistrer le statut : ${error.message}`, true);
  }
}

function deleteAnalysis(id) {
  if (!window.confirm("Supprimer définitivement cette analyse de ce navigateur ?")) return;
  const previous = analyses;
  analyses = analyses.filter((analysis) => analysis.id !== id);
  try {
    persistAnalyses();
    renderAnalysisHistory();
  } catch (error) {
    analyses = previous;
    showAnalysisMessage(`Impossible de supprimer l'analyse : ${error.message}`, true);
  }
}

function editAnalysis(analysis) {
  analysisForm.reset();
  Object.entries(analysis.fields).forEach(([name, value]) => {
    const field = analysisForm.elements.namedItem(name);
    if (field) field.value = value;
  });
  document.getElementById("analysis-id").value = analysis.id;
  document.getElementById("analysis-asset").value = analysis.asset;
  document.getElementById("cancel-edit").hidden = false;
  document.getElementById("analysis-form-title").textContent = "Modifier l'analyse de marché";
  persistAnalysisDraft();
  analysisForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetAnalysisForm() {
  analysisForm.reset();
  document.getElementById("analysis-id").value = "";
  document.getElementById("analysis-asset").value = chartSymbol.split(":").pop();
  document.getElementById("cancel-edit").hidden = true;
  document.getElementById("analysis-form-title").textContent = "Mon analyse de marché";
  try {
    localStorage.removeItem(ANALYSIS_DRAFT_STORAGE_KEY);
  } catch (error) {
    showAnalysisMessage("Impossible d'effacer le brouillon enregistré.", true);
  }
}

analysisForm.addEventListener("input", persistAnalysisDraft);
analysisForm.addEventListener("change", persistAnalysisDraft);
window.addEventListener("beforeunload", persistAnalysisDraft);

analysisForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!storageAvailable) {
    showAnalysisMessage("Le stockage des analyses est indisponible dans ce navigateur.", true);
    return;
  }
  const formData = new FormData(analysisForm);
  const fields = Object.fromEntries(formData.entries());
  const id = document.getElementById("analysis-id").value;
  const existing = analyses.find((analysis) => analysis.id === id);
  const analysis = {
    id: id || (window.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`),
    asset: fields.asset.trim(),
    trend: fields.trend,
    timeframe: fields.timeframe,
    status: existing ? existing.status : "Active",
    createdAt: existing ? existing.createdAt : new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    fields
  };
  const previous = analyses;
  try {
    analyses = existing
      ? analyses.map((item) => item.id === id ? analysis : item)
      : [analysis, ...analyses];
    persistAnalyses();
    renderAnalysisHistory();
    resetAnalysisForm();
    showAnalysisMessage("Analyse enregistrée dans ce navigateur.", false);
  } catch (error) {
    analyses = previous;
    showAnalysisMessage(`Impossible d'enregistrer l'analyse : ${error.message}`, true);
  }
});

document.getElementById("cancel-edit").addEventListener("click", resetAnalysisForm);
["history-search", "history-date", "history-status"].forEach((id) => {
  const filter = document.getElementById(id);
  filter.addEventListener("input", renderAnalysisHistory);
  filter.addEventListener("change", renderAnalysisHistory);
});

try {
  analyses = readStoredAnalyses();
} catch (error) {
  storageAvailable = false;
  showAnalysisMessage(`Impossible de charger les analyses enregistrées : ${error.message}`, true);
  analysisForm.querySelector('button[type="submit"]').disabled = true;
}

const savedChartState = readJsonStorage(CHART_STORAGE_KEY, null);
if (savedChartState && typeof savedChartState === "object") {
  if (typeof savedChartState.symbol === "string" && savedChartState.symbol.trim()) {
    chartSymbol = savedChartState.symbol;
  }
  if (typeof savedChartState.timeframe === "string") {
    chartTimeframe = savedChartState.timeframe;
  }
  if (Array.isArray(savedChartState.studies)) {
    chartStudies = savedChartState.studies;
  }
  if (chartStudies.length) {
    indicatorSelect.value = chartStudies[0];
  }
}

const savedDraft = readJsonStorage(ANALYSIS_DRAFT_STORAGE_KEY, null);
if (savedDraft && typeof savedDraft === "object") {
  const editingId = savedDraft.editingId || "";
  delete savedDraft.editingId;
  Object.entries(savedDraft).forEach(([name, value]) => {
    const field = analysisForm.elements.namedItem(name);
    if (field) field.value = value;
  });
  if (editingId) {
    document.getElementById("analysis-id").value = editingId;
    document.getElementById("cancel-edit").hidden = false;
    document.getElementById("analysis-form-title").textContent = "Modifier l'analyse de marché";
  }
} else {
  document.getElementById("analysis-asset").value = chartSymbol.split(":").pop();
}

renderTradingViewChart();
renderAnalysisHistory();
}
