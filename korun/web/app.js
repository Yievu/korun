"use strict";

const copy = {
  tr: {
    title: "Güvenle ara.",
    hero: "Güvenle",
    heroEmphasis: "ara.",
    home: "Ana sayfa",
    about: "Nasıl çalışır?",
    language: "Dil, Türkçe",
    languageOptions: "Arayüz dili",
    searchLabel: "Web araması veya bağlantı",
    searchPlaceholder: "Web’de ara veya bir bağlantı yapıştır",
    shortPlaceholder: "Ara veya adres yapıştır",
    search: "Ara",
    clear: "Arama kutusunu temizle",
    close: "Kapat",
    privacy: "Arama geçmişin kaydedilmez",
    aboutChecks: "Bir bağlantı yapıştırdığında veya arama yaptığında alan adlarını bu uygulamadaki kurum kataloğuyla kontrol ederiz. Resmî alan adı etiketi yalnızca katalog eşleşmesini gösterir.",
    aboutProvider: "Web aramalarında SearXNG, sorgunu seçili dış arama sağlayıcılarına iletir. Bağlantı kontrolü uygulamanın çalıştığı sunucuda yapılır.",
    aboutPrivacy: "Arama geçmişin kaydedilmez. Bir arama sonucunun sitesine ancak sen bağlantıya tıkladığında gidilir.",
    demoAction: "Örnek aramayı gör",
    demoNote: "Çevrimdışı örnek",
    demoQuery: "e-Devlet giriş",
    demoInfo: "Üç örnek, alan adı etiketlerinin nasıl çalıştığını gösterir.",
    demoTitles: ["e-Devlet Kapısı", "e-Devlet giriş sayfası", "Vatandaş rehberi"],
    searchResults: "Arama sonuçları",
    searchCount: (count) => `${count} sonuç`,
    analyzeResults: "Bağlantı kontrolü",
    loadingSearch: "Web’de aranıyor…",
    loadingAnalysis: "Bağlantı kontrol ediliyor…",
    emptyTitle: "Sonuç bulunamadı",
    emptyBody: "Farklı bir kelimeyle veya daha kısa bir sorguyla tekrar dene.",
    errorTitle: "Arama tamamlanamadı",
    analysisErrorTitle: "Kontrol yapılamadı",
    errors: {
      invalid_url: "http:// veya https:// ile başlayan geçerli bir adres gir.",
      invalid_request: "Sorgunu kontrol edip tekrar dene. Arama metni en fazla 300 karakter olabilir.",
      analysis_unavailable: "Bağlantı kontrolü şu anda kullanılamıyor.",
      search_unavailable: "Arama sağlayıcısına ulaşılamadı.",
      search_timeout: "Arama sağlayıcısı zamanında yanıt vermedi.",
      timeout: "İstek zamanında tamamlanamadı.",
      connection: "Sunucuya ulaşılamadı.",
    },
    offlineTitle: "Canlı arama çevrimdışı",
    offlineBody: "Bu önizlemede canlı arama ve bağlantı kontrolü kullanılamıyor. Örnek aramayı çevrimdışı inceleyebilirsin.",
    retry: "Tekrar dene",
    editSearch: "Sorguyu düzenle",
    enterQuery: "Bir arama yaz veya bağlantı yapıştır.",
    why: "Neden?",
    source: "Resmî kaynak",
    verified: "Son doğrulama",
    statuses: {
      official: "Resmî alan adı",
      suspicious: "Şüpheli",
      unknown: "Bilinmiyor",
      error: "Kontrol yapılamadı",
    },
    officialMatch: (organization) => `Adres, katalogdaki ${organization} kaydıyla eşleşiyor.`,
    actualDomain: "Asıl alan adı",
    reasons: {
      catalog_exact_host: "Adres, kurum kataloğundaki onaylı bir kayıtla eşleşiyor.",
      brand_in_subdomain: "Adresin başında kurumun adı geçiyor.",
      lookalike_domain: "Alan adının yazımı bir kurumun alan adına benziyor.",
      not_in_catalog: "Bu adres hakkında yeterli bilgimiz yok.",
      analysis_unavailable: "Alan adı kontrolü tamamlanamadı.",
    },
    rules: {
      catalog_exact_host: "Tam adres, kurum için açıkça onaylanmış adreslerle karşılaştırıldı. Bu eşleşme yalnızca alan adını kapsar.",
      brand_in_subdomain: "Kurumun adresi farklı bir alan adının alt alanında yer alıyor.",
      lookalike_domain: "Alan adı, benzer yazım veya birbirine benzeyen karakterler nedeniyle kurum kataloğundaki bir kayda benziyor.",
      not_in_catalog: "Kurum kataloğunda veya benzerlik kurallarında bu adresle eşleşme bulunamadı.",
      analysis_unavailable: "Bu adres için alan adı bilgisine dayanarak bir değerlendirme yapılamadı.",
    },
  },
  en: {
    title: "Search safely.",
    hero: "Search",
    heroEmphasis: "safely.",
    home: "Home",
    about: "How it works",
    language: "Language, English",
    languageOptions: "Interface language",
    searchLabel: "Web search or link",
    searchPlaceholder: "Search the web or paste a link",
    shortPlaceholder: "Search or paste a link",
    search: "Search",
    clear: "Clear the search box",
    close: "Close",
    privacy: "Your search history isn’t saved",
    aboutChecks: "When you paste a link or run a search, we check domain names against this app’s catalog of organizations. The Official domain label indicates a catalog match only.",
    aboutProvider: "For web searches, SearXNG sends your query to selected external search providers. Link checks run on the server hosting this app.",
    aboutPrivacy: "Your search history isn’t saved. A result’s website is visited only when you click its link.",
    demoAction: "See an example search",
    demoNote: "Offline example",
    demoQuery: "e-Devlet login",
    demoInfo: "Three examples show how domain labels work.",
    demoTitles: ["e-Devlet Gateway", "e-Devlet login page", "Citizen’s guide"],
    searchResults: "Search results",
    searchCount: (count) => count === 1 ? "1 result" : `${count} results`,
    analyzeResults: "Link check",
    loadingSearch: "Searching the web…",
    loadingAnalysis: "Checking the link…",
    emptyTitle: "No results found",
    emptyBody: "Try another word or a shorter search.",
    errorTitle: "Search couldn’t be completed",
    analysisErrorTitle: "Check unavailable",
    errors: {
      invalid_url: "Enter a valid address starting with http:// or https://.",
      invalid_request: "Check your query and try again. Search text can contain up to 300 characters.",
      analysis_unavailable: "Link checking is temporarily unavailable.",
      search_unavailable: "The search provider couldn’t be reached.",
      search_timeout: "The search provider didn’t respond in time.",
      timeout: "The request didn’t finish in time.",
      connection: "The server couldn’t be reached.",
    },
    offlineTitle: "Live search is offline",
    offlineBody: "Live search and link checking are unavailable in this preview. You can explore the example search offline.",
    retry: "Try again",
    editSearch: "Edit your query",
    enterQuery: "Enter a search or paste a link.",
    why: "Why?",
    source: "Official source",
    verified: "Last verified",
    statuses: {
      official: "Official domain",
      suspicious: "Suspicious",
      unknown: "Unknown",
      error: "Check unavailable",
    },
    officialMatch: (organization) => `The address matches the catalog entry for ${organization}.`,
    actualDomain: "Actual domain",
    reasons: {
      catalog_exact_host: "The address matches an approved entry in the organization catalog.",
      brand_in_subdomain: "The organization’s address appears at the start of this address.",
      lookalike_domain: "The domain is spelled similarly to an organization’s domain.",
      not_in_catalog: "There isn’t enough information about this address.",
      analysis_unavailable: "The domain check couldn’t be completed.",
    },
    rules: {
      catalog_exact_host: "The full host was compared with addresses explicitly approved for the organization. This match covers the domain name only.",
      brand_in_subdomain: "The organization’s address appears inside a subdomain belonging to a different domain.",
      lookalike_domain: "A similar spelling or lookalike characters make this domain resemble an entry in the organization catalog.",
      not_in_catalog: "The organization catalog and similarity rules found no match for this address.",
      analysis_unavailable: "There was no completed domain check on which to base an assessment.",
    },
  },
};

