<p align="center"><img src="assets/brand/korun-192.png" alt="Korun simgesi, kanadında kapalı kilit olan beyaz baykuş" width="112" height="112"></p>

# Korun

Korun, bir arama sonucundaki adresin hangi kuruma benzediğini ve neden şüpheli göründüğünü açıklar. Adres kontrolü kendi makinenizde çalışır. Hedef sayfayı ziyaret etmez.

Arama kutusuna bir konu yazabilir ya da kontrol etmek istediğiniz tam bağlantıyı yapıştırabilirsiniz. **Web araması** için [SearXNG](https://docs.searxng.org/dev/search_api.html) ve internet bağlantısı gerekir. **Adres kontrolü** kendi Korun sunucunuzda çevrimdışı da çalışır.

## Kurulumsuz önizleme

Bu depoyu bilgisayarınıza indirdikten sonra [korun/web/index.html](korun/web/index.html) dosyasını tarayıcınızda açın. **Nasıl çalışır?** menüsünden **Örnek aramayı gör** seçeneğini kullanarak e-Devlet örneğindeki üç farklı adresi karşılaştırın. Demo sırasında dışarıya sorgu gönderilmez. Kendi sorgularınızı ve adreslerinizi denemek için yerel sunucuyu başlatın.

## Docker Compose ile çalıştırma

Proje dizininde Docker Compose ve OpenSSL kullanarak ilk kurulumda SearXNG için rastgele bir anahtar üretin. Mevcut bir `.env` varsa `SEARXNG_SECRET` değerinin tanımlı olduğundan emin olun.

```sh
test -e .env || openssl rand -hex 32 | sed 's/^/SEARXNG_SECRET=/' > .env
chmod 600 .env
docker compose up --build
```

[Korun ana sayfasını açın](http://127.0.0.1:8000/). Arayüz ve API aynı adreste çalışır. SearXNG, Compose ağı içinde kalır. İlk açılışta arama servisi API'den daha geç hazır olabilir. Durdurmak için `docker compose down` kullanın.

## İlk kontrol

İkinci terminalde aşağıdaki isteği deneyin. `.example` uzantısı örnekler içindir.

```sh
curl -sS http://127.0.0.1:8000/api/analyze \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://turkiye.gov.tr.giris.example"}'
```

Bu örnekte sonuç `suspicious` olur. Adresin başında `turkiye.gov.tr` görünse de asıl alan adı `giris.example` olur. Uyarı gerekçesi `brand_in_subdomain` olarak döner.

| İstek | İşlev |
|---|---|
| `GET /health` | API'nin yanıt verdiğini gösterir. Arama sağlayıcılarını sınamaz. |
| `POST /api/analyze` | JSON gövdesindeki `url` değerini yerel olarak kontrol eder. |
| `POST /api/search` | `query` ile arar. `language` için `tr` veya `en`, `page` için 1–10 kabul eder. Varsayılanlar `tr` ve 1'dir. En fazla 20 sonuç döner. |
| `GET /openapi.json` | İstek ve yanıt şemalarını verir. |

Canlı arama örneği

```sh
curl -sS http://127.0.0.1:8000/api/search \
  -H 'Content-Type: application/json' \
  -d '{"query":"millî parklar","language":"tr","page":1}'
```

### Bir sonucu yorumlama

| Durum | Anlamı |
|---|---|
| `official` | Tam sunucu adı [kurum kataloğunda](korun/catalog.json) yer alıyor. Sayfa içeriğinin güvenli olduğu garanti edilmez. |
| `suspicious` | Adres, bilinen bir kurumu taklit ediyor olabilir. Kurum ve kaynak alanları karşılaştırma için kullanılır. |
| `unknown` | Kontrol tamamlandı. Yeterli kanıt bulunamadı. |
| `error` | Bu arama sonucunun adresi kontrol edilemedi. Diğer sonuçlar gösterilebilir. |

Geçersiz istekler 422, arama hizmeti hataları 502, tekil adres kontrolü hizmet hataları 503 ve arama zaman aşımları 504 döner. İstemci, başlıkları ve açıklamaları düz metin olarak göstermelidir.

### Gizlilik ve kapsam

Arama sorguları SearXNG üzerinden seçilen dış arama sağlayıcılarına ulaşır. Korun sorgu geçmişi veya kullanıcı profili oluşturmaz. Dış hizmetlerin ve kendi eklediğiniz sunucuların günlük ayarlarını ayrıca inceleyin. İstemci bir bağlantıyı açtığında hedef siteye doğrudan bağlanır.

Yerel kurallar adresi ve katalog kayıtlarını karşılaştırır. Sayfa içeriği, yönlendirmeler ve zararlı yazılımlar taranmaz. Alan adı ayrıştırması `tldextract` paketindeki çevrimdışı [Public Suffix List](https://publicsuffix.org/) kopyasına dayanır. Paket ve katalog güncellemelerinde eşleşme testlerini tekrar çalıştırın.

## Python ile geliştirme

Python 3.13 ve uv ile proje dizininden çalıştırın.

```sh
uv venv --python 3.13
uv pip install -r requirements.txt
.venv/bin/python -m unittest discover -s tests -v
.venv/bin/python -m uvicorn korun.main:app --host 127.0.0.1 --port 8000 --no-access-log
```

Testler dış arama sağlayıcılarına bağlanmaz. Docker dışında canlı arama için `SEARXNG_URL` varsayılan olarak `http://127.0.0.1:8080` adresini kullanır. SearXNG ayarlarında JSON çıktısı açık olmalıdır. `APP_NAME` ile sunucunun sunduğu arayüzdeki adı ve API başlığını değiştirebilirsiniz.

[Geliştirme planı](PLAN.md) · [Proje ve uygulama simgeleri](assets/brand/README.md)
