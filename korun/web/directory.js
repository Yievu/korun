/* Generated from korun/catalog.json by tools/build-standalone.py. */
"use strict";
(function (global) {
  const records = [{"name":"e-Devlet Kapısı","approved_hosts":["www.turkiye.gov.tr","giris.turkiye.gov.tr","www.xn--trkiye-3ya.gov.tr"],"source":"https://www.turkiye.gov.tr/bilgilendirme?konu=guvenlik","verified_at":"2026-12-15","reviewer":"OpenAI web review","aliases":["e-Devlet","edevlet","e devlet","e devlet giriş","e-devlet giriş","giriş","giris","login","turkiye.gov.tr","government portal","government services","public services","citizen services"]},{"name":"PTT","approved_hosts":["www.ptt.gov.tr"],"source":"https://www.turkiye.gov.tr/ptt-genel-mudurlugu","verified_at":"2026-12-15","reviewer":"OpenAI web review","aliases":["posta","posta telgraf","post office","postal service","cargo","kargo","ptt kargo","shipment","parcel"]},{"name":"Sosyal Güvenlik Kurumu","approved_hosts":["www.sgk.gov.tr"],"source":"https://www.turkiye.gov.tr/sosyal-guvenlik-kurumu","verified_at":"2026-12-15","reviewer":"OpenAI web review","aliases":["SGK","sosyal güvenlik","sosyal guvenlik","social security","insurance","pension","emeklilik"]},{"name":"Gelir İdaresi Başkanlığı","approved_hosts":["www.gib.gov.tr"],"source":"https://www.turkiye.gov.tr/gelir-idaresi-baskanligi","verified_at":"2026-12-15","reviewer":"OpenAI web review","aliases":["GİB","GIB","gelir idaresi","vergi","tax","tax office","revenue administration","tax payment"]},{"name":"Millî Eğitim Bakanlığı","approved_hosts":["www.meb.gov.tr"],"source":"https://www.turkiye.gov.tr/milli-egitim-bakanligi","verified_at":"2026-12-15","reviewer":"OpenAI web review","aliases":["MEB","milli egitim","millî eğitim","eğitim bakanlığı","education","ministry of education","school","exam","sınav"]},{"name":"Akbank","approved_hosts":["www.akbank.com"],"source":"https://www.akbank.com/","verified_at":"2026-12-15","reviewer":"OpenAI web review","aliases":["akbank","bank","bankalar","banking","bank account","finance"]},{"name":"Ziraat Bankası","approved_hosts":["www.ziraatbank.com.tr"],"source":"https://www.ziraatbank.com.tr/tr","verified_at":"2026-12-15","reviewer":"OpenAI web review","aliases":["ziraat","ziraat bank","ziraat bankası","agriculture bank","bank","bankalar","banking"]},{"name":"Garanti BBVA","approved_hosts":["www.garantibbva.com.tr"],"source":"https://www.garantibbva.com.tr/","verified_at":"2026-12-15","reviewer":"OpenAI web review","aliases":["garanti","garanti bbva","bbva","bank","bankalar","banking"]},{"name":"Aras Kargo","approved_hosts":["www.araskargo.com.tr"],"source":"https://www.araskargo.com.tr/","verified_at":"2026-12-15","reviewer":"OpenAI web review","aliases":["aras","aras kargo","cargo","kargo","shipment","parcel delivery"]},{"name":"Yurtiçi Kargo","approved_hosts":["www.yurticikargo.com"],"source":"https://www.yurticikargo.com/","verified_at":"2026-12-15","reviewer":"OpenAI web review","aliases":["yurtiçi","yurtici","yurtiçi kargo","cargo","kargo","shipment","parcel delivery"]},{"name":"Sağlık Bakanlığı","approved_hosts":["www.saglik.gov.tr"],"source":"https://www.turkiye.gov.tr/saglik-bakanligi","verified_at":"2026-12-21","reviewer":"Yievu","aliases":["sağlık","saglik bakanligi","ministry of health","health ministry"]},{"name":"Turkcell","approved_hosts":["www.turkcell.com.tr"],"source":"https://www.turkiye.gov.tr/turkcell","verified_at":"2026-12-21","reviewer":"Yievu","aliases":["turkcell","mobil hat","telekom","mobile operator","telecom"]},{"name":"Türkiye İş Bankası","approved_hosts":["www.isbank.com.tr"],"source":"https://www.isbank.com.tr/","verified_at":"2026-12-21","reviewer":"Yievu","aliases":["iş bankası","is bankasi","isbank","işbank","bank","bankalar","banking"]},{"name":"Sürat Kargo","approved_hosts":["www.suratkargo.com.tr"],"source":"https://www.suratkargo.com.tr/","verified_at":"2026-12-21","reviewer":"Yievu","aliases":["sürat","surat kargo","surat cargo","cargo","kargo","shipment","parcel delivery"]}];
  const fold = (value) => String(value || "")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim();
  const compact = (value) => value.replace(/ /g, "");
  const action = / (?:giris|login|takip|tracking)$/;
  const descriptions = {
    "e-Devlet Kapısı": { tr: "Dijital kamu hizmetleri", en: "Online government services" },
    "PTT": { tr: "Posta ve kargo hizmetleri", en: "Postal and parcel services" },
    "Sosyal Güvenlik Kurumu": { tr: "Sigorta ve emeklilik", en: "Social insurance and pensions" },
    "Gelir İdaresi Başkanlığı": { tr: "Beyanname ve vergi ödemeleri", en: "Tax returns and payments" },
    "Millî Eğitim Bakanlığı": { tr: "Okullar ve sınavlar", en: "Schools and exams" },
    "Akbank": { tr: "Dijital bankacılık", en: "Digital banking" },
    "Ziraat Bankası": { tr: "Bankacılık ve tarım kredileri", en: "Banking and agricultural loans" },
    "Garanti BBVA": { tr: "Bankacılık ve kart hizmetleri", en: "Banking and card services" },
    "Sağlık Bakanlığı": { tr: "Sağlık hizmetleri", en: "Public health services" },
    "Turkcell": { tr: "Mobil iletişim hizmetleri", en: "Mobile services" },
    "Türkiye İş Bankası": { tr: "Bankacılık ve kart hizmetleri", en: "Banking and card services" },
    "Sürat Kargo": { tr: "Kargo gönderimi ve takibi", en: "Parcel shipping and tracking" },
    "Aras Kargo": { tr: "Kargo gönderimi ve takibi", en: "Parcel shipping and tracking" },
    "Yurtiçi Kargo": { tr: "Kargo gönderimi ve takibi", en: "Parcel shipping and tracking" },
  };
  const searchable = records.map((record) => ({
    record,
    terms: [record.name, ...record.aliases].map(fold),
    hosts: record.approved_hosts.map(fold),
  }));
  function search(query, language = "tr") {
    const normalized = fold(query);
    const packed = compact(normalized);
    if (packed.length < 2) return [];
    const subject = normalized.replace(action, "");
    const ranked = [];
    for (const entry of searchable) {
      let score = entry.hosts.includes(normalized) ? 120 : 0;
      for (const term of entry.terms) {
        if (term === normalized || compact(term) === packed) {
          score = Math.max(score, 120);
        } else if (subject !== normalized && compact(term) === compact(subject)) {
          score = Math.max(score, 105);
        } else if (term.startsWith(normalized)) {
          score = Math.max(score, 95);
        }
      }
      if (!score) continue;
      const record = entry.record;
      // Use a catalog-approved exact host only; the login route is an approved
      // e-Devlet entry and remains under its exact registered host.
      const host = record.approved_hosts[0];
      const login = record.name === "e-Devlet Kapısı" &&
        /(?:^| )(?:giris|login)(?: |$)/.test(normalized);
      const selectedHost = login && record.approved_hosts.includes("giris.turkiye.gov.tr")
        ? "giris.turkiye.gov.tr" : host;
      const url = `https://${selectedHost}${selectedHost === "giris.turkiye.gov.tr" ? "/Giris/gir" : "/"}`;
      const en = language === "en";
      const title = en ? ({"e-Devlet Kapısı":"e-Devlet Gateway", "Sosyal Güvenlik Kurumu":"Social Security Institution", "Gelir İdaresi Başkanlığı":"Revenue Administration", "Millî Eğitim Bakanlığı":"Ministry of National Education", "Ziraat Bankası":"Ziraat Bank", "Sağlık Bakanlığı":"Ministry of Health", "Sürat Kargo":"Sürat Cargo", "Aras Kargo":"Aras Cargo", "Yurtiçi Kargo":"Yurtiçi Cargo"}[record.name] || record.name) : record.name;
      const snippet = descriptions[record.name]?.[en ? "en" : "tr"] ??
        (en ? `Official website of ${title}.` : `${title} için kurumun katalogda kayıtlı resmî internet sitesi.`);
      ranked.push({ score, result: {
        url, title, snippet,
        analysis: {
          status: "official", hostname: selectedHost,
          domain: selectedHost === "giris.turkiye.gov.tr" ? "turkiye.gov.tr" : selectedHost.replace(/^www\./, ""),
          reason: "catalog_exact_host", organization: record.name,
          source: record.source, verified_at: record.verified_at,
        },
      } });
    }
    ranked.sort((a, b) => b.score - a.score || a.result.title.localeCompare(b.result.title, language));
    return ranked.map((entry) => entry.result);
  }
  global.KorunDirectory = Object.freeze({ search });
})(typeof window !== "undefined" ? window : globalThis);
