<p align="center">
  <img src="assets/brand/korun-cover.webp" width="100%" alt="Korun — Buzlu kıyıda dört kar baykuşu ve kilitli baykuş simgesi">
</p>

<p align="center"><strong>Aradığın siteyi bul. Bağlantıyı açmadan önce nereye gittiğini gör.</strong></p>
<p align="center">
  <a href="README.en.md">English</a> ·
  <a href="#kurulum">Kurulum</a> ·
  <a href="docs/API.md">API</a> ·
  <a href="CONTRIBUTING.md">Katkı rehberi</a> ·
  <a href="PLAN.md">Yol haritası</a>
</p>

**Korun**, kendi bilgisayarında çalıştırabileceğin bir arama motoru. Web sonuçlarını [SearXNG](https://docs.searxng.org/) üzerinden toplar. Her bağlantının alan adını [kurum kataloğuyla](korun/catalog.json) karşılaştırır ve olası taklitleri nedenleriyle gösterir. Arayüz Türkçe ve İngilizce çalışır.

## İlk aramanı yap

Depoyu indirdikten sonra [korun/web/index.html](korun/web/index.html) dosyasını tarayıcında aç. **Kurumlar** sekmesinde `kargo takip`, `GİB` veya `e-Devlet giriş` ara. Bu dizin cihazında çalışır. Bir sonuca tıkladığında kurumun sitesine gidersin.

**Nasıl çalışır? → Örnek aramayı gör** seçeneğiyle üç adresi karşılaştır. **Neden?** düğmesi eşleşen kuralı ve varsa kurumun kaynak sayfasını gösterir.

| Gördüğün adres | Etiket | Gerekçe |
| --- | --- | --- |
| `www.turkiye.gov.tr` | **Resmî alan adı** | Tam adres e-Devlet kaydıyla eşleşiyor. |
| `turkiye.gov.tr.giris.example` | **Şüpheli** | Başta e-Devlet adresi görünse de asıl alan adı **giris.example**. |
| `vatandas-rehberi.example` | **Bilinmiyor** | Katalog ve benzerlik kuralları bu adres için yeterli bilgi vermiyor. |

Bunlar çevrimdışı demo örnekleri. Canlı aramada şüpheli bir bağlantıyı açmadan önce hedefi tekrar görebilir ve vazgeçebilirsin. **Resmî alan adı** etiketi sayfa içeriğinin güvenli olduğunu garanti etmez.

## Kurulum

**Web** araması ve yapıştırdığın bağlantıların kontrolü için yerel sunucuyu başlat. Linux’ta Docker Compose, curl, OpenSSL ve tarayıcıyı otomatik açmak için xdg-open gerekir. Proje klasöründe şu komutu çalıştır.

```sh
./baslat.sh
```

İlk çalıştırmada başlatıcı, eksikse `.env` dosyasını oluşturur ve servisler hazır olduğunda [127.0.0.1:8000](http://127.0.0.1:8000/) adresini açar. Docker’a erişemezse çevrimdışı kurum dizinini açar. Linux uygulama menüsüne simge eklemek için `./tools/install-linux.sh` çalıştır. Servisleri `docker compose down` ile durdurabilirsin.

<details>
<summary>Docker Compose ile elle başlatma</summary>

Docker Compose ve OpenSSL bulunan bir POSIX kabuğunda proje klasöründen çalıştır. Mevcut bir `.env` kullanıyorsan içinde `SEARXNG_SECRET` tanımlı olmalı.

```sh
if [ ! -e .env ]; then
  (umask 077 && secret=$(openssl rand -hex 32) && printf 'SEARXNG_SECRET=%s\n' "$secret" > .env)
fi
docker compose up --build -d
```

[Korun’u aç](http://127.0.0.1:8000/). [Servis durumunu](http://127.0.0.1:8000/ready) kontrol edebilirsin. İlk açılışta imajların indirilmesi zaman alabilir.

</details>

## Araman nereye gider?

| İşlem | Veri akışı |
| --- | --- |
| **Kurumlar** | Tarayıcın yerel dizini tarar. Sorgu cihazında kalır. |
| **Web** | Korun, sorgunu SearXNG üzerinden dış arama motorlarına iletir. Varsayılan olarak açık olan **Güvenli arama**, destekleyen motorlardan yetişkin içeriğini filtrelemelerini ister. |
| **Bağlantı kontrolü** | `https://`, `http://` veya `www.` ile başlayan bir adresi yapıştır. Korun sunucusu alan adını hedef siteye bağlanmadan kontrol eder. |

Korun arama geçmişi tutmaz. Dış arama motorlarının ve açtığın sitelerin kendi gizlilik kuralları geçerlidir. İçerik filtresi her sonucu engelleyemeyebilir.

---

<p align="center">
  <a href="assets/brand/README.md"><img src="assets/brand/korun-192.png" width="60" height="60" alt="Korun uygulama simgesi"></a><br>
  <a href="assets/brand/README.md">Simgeler ve çizimler</a> · <a href="CONTRIBUTING.md">Kataloğa kurum ekle</a>
</p>