const demoSource = "https://www.turkiye.gov.tr/bilgilendirme?konu=guvenlik";
const demoAnalyses = [
  {
    hostname: "www.turkiye.gov.tr",
    domain: "turkiye.gov.tr",
    status: "official",
    reason: "catalog_exact_host",
    source: demoSource,
    verified_at: "2026-12-15",
  },
  {
    hostname: "turkiye.gov.tr.giris.example",
    domain: "giris.example",
    status: "suspicious",
    reason: "brand_in_subdomain",
    source: demoSource,
    verified_at: "2026-12-15",
  },
  {
    hostname: "vatandas-rehberi.example",
    domain: "vatandas-rehberi.example",
    status: "unknown",
    reason: "not_in_catalog",
  },
];

const byId = (id) => document.getElementById(id);
const root = document.documentElement;
const runtimeBrand = document.querySelector('meta[name="runtime-application-name"]');
const brand = runtimeBrand?.content.trim() || document.querySelector('meta[name="application-name"]').content;
const homeButton = byId("home-button");
const form = byId("search-form");
const input = byId("search-input");
const clearButton = byId("clear-button");
const submitButton = byId("submit-button");
const languageMenu = byId("language");
const languageButton = byId("language-button");
const languageOptions = byId("language-options");
const about = byId("about-dialog");
const aboutButton = byId("about-button");
const results = byId("results");
const resultTitle = byId("results-title");
const resultSummary = byId("result-summary");
const resultState = byId("result-state");
const resultList = byId("result-list");
const announcement = byId("announcement");
const compact = matchMedia("(max-width: 480px)");
const offline = location.protocol === "file:";
const httpPrefix = /^https?:\/\//i;

