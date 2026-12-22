#!/usr/bin/env python3
"""Regenerate the offline directory bundle from korun/catalog.json."""
from __future__ import annotations

import argparse
import base64
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "korun" / "catalog.json"
OUTPUT = ROOT / "korun" / "web" / "directory.js"

# Search vocabulary is UI data; official domains and verification metadata always
# come from catalog.json so the browser copy cannot silently drift from analysis.py.
ALIASES = {
    "e-Devlet Kapısı": ["e-Devlet", "edevlet", "e devlet", "e devlet giriş", "e-devlet giriş", "giriş", "giris", "login", "turkiye.gov.tr", "government portal", "government services", "public services", "citizen services"],
    "PTT": ["posta", "posta telgraf", "post office", "postal service", "cargo", "kargo", "ptt kargo", "shipment", "parcel"],
    "Sosyal Güvenlik Kurumu": ["SGK", "sosyal güvenlik", "sosyal guvenlik", "social security", "insurance", "pension", "emeklilik"],
    "Gelir İdaresi Başkanlığı": ["GİB", "GIB", "gelir idaresi", "vergi", "tax", "tax office", "revenue administration", "tax payment"],
    "Millî Eğitim Bakanlığı": ["MEB", "milli egitim", "millî eğitim", "eğitim bakanlığı", "education", "ministry of education", "school", "exam", "sınav"],
    "Akbank": ["akbank", "bank", "bankalar", "banking", "bank account", "finance"],
    "Ziraat Bankası": ["ziraat", "ziraat bank", "ziraat bankası", "agriculture bank", "bank", "bankalar", "banking"],
    "Garanti BBVA": ["garanti", "garanti bbva", "bbva", "bank", "bankalar", "banking"],
    "Sağlık Bakanlığı": ["sağlık", "saglik bakanligi", "ministry of health", "health ministry"],
    "Turkcell": ["turkcell", "mobil hat", "telekom", "mobile operator", "telecom"],
    "Türkiye İş Bankası": ["iş bankası", "is bankasi", "isbank", "işbank", "bank", "bankalar", "banking"],
    "Sürat Kargo": ["sürat", "surat kargo", "surat cargo", "cargo", "kargo", "shipment", "parcel delivery"],
    "Aras Kargo": ["aras", "aras kargo", "cargo", "kargo", "shipment", "parcel delivery"],
    "Yurtiçi Kargo": ["yurtiçi", "yurtici", "yurtiçi kargo", "cargo", "kargo", "shipment", "parcel delivery"],
}


def render_directory() -> str:
    data = json.loads(CATALOG.read_text(encoding="utf-8"))
    organizations = data.get("organizations")
    if not isinstance(organizations, list):
        raise ValueError("catalog must contain a list of organizations")
    payload = [{**record, "aliases": ALIASES.get(record["name"], [])} for record in organizations]
    embedded = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    return f'''/* Generated from korun/catalog.json by tools/build-standalone.py. */
"use strict";
(function (global) {{
  const records = {embedded};
  const fold = (value) => String(value || "")
    .normalize("NFKD").replace(/[\\u0300-\\u036f]/g, "")
    .replace(/ı/g, "i").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim();
  const compact = (value) => value.replace(/ /g, "");
  const action = / (?:giris|login|takip|tracking)$/;
  const descriptions = {{
    "e-Devlet Kapısı": {{ tr: "Dijital kamu hizmetleri", en: "Online government services" }},
    "PTT": {{ tr: "Posta ve kargo hizmetleri", en: "Postal and parcel services" }},
    "Sosyal Güvenlik Kurumu": {{ tr: "Sigorta ve emeklilik", en: "Social insurance and pensions" }},
    "Gelir İdaresi Başkanlığı": {{ tr: "Beyanname ve vergi ödemeleri", en: "Tax returns and payments" }},
    "Millî Eğitim Bakanlığı": {{ tr: "Okullar ve sınavlar", en: "Schools and exams" }},
    "Akbank": {{ tr: "Dijital bankacılık", en: "Digital banking" }},
    "Ziraat Bankası": {{ tr: "Bankacılık ve tarım kredileri", en: "Banking and agricultural loans" }},
    "Garanti BBVA": {{ tr: "Bankacılık ve kart hizmetleri", en: "Banking and card services" }},
    "Sağlık Bakanlığı": {{ tr: "Sağlık hizmetleri", en: "Public health services" }},
    "Turkcell": {{ tr: "Mobil iletişim hizmetleri", en: "Mobile services" }},
    "Türkiye İş Bankası": {{ tr: "Bankacılık ve kart hizmetleri", en: "Banking and card services" }},
    "Sürat Kargo": {{ tr: "Kargo gönderimi ve takibi", en: "Parcel shipping and tracking" }},
    "Aras Kargo": {{ tr: "Kargo gönderimi ve takibi", en: "Parcel shipping and tracking" }},
    "Yurtiçi Kargo": {{ tr: "Kargo gönderimi ve takibi", en: "Parcel shipping and tracking" }},
  }};
  const searchable = records.map((record) => ({{
    record,
    terms: [record.name, ...record.aliases].map(fold),
    hosts: record.approved_hosts.map(fold),
  }}));
  function search(query, language = "tr") {{
    const normalized = fold(query);
    const packed = compact(normalized);
    if (packed.length < 2) return [];
    const subject = normalized.replace(action, "");
    const ranked = [];
    for (const entry of searchable) {{
      let score = entry.hosts.includes(normalized) ? 120 : 0;
      for (const term of entry.terms) {{
        if (term === normalized || compact(term) === packed) {{
          score = Math.max(score, 120);
        }} else if (subject !== normalized && compact(term) === compact(subject)) {{
          score = Math.max(score, 105);
        }} else if (term.startsWith(normalized)) {{
          score = Math.max(score, 95);
        }}
      }}
      if (!score) continue;
      const record = entry.record;
      // Use a catalog-approved exact host only; the login route is an approved
      // e-Devlet entry and remains under its exact registered host.
      const host = record.approved_hosts[0];
      const login = record.name === "e-Devlet Kapısı" &&
        /(?:^| )(?:giris|login)(?: |$)/.test(normalized);
      const selectedHost = login && record.approved_hosts.includes("giris.turkiye.gov.tr")
        ? "giris.turkiye.gov.tr" : host;
      const url = `https://${{selectedHost}}${{selectedHost === "giris.turkiye.gov.tr" ? "/Giris/gir" : "/"}}`;
      const en = language === "en";
      const title = en ? ({{"e-Devlet Kapısı":"e-Devlet Gateway", "Sosyal Güvenlik Kurumu":"Social Security Institution", "Gelir İdaresi Başkanlığı":"Revenue Administration", "Millî Eğitim Bakanlığı":"Ministry of National Education", "Ziraat Bankası":"Ziraat Bank", "Sağlık Bakanlığı":"Ministry of Health", "Sürat Kargo":"Sürat Cargo", "Aras Kargo":"Aras Cargo", "Yurtiçi Kargo":"Yurtiçi Cargo"}}[record.name] || record.name) : record.name;
      const snippet = descriptions[record.name]?.[en ? "en" : "tr"] ??
        (en ? `Official website of ${{title}}.` : `${{title}} için kurumun katalogda kayıtlı resmî internet sitesi.`);
      ranked.push({{ score, result: {{
        url, title, snippet,
        analysis: {{
          status: "official", hostname: selectedHost,
          domain: selectedHost === "giris.turkiye.gov.tr" ? "turkiye.gov.tr" : selectedHost.replace(/^www\\./, ""),
          reason: "catalog_exact_host", organization: record.name,
          source: record.source, verified_at: record.verified_at,
        }},
      }} }});
    }}
    ranked.sort((a, b) => b.score - a.score || a.result.title.localeCompare(b.result.title, language));
    return ranked.map((entry) => entry.result);
  }}
  global.KorunDirectory = Object.freeze({{ search }});
}})(typeof window !== "undefined" ? window : globalThis);
'''


