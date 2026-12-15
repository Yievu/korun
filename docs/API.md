# Korun API

[Kurulum](../README.md#kurulum) · [English setup](../README.en.md#setup) · [Yerel OpenAPI şeması](http://127.0.0.1:8000/openapi.json)

## Bağlantı kontrolü

`POST /api/analyze` bir HTTP veya HTTPS adresi alır. En fazla 4096 karakter kabul eder. Hedef sayfayı yüklemeden tam sunucu adını ve asıl alan adını inceler.

```sh
curl -sS http://127.0.0.1:8000/api/analyze \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://turkiye.gov.tr.giris.example"}'
```

Yanıttaki `status` değeri `suspicious`, `reason` değeri `brand_in_subdomain` olur. `hostname` alanı adresin tamamını, `domain` alanı ise `giris.example` değerini gösterir. `organization`, `source` ve `verified_at` alanları varsa karşılaştırmada kullanılan kurum kaydını açıklar.

| Durum | Anlamı |
| --- | --- |
| `official` | Tam sunucu adı katalogda yer alıyor. İçerik incelenmedi. |
| `suspicious` | Yanıltıcı alt alan adı veya benzer yazım tespit edildi. |
| `unknown` | Kontrol tamamlandı. Kurum eşleşmesi veya taklit belirtisi bulunamadı. |
| `error` | Arama sonuçlarından birinin kontrolü tamamlanamadı. Diğer sonuçlar gösterilebilir. |

## Web araması

`POST /api/search`, [SearXNG](https://docs.searxng.org/dev/search_api.html) üzerinden dış arama motorlarına sorgu gönderir.

```sh
curl -sS http://127.0.0.1:8000/api/search \
  -H 'Content-Type: application/json' \
  -d '{"query":"millî parklar","language":"tr","page":1,"safe_search":true}'
```

| Alan | Kabul edilen değerler | Varsayılan |
| --- | --- | --- |
| `query` | Boşluklar kırpıldıktan sonra 1–300 karakter | Zorunlu |
| `language` | `tr`, `en` | `tr` |
| `page` | 1–10 | 1 |
| `safe_search` | `true`, `false` | `true` |

Yanıt `page`, `results` ve `has_more` alanlarını içerir. Her sayfada en fazla 20 sonuç bulunur. Sağlayıcı sayfa bilgisi vermiyorsa `has_more` sonraki sayfayı denemeye izin verir. Sonraki sayfa boş olabilir.

Bir sonuçta `url`, `title`, `snippet`, `analysis` ve mevcutsa `sources` bulunur. `sources` sonucu veren arama motorlarını, `analysis.source` ise katalogdaki kurumun kaynak sayfasını gösterir. İstemciler başlık ve açıklamayı düz metin olarak göstermelidir.

Korun yinelenen hedefleri eler ve tanıdığı takip parametrelerini kaldırır. İmza veya erişim anahtarı belirtisi taşıyan sorgu dizelerini olduğu gibi bırakır.

## Servis durumu ve hatalar

- `GET /health` Korun API’sinin yanıt verdiğini gösterir.
- `GET /ready` SearXNG’nin sağlık uç noktasını sorgular. Başarıda 200, hizmete erişilemezse 503 döner. Dış arama motorlarına deneme sorgusu göndermez.
- Geçersiz istekler 422, arama servisi hataları 502, tekil adres kontrolü hizmet hataları 503 ve arama zaman aşımları 504 döner. Hata kodu JSON yanıtının `detail` alanındadır.

Compose dışında `SEARXNG_URL` varsayılan olarak `http://127.0.0.1:8080` adresini kullanır. SearXNG’de JSON çıktısını aç. `APP_NAME` ile sunucunun sunduğu arayüz adını ve API başlığını değiştirebilirsin.
