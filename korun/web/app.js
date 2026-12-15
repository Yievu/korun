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
    directoryPlaceholder: "Kurum veya hizmet ara",
    web: "Web",
    directory: "Kurumlar",
    searchSources: "Arama kaynağı",
    safeSearch: "Güvenli arama",
    safeSearchDescription: "Destekleyen arama motorlarında yetişkin içeriğini filtreler.",
    search: "Ara",
    clear: "Arama kutusunu temizle",
    close: "Kapat",
    privacy: "Arama geçmişin kaydedilmez",
    aboutChecks: "Bir bağlantı yapıştırdığında veya arama yaptığında alan adlarını bu uygulamadaki kurum kataloğuyla kontrol ederiz. Resmî alan adı etiketi yalnızca katalog eşleşmesini gösterir.",
    aboutProvider: "Web aramalarında SearXNG, sorgunu seçili dış arama sağlayıcılarına iletir. Güvenli arama, bu özelliği destekleyen motorlarda yetişkin içeriğini filtreler.",
    aboutDirectory: "Kurumlar araması, cihazındaki doğrulanmış kurum kataloğunu kullanır. Bağlantı kontrolü, uygulamanın çalıştığı sunucuda yapılır.",
    aboutPrivacy: "Arama geçmişin kaydedilmez. Bir arama sonucunun sitesine ancak sen bağlantıya tıkladığında gidilir.",
    demoAction: "Örnek aramayı gör",
    demoNote: "Çevrimdışı örnek",
    demoQuery: "e-Devlet giriş",
    demoInfo: "Üç örnek, alan adı etiketlerinin nasıl çalıştığını gösterir.",
    demoTitles: ["e-Devlet Kapısı", "e-Devlet giriş sayfası", "Vatandaş rehberi"],
    searchResults: "Web sonuçları",
    directoryResults: "Kurum sonuçları",
    searchCount: (count) => `${count} sonuç`,
    analyzeResults: "Bağlantı kontrolü",
    loadingSearch: "Web’de aranıyor…",
    loadingAnalysis: "Bağlantı kontrol ediliyor…",
    emptyTitle: "Sonuç bulunamadı",
    emptyBody: "Farklı bir kelimeyle veya daha kısa bir sorguyla tekrar dene.",
    directoryEmptyBody: "Kurumun adını, kısaltmasını veya aradığın hizmeti yazmayı dene.",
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
      directory_unavailable: "Kurum kataloğu yüklenemedi.",
    },
    offlineTitle: "Web araması sunucuda çalışır",
    offlineBody: "Bu dosyada Kurumlar araması çevrimdışı çalışır. Web’de aramak için yerel sunucuyu aç.",
    offlineAnalysisBody: "Bir bağlantıyı kontrol etmek için yerel sunucuyu aç ve adresi arama kutusuna yapıştır.",
    openWeb: "Yerel sunucuyu aç",
    searchDirectory: "Kurumlarda ara",
    retry: "Tekrar dene",
    editSearch: "Sorguyu düzenle",
    enterQuery: "Bir arama yaz veya bağlantı yapıştır.",
    why: "Neden?",
    source: "Resmî kaynak",
    verified: "Son doğrulama",
    engines: "Arama motorları",
    pages: "Sonuç sayfaları",
    previousPage: "Önceki",
    nextPage: "Sonraki",
    page: (number) => `Sayfa ${number}`,
    warningTitle: "Şüpheli bağlantı",
    warningTarget: "Hedef adres",
    warningRisk: "Adres başka bir kurumu taklit ediyor olabilir.",
    cancel: "İptal",
    continue: "Devam et",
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
    directoryPlaceholder: "Search organizations",
    web: "Web",
    directory: "Organizations",
    searchSources: "Search source",
    safeSearch: "Safe search",
    safeSearchDescription: "Filters adult content in search engines that support it.",
    search: "Search",
    clear: "Clear the search box",
    close: "Close",
    privacy: "Your search history isn’t saved",
    aboutChecks: "When you paste a link or run a search, we check domain names against this app’s catalog of organizations. The Official domain label indicates a catalog match only.",
    aboutProvider: "For web searches, SearXNG sends your query to selected external search providers. Safe search filters adult content in engines that support it.",
    aboutDirectory: "Organization search uses a catalog of verified organizations on your device. Link checks run on the server hosting this app.",
    aboutPrivacy: "Your search history isn’t saved. A result’s website is visited only when you click its link.",
    demoAction: "See an example search",
    demoNote: "Offline example",
    demoQuery: "e-Devlet login",
    demoInfo: "Three examples show how domain labels work.",
    demoTitles: ["e-Devlet Gateway", "e-Devlet login page", "Citizen’s guide"],
    searchResults: "Web results",
    directoryResults: "Organization results",
    searchCount: (count) => count === 1 ? "1 result" : `${count} results`,
    analyzeResults: "Link check",
    loadingSearch: "Searching the web…",
    loadingAnalysis: "Checking the link…",
    emptyTitle: "No results found",
    emptyBody: "Try another word or a shorter search.",
    directoryEmptyBody: "Try the organization’s name, its acronym, or the service you’re looking for.",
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
      directory_unavailable: "The organization catalog couldn’t be loaded.",
    },
    offlineTitle: "Web search runs on the server",
    offlineBody: "Organization search works offline in this file. Open the local server to search the web.",
    offlineAnalysisBody: "To check a link, open the local server and paste the address into the search box.",
    openWeb: "Open the local server",
    searchDirectory: "Search organizations",
    retry: "Try again",
    editSearch: "Edit your query",
    enterQuery: "Enter a search or paste a link.",
    why: "Why?",
    source: "Official source",
    verified: "Last verified",
    engines: "Search engines",
    pages: "Result pages",
    previousPage: "Previous",
    nextPage: "Next",
    page: (number) => `Page ${number}`,
    warningTitle: "Suspicious link",
    warningTarget: "Destination",
    warningRisk: "This address may be impersonating an organization.",
    cancel: "Cancel",
    continue: "Continue",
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
const sourceWeb = byId("source-web");
const sourceDirectory = byId("source-directory");
const safeSearch = byId("safe-search");
const pagination = byId("pagination");
const previousPage = byId("previous-page");
const nextPage = byId("next-page");
const warning = byId("warning-dialog");
const warningContinue = byId("warning-continue");
const announcement = byId("announcement");
const compact = matchMedia("(max-width: 480px)");
const offline = location.protocol === "file:";
const httpPrefix = /^https?:\/\//i;
const bareWww = /^www\.[^\s]+$/iu;
const maxPage = 10;

