"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const catalog = JSON.parse(fs.readFileSync(path.join(root, "korun/catalog.json"), "utf8"));
const source = fs.readFileSync(path.join(root, "korun/web/directory.js"), "utf8");
const match = source.match(/const records = (\[.*?\]);\r?\n  const fold/s);
assert.ok(match, "generated directory metadata is missing");
const generated = JSON.parse(match[1]);
assert.equal(generated.length, catalog.organizations.length);
for (const organization of catalog.organizations) {
  const copy = generated.find(record => record.name === organization.name);
  assert.ok(copy, `missing catalog record ${organization.name}`);
  for (const field of ["approved_hosts", "source", "verified_at"]) {
    assert.deepEqual(copy[field], organization[field], `${organization.name} ${field} must match catalog.json`);
  }
}

const window = {};
vm.runInNewContext(source, { window, URL, String, Object, Array, Math });
const search = window.KorunDirectory.search;
assert.equal(typeof search, "function");
function names(query, language) {
  return Array.from(search(query, language), result => result.analysis.organization);
}
function exact(query, expected, language = "tr") {
  const results = search(query, language);
  assert.deepEqual(names(query, language), [expected], `${query} should match only ${expected}`);
  for (const result of results) {
    assert.equal(result.analysis.status, "official");
    assert.equal(result.analysis.reason, "catalog_exact_host");
    assert.ok(result.url.startsWith("https://"));
    assert.ok(result.analysis.hostname && result.analysis.domain);
    const record = catalog.organizations.find(item => item.name === result.analysis.organization);
    assert.ok(record.approved_hosts.includes(result.analysis.hostname), `unapproved hostname ${result.analysis.hostname}`);
    assert.equal(result.analysis.source, record.source);
    assert.equal(result.analysis.verified_at, record.verified_at);
  }
  return results;
}

for (const query of ["  ", "a", "e", "İ", "random unrelated phrase qxz", "akbank qxz", "qxz giriş"]) {
  assert.deepEqual(names(query), [], `${query} should have no matches`);
}
exact("e-Devlet", "e-Devlet Kapısı");
exact("edevlet", "e-Devlet Kapısı");
exact("e devlet", "e-Devlet Kapısı");
exact("giriş", "e-Devlet Kapısı");
const login = exact("e-Devlet giriş", "e-Devlet Kapısı")[0];
assert.equal(login.analysis.hostname, "giris.turkiye.gov.tr");
assert.equal(login.analysis.domain, "turkiye.gov.tr");
assert.equal(login.url, "https://giris.turkiye.gov.tr/Giris/gir");
exact("sgk", "Sosyal Güvenlik Kurumu");
exact("sosyal guvenlik", "Sosyal Güvenlik Kurumu");
exact("sosyal güvenlik kurumu", "Sosyal Güvenlik Kurumu");
exact("GİB", "Gelir İdaresi Başkanlığı");
exact("GIB", "Gelir İdaresi Başkanlığı");
exact("gib giriş", "Gelir İdaresi Başkanlığı");
exact("tax", "Gelir İdaresi Başkanlığı", "en");
exact("education", "Millî Eğitim Bakanlığı", "en");
exact("millî eğitim bakanlığı", "Millî Eğitim Bakanlığı");
exact("Akbank", "Akbank");
exact("akbank giriş", "Akbank");
exact("Ziraat Bankası", "Ziraat Bankası");
exact("Garanti BBVA", "Garanti BBVA");
for (const [query, english, name, host] of [
  ["saglik bakanligi", "ministry of health", "Sağlık Bakanlığı", "www.saglik.gov.tr"],
  ["mobil hat", "mobile operator", "Turkcell", "www.turkcell.com.tr"],
  ["iş bankası", "isbank", "Türkiye İş Bankası", "www.isbank.com.tr"],
  ["sürat kargo", "surat cargo", "Sürat Kargo", "www.suratkargo.com.tr"],
]) {
  assert.equal(exact(query, name)[0].analysis.hostname, host);
  exact(english, name, "en");
  assert.deepEqual(names(host + ".example"), []);
}
exact("Aras Kargo", "Aras Kargo");
exact("Yurtiçi Kargo", "Yurtiçi Kargo");
assert.equal(exact("PTT kargo", "PTT")[0].snippet, "Posta ve kargo hizmetleri");
assert.equal(exact("post office", "PTT", "en")[0].snippet, "Postal and parcel services");
assert.deepEqual(names("kargo takip").sort(), ["Aras Kargo", "PTT", "Sürat Kargo", "Yurtiçi Kargo"]);
for (const query of ["bank", "bankalar"]) {
  assert.deepEqual(names(query).sort(), ["Akbank", "Garanti BBVA", "Türkiye İş Bankası", "Ziraat Bankası"]);
}
assert.equal(exact("government portal", "e-Devlet Kapısı", "en")[0].title, "e-Devlet Gateway");
process.stdout.write("Directory checks passed.\n");