let language = "tr";
let view = { kind: "home" };
let activeRequest = null;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function action(label, callback) {
  const button = element("button", "action-button", label);
  button.type = "button";
  button.addEventListener("click", callback);
  return button;
}

function safeHref(value) {
  if (typeof value !== "string" || !httpPrefix.test(value) || /[\\\s\p{Cc}\p{Cs}]/u.test(value)) return null;
  const authority = value.replace(httpPrefix, "").split(/[/?#]/u, 1)[0];
  if (!authority || authority.includes("@") || authority.endsWith(":")) return null;
  try {
    const url = new URL(value);
    return url.hostname && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function resultLink(label, href) {
  const link = element("a", "", label);
  link.href = href;
  link.rel = "noreferrer";
  return link;
}

function appendFact(list, label, value) {
  const definition = element("dd");
  definition.append(value);
  list.append(element("dt", "", label), definition);
}

function makeResult(result, isDemo) {
  const t = copy[language];
  const item = element("li");
  const card = element("article", "result-card");
  const href = isDemo ? null : safeHref(result.url);
  const analysis = result.analysis || {};
  const status = Object.hasOwn(t.statuses, analysis.status) ? analysis.status : "error";
  const reason = Object.hasOwn(t.reasons, analysis.reason) ? analysis.reason : "analysis_unavailable";
  const host = href ? new URL(href).hostname : analysis.hostname;
  const meta = element("div", "result-meta");
  if (host) {
    const hostname = element("bdi", "", host);
    hostname.dir = "ltr";
    meta.append(hostname);
  }
  meta.append(element("span", `status-badge ${status}`, t.statuses[status]));

  const title = element("h2");
  const titleText = result.title || host || t.analyzeResults;
  title.dir = "auto";
  title.append(href ? resultLink(titleText, href) : titleText);
  card.append(meta, title);
  if (result.snippet) {
    const snippet = element("p", "", result.snippet);
    snippet.dir = "auto";
    card.append(snippet);
  }

  const explanation = element("p", "result-explanation", t.reasons[reason]);
  if (reason === "catalog_exact_host" && analysis.organization) {
    explanation.textContent = t.officialMatch(analysis.organization);
  }
  if (reason === "brand_in_subdomain" && analysis.domain) {
    const domain = element("strong");
    domain.append(element("bdi", "", analysis.domain));
    explanation.append(` ${t.actualDomain} `, domain, ".");
  }
  const details = element("details");
  details.append(element("summary", "", t.why), element("p", "", t.rules[reason]));

  const facts = element("dl");
  const source = safeHref(analysis.source);
  if (source) {
    appendFact(facts, t.source, isDemo ? source : resultLink(source, source));
  }
  if (analysis.verified_at) {
    appendFact(facts, t.verified, analysis.verified_at);
  }
  if (facts.childElementCount) details.append(facts);
  card.append(explanation, details);
  item.append(card);
  return item;
}

function stateCard(title, message, button) {
  const card = element("div", "state-card");
  card.append(element("h2", "", title), element("p", "", message));
  if (button) card.append(button);
  resultState.append(card);
  return `${title}. ${message}`;
}

function render(preserveDetails = false) {
  const t = copy[language];
  const isHome = view.kind === "home";
  const isDemo = view.kind === "demo";
  const isAnalysis = view.request?.type === "analyze";
  const isLoading = view.kind === "loading";
  const openReasons = preserveDetails
    ? Array.from(resultList.querySelectorAll("details"), (details) => details.open)
    : [];
  document.body.classList.toggle("has-results", !isHome);
  byId("hero-title").hidden = !isHome;
  byId("privacy-note").hidden = !isHome;
  byId("demo-note").hidden = !isDemo;
  results.hidden = isHome;
  results.setAttribute("aria-busy", String(isLoading));
  resultSummary.hidden = true;
  resultSummary.textContent = "";
  resultState.replaceChildren();
  resultList.hidden = true;
  resultList.replaceChildren();
  announcement.textContent = "";
  if (isHome) return;

  resultTitle.textContent = isDemo ? t.demoQuery : isAnalysis ? t.analyzeResults : t.searchResults;
  if (isLoading) {
    const loading = element("div", "loading-state");
    const spinner = element("span", "spinner");
    spinner.setAttribute("aria-hidden", "true");
    const message = isAnalysis ? t.loadingAnalysis : t.loadingSearch;
    loading.append(spinner, message);
    resultState.append(loading);
    announcement.textContent = message;
    return;
  }
  if (view.kind === "offline") {
    announcement.textContent = stateCard(t.offlineTitle, t.offlineBody, action(t.demoAction, showDemo));
    return;
  }
  if (view.kind === "error") {
    const title = isAnalysis ? t.analysisErrorTitle : t.errorTitle;
    const message = Object.hasOwn(t.errors, view.code) ? t.errors[view.code] : t.errors.connection;
    const button = view.code.startsWith("invalid_")
      ? action(t.editSearch, () => input.focus())
      : action(t.retry, () => {
        setInput(view.request.query);
        runRequest(view.request);
      });
    announcement.textContent = stateCard(title, message, button);
    return;
  }

  const cards = isDemo ? demoAnalyses.map((analysis, index) => ({
    analysis: { ...analysis, organization: t.demoTitles[0] },
    title: t.demoTitles[index],
  })) : view.cards;
  if (!cards.length) {
    announcement.textContent = stateCard(t.emptyTitle, t.emptyBody);
    return;
  }
  resultSummary.textContent = isDemo ? t.demoInfo : isAnalysis ? "" : t.searchCount(cards.length);
  resultSummary.hidden = !resultSummary.textContent;
  resultList.replaceChildren(...cards.map((card, index) => {
    const item = makeResult(card, isDemo);
    if (openReasons[index]) item.querySelector("details").open = true;
    return item;
  }));
  resultList.hidden = false;
  announcement.textContent = isAnalysis ? t.statuses[cards[0].analysis.status] : resultSummary.textContent;
}

function showView(next, moveFocus = false) {
  view = next;
  render();
  if (moveFocus) {
    scrollTo(0, 0);
    resultTitle.focus({ preventScroll: true });
  }
}

function cancelRequest() {
  const pending = activeRequest;
  activeRequest = null;
  pending?.abort();
}

async function runRequest(request, moveFocus = true) {
  cancelRequest();
  if (offline) {
    showView({ kind: "offline", request }, moveFocus);
    return;
  }

  const controller = new AbortController();
  activeRequest = controller;
  showView({ kind: "loading", request }, moveFocus);
  const timeout = setTimeout(() => controller.abort(), 12000);
  const isAnalysis = request.type === "analyze";
  const body = isAnalysis ? { url: request.query } : { query: request.query, language };
  let next;
  try {
    const response = await fetch(isAnalysis ? "/api/analyze" : "/api/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
    });
    const data = await response.json();
    if (response.ok) {
      const cards = isAnalysis ? [{ analysis: data }] : data.results;
      if (!Array.isArray(cards)) throw new Error("invalid_response");
      next = { kind: "results", request, cards };
    } else {
      const code = typeof data.detail === "string" ? data.detail : "connection";
      next = { kind: "error", request, code };
    }
  } catch {
    next = { kind: "error", request, code: controller.signal.aborted ? "timeout" : "connection" };
  } finally {
    clearTimeout(timeout);
  }
  if (activeRequest === controller) {
    activeRequest = null;
    showView(next);
  }
}

function refreshPlaceholder() {
  const t = copy[language];
  input.placeholder = compact.matches ? t.shortPlaceholder : t.searchPlaceholder;
}

function setLanguage(next) {
  language = next;
  const t = copy[language];
  root.lang = language;
  document.title = `${brand} — ${t.title}`;
  byId("brand-name").textContent = brand;
  homeButton.setAttribute("aria-label", `${brand} · ${t.home}`);
  languageButton.setAttribute("aria-label", t.language);
  byId("language-code").textContent = language.toUpperCase();
  languageOptions.setAttribute("aria-label", t.languageOptions);
  for (const button of languageOptions.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  }
  for (const node of document.querySelectorAll("[data-copy]")) {
    node.textContent = t[node.dataset.copy];
  }
  clearButton.setAttribute("aria-label", t.clear);
  submitButton.setAttribute("aria-label", t.search);
  byId("dialog-close").setAttribute("aria-label", t.close);
  input.setCustomValidity("");
  refreshPlaceholder();
  render(true);
}

function setLanguageMenu(open, returnFocus = false) {
  languageOptions.hidden = !open;
  languageButton.setAttribute("aria-expanded", String(open));
  if (returnFocus) languageButton.focus();
}

function setInput(value) {
  input.value = value;
  clearButton.hidden = !value;
  input.setCustomValidity("");
}

function showDemo() {
  cancelRequest();
  if (about.open) about.close();
  setInput("");
  showView({ kind: "demo" }, true);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = input.value.trim();
  const t = copy[language];
  const type = httpPrefix.test(value) ? "analyze" : "search";
  const query = type === "analyze" ? value : value.replace(/\s+/gu, " ");
  const maxLength = type === "analyze" ? 4096 : 300;
  if (!query || Array.from(query).length > maxLength) {
    input.setCustomValidity(!query ? t.enterQuery : t.errors[type === "analyze" ? "invalid_url" : "invalid_request"]);
    input.reportValidity();
    return;
  }
  setInput(query);
  runRequest({ type, query });
});

input.addEventListener("input", () => {
  clearButton.hidden = !input.value;
  input.setCustomValidity("");
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && languageOptions.hidden && input.value) {
    event.preventDefault();
    setInput("");
  }
});

clearButton.addEventListener("click", () => {
  setInput("");
  input.focus();
});

homeButton.addEventListener("click", () => {
  cancelRequest();
  setInput("");
  showView({ kind: "home" });
  scrollTo(0, 0);
  input.focus({ preventScroll: true });
});

languageButton.addEventListener("click", () => setLanguageMenu(languageOptions.hidden));
languageMenu.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !languageOptions.hidden) {
    event.preventDefault();
    setLanguageMenu(false, true);
  }
});
languageMenu.addEventListener("focusout", (event) => {
  if (!languageMenu.contains(event.relatedTarget)) setLanguageMenu(false);
});
languageOptions.addEventListener("click", (event) => {
  const next = event.target.closest("button")?.dataset.language;
  if (!next) return;
  setLanguageMenu(false, true);
  if (next === language) return;
  setLanguage(next);
  if (view.request?.type === "search" && !offline && view.kind !== "error") {
    runRequest(view.request, false);
  }
});
document.addEventListener("pointerdown", (event) => {
  if (!languageMenu.contains(event.target)) setLanguageMenu(false);
});

aboutButton.addEventListener("click", () => about.showModal());
byId("dialog-close").addEventListener("click", () => about.close());
about.addEventListener("click", (event) => {
  if (event.target === about) about.close();
});
byId("demo-button").addEventListener("click", showDemo);

compact.addEventListener("change", refreshPlaceholder);
setLanguage(language);