let language = "tr";
let source = offline ? "directory" : "web";
let view = { kind: "home" };
let activeRequest = null;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function action(label, callback, className = "action-button") {
  const button = element("button", className, label);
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

function warnedLink(label, href, reason, domain) {
  const button = action(label, () => {
    const t = copy[language];
    const host = new URL(href).hostname;
    const risk = byId("warning-risk");
    risk.textContent = `${t.reasons[reason]} ${t.warningRisk}`;
    if (reason === "brand_in_subdomain" && domain && domain !== host) {
      const actualDomain = element("bdi", "", domain);
      actualDomain.dir = "ltr";
      risk.append(` ${t.actualDomain} `, actualDomain, ".");
    }
    byId("warning-host").textContent = host;
    warningContinue.href = href;
    warning.showModal();
  }, "result-warning-link");
  button.setAttribute("aria-haspopup", "dialog");
  return button;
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
  if (!isDemo && Array.isArray(result.sources)) {
    const engines = result.sources.filter((name) => typeof name === "string" && name.trim()).slice(0, 5);
    if (engines.length) {
      const names = element("span", "result-engines", engines.join(" · "));
      names.prepend(element("span", "sr-only", `${t.engines} `));
      meta.append(names);
    }
  }

  const title = element("h2");
  const titleText = result.title || host || t.analyzeResults;
  title.dir = "auto";
  if (href && status === "suspicious") {
    title.append(warnedLink(titleText, href, reason, analysis.domain));
  } else {
    title.append(href ? resultLink(titleText, href) : titleText);
  }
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

function stateCard(title, message, ...controls) {
  const card = element("div", "state-card");
  card.append(element("h2", "", title), element("p", "", message));
  if (controls.length) {
    const actions = element("div", "state-actions");
    actions.append(...controls);
    card.append(actions);
  }
  resultState.append(card);
  return `${title}. ${message}`;
}

function directoryFallback(query) {
  const button = action(copy[language].searchDirectory, () => {
    source = "directory";
    setInput(query);
    runRequest({ type: "directory", query });
  }, "secondary-button");
  button.id = "directory-fallback";
  return button;
}

function renderSearchOptions(isHome, isDemo, isAnalysis) {
  sourceWeb.setAttribute("aria-pressed", String(source === "web"));
  sourceDirectory.setAttribute("aria-pressed", String(source === "directory"));
  byId("safe-search-control").hidden = offline || source !== "web" || isHome || isDemo || isAnalysis;
  refreshPlaceholder();
}

function renderPagination() {
  const page = view.request?.page ?? 1;
  const hasWebResults = view.request?.type === "web" && view.kind === "results";
  const showPages = (hasWebResults && view.cards.length > 0) ||
    (page > 1 && (hasWebResults || view.kind === "error"));
  pagination.hidden = !showPages;
  previousPage.disabled = !showPages || page <= 1;
  nextPage.disabled = !showPages || !view.hasMore || page >= maxPage;
  if (showPages) byId("page-indicator").textContent = copy[language].page(page);
}

function render(preserveDetails = false) {
  const t = copy[language];
  const isHome = view.kind === "home";
  const isDemo = view.kind === "demo";
  const isAnalysis = view.request?.type === "analyze";
  const isDirectory = view.request?.type === "directory";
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
  renderSearchOptions(isHome, isDemo, isAnalysis);
  renderPagination();
  resultSummary.hidden = true;
  resultSummary.textContent = "";
  resultState.replaceChildren();
  resultList.hidden = true;
  resultList.replaceChildren();
  announcement.textContent = "";
  if (isHome) return;

  resultTitle.textContent = isDemo ? t.demoQuery
    : isAnalysis ? t.analyzeResults
    : isDirectory ? t.directoryResults
    : t.searchResults;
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
    const openWeb = resultLink(t.openWeb, "http://127.0.0.1:8000/");
    openWeb.id = "open-web";
    openWeb.className = "action-button";
    if (isAnalysis) {
      announcement.textContent = stateCard(t.analysisErrorTitle, t.offlineAnalysisBody, openWeb);
    } else {
      const controls = view.request.query ? [openWeb, directoryFallback(view.request.query)] : [openWeb];
      announcement.textContent = stateCard(t.offlineTitle, t.offlineBody, ...controls);
    }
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
    const controls = [button];
    if (view.request.type === "web" && !view.code.startsWith("invalid_")) {
      controls.push(directoryFallback(view.request.query));
    }
    announcement.textContent = stateCard(title, message, ...controls);
    return;
  }

  const cards = isDemo ? demoAnalyses.map((analysis, index) => ({
    analysis: { ...analysis, organization: t.demoTitles[0] },
    title: t.demoTitles[index],
  })) : view.cards;
  if (!cards.length) {
    announcement.textContent = stateCard(t.emptyTitle, isDirectory ? t.directoryEmptyBody : t.emptyBody);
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
  if (request.type === "directory") {
    let next;
    try {
      const cards = window.KorunDirectory.search(request.query, language);
      if (!Array.isArray(cards)) throw new Error("invalid_directory");
      next = { kind: "results", request, cards };
    } catch {
      next = { kind: "error", request, code: "directory_unavailable" };
    }
    showView(next, moveFocus);
    return;
  }
  if (offline) {
    showView({ kind: "offline", request }, moveFocus);
    return;
  }

  const controller = new AbortController();
  activeRequest = controller;
  showView({ kind: "loading", request }, moveFocus);
  const timeout = setTimeout(() => controller.abort(), 12000);
  const isAnalysis = request.type === "analyze";
  const body = isAnalysis ? { url: request.query } : {
    query: request.query,
    language,
    page: request.page,
    safe_search: safeSearch.checked,
  };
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
      next = { kind: "results", request, cards, hasMore: !isAnalysis && data.has_more === true };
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
  const placeholder = source === "directory" ? t.directoryPlaceholder
    : compact.matches ? t.shortPlaceholder : t.searchPlaceholder;
  input.placeholder = placeholder;
  byId("search-label").textContent = source === "directory" ? t.directoryPlaceholder : t.searchLabel;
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
  byId("search-sources").setAttribute("aria-label", t.searchSources);
  pagination.setAttribute("aria-label", t.pages);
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

function submitQuery(moveFocus = true) {
  const value = input.value.trim();
  const t = copy[language];
  const isWww = bareWww.test(value);
  const type = httpPrefix.test(value) || isWww ? "analyze" : source;
  const query = isWww ? `https://${value}` : type === "analyze" ? value : value.replace(/\s+/gu, " ");
  const maxLength = type === "analyze" ? 4096 : 300;
  if (!query || query.length > maxLength * 2 || Array.from(query).length > maxLength) {
    input.setCustomValidity(!query ? t.enterQuery : t.errors[type === "analyze" ? "invalid_url" : "invalid_request"]);
    input.reportValidity();
    return false;
  }
  setInput(query);
  runRequest({ type, query, page: 1 }, moveFocus);
  return true;
}

function chooseSource(next) {
  if (source === next) return;
  source = next;
  input.setCustomValidity("");
  const value = input.value.trim();
  if (view.request?.type === "analyze" && view.request.query === value) {
    renderSearchOptions(false, false, true);
    return;
  }
  if ((view.kind !== "home" || (offline && next === "web")) && value && submitQuery(false)) return;
  if (offline && next === "web" && !value) {
    runRequest({ type: "web", query: "", page: 1 }, false);
    return;
  }
  cancelRequest();
  showView({ kind: "home" });
}

function goToPage(page, moveFocus = true) {
  const request = view.request;
  if (request?.type !== "web" || page < 1 || page > maxPage) return;
  setInput(request.query);
  runRequest({ ...request, page }, moveFocus);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  submitQuery();
});

sourceWeb.addEventListener("click", () => chooseSource("web"));
sourceDirectory.addEventListener("click", () => chooseSource("directory"));
safeSearch.addEventListener("change", () => {
  if (view.request?.type === "web") goToPage(1, false);
});
previousPage.addEventListener("click", () => goToPage(view.request.page - 1));
nextPage.addEventListener("click", () => goToPage(view.request.page + 1));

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
  if (offline) source = "directory";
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
  if (view.kind !== "error" && (view.request?.type === "directory" || (view.request?.type === "web" && !offline))) {
    runRequest({ ...view.request, page: 1 }, false);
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
byId("warning-cancel").addEventListener("click", () => warning.close());
warning.addEventListener("click", (event) => {
  if (event.target === warning) warning.close();
});
warning.addEventListener("close", () => warningContinue.removeAttribute("href"));

compact.addEventListener("change", refreshPlaceholder);
setLanguage(language);