def build_package(destination: Path) -> None:
    web = ROOT / "korun" / "web"
    page = (web / "index.html").read_text(encoding="utf-8")
    css = (web / "style.css").read_text(encoding="utf-8")
    css_assets = {"ui-ext.woff2": "font/woff2", "ui.woff2": "font/woff2",
                  "shore.webp": "image/webp", "shore-mobile.webp": "image/webp"}
    for name, mime in css_assets.items():
        data = (web / name).read_bytes()
        uri = f"data:{mime};base64," + base64.b64encode(data).decode("ascii")
        css = css.replace(f'url("./{name}")', f'url("{uri}")').replace(f"url('./{name}')", f'url("{uri}")').replace(f"url(./{name})", f'url("{uri}")')
    if "url(./" in css or "url(\"./" in css:
        raise ValueError("unpackaged relative CSS asset")
    page = page.replace('<link rel="stylesheet" href="./style.css">', "<style>\n" + css + "\n</style>")
    favicon = base64.b64encode((web / "favicon.ico").read_bytes()).decode("ascii")
    owl = base64.b64encode((web / "owl.png").read_bytes()).decode("ascii")
    page = page.replace('href="./favicon.ico"', f'href="data:image/x-icon;base64,{favicon}"')
    page = page.replace('src="./owl.png"', f'src="data:image/png;base64,{owl}"')
    page = page.replace('  <script src="./directory.js" defer></script>\n  <script src="./app.js" defer></script>', "")
    directory = OUTPUT.read_text(encoding="utf-8")
    app = (web / "app.js").read_text(encoding="utf-8")
    license_text = (web / "Inter-OFL.txt").read_text(encoding="utf-8")
    embedded_scripts = ("<script>\n" + directory + "\n</script>\n<script>\n" + app
                        + "\n</script>\n<template id=\"font-license\">\n"
                        + html.escape(license_text, quote=False) + "\n</template>\n")
    page = page.replace("</body>", embedded_scripts + "</body>")
    if any(mark in page for mark in ('src="./', "src='./", 'href="./', "href='./", 'url(./', 'url("./', "url('./")):
        raise ValueError("packaged page contains unresolved relative asset")
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(page, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory-only", action="store_true", help="only regenerate directory.js")
    parser.add_argument("--output", type=Path, default=Path.home() / "Downloads" / "korun.html")
    args = parser.parse_args()
    OUTPUT.write_text(render_directory(), encoding="utf-8")
    print(f"Generated {OUTPUT}")
    if not args.directory_only:
        build_package(args.output)
        print(f"Packaged {args.output}")
