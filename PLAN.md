# Korun

**Geçici ad · v0.1 geliştirme planı**

Korun, kendi sunucuna kurabileceğin bir arama motoru. İlk hedefi, Türkiye'deki kullanıcıların bir arama sonucuna tıklamadan önce adresin hangi kuruma ait olduğunu ve varsa taklit belirtilerini anlamasını sağlamak.

## Mevcut durum

Türkçe ve İngilizce arayüzde **Kurumlar**, cihazdaki katalogda arama yapar. **Web**, SearXNG üzerinden sonuç toplar. Web aramasında içerik filtresi, sayfa geçişleri, kaynak motor adları ve şüpheli bağlantıyı açmadan önce hedefi gösteren bir uyarı bulunur. Korun, tanıdığı takip parametrelerini sonuç adreslerinden kaldırır.

API testleri denetimli arama yanıtlarıyla çalışır. İlk sürümden önce temiz bir makinede Docker kurulumunu, dış sağlayıcılardan gelen sonuçları ve aşağıdaki kabul hedeflerini ayrıca doğrulamak gerekiyor. [Kurulum](README.md#kurulum) · [Katkı rehberi](CONTRIBUTING.md) · [API](docs/API.md)

## İlk demo

Kullanıcı **e-Devlet giriş** araması yapar. Ağ bağlantısı gerektirmeyen demo, önceden hazırlanmış üç sonuç gösterir.

| Sonuç adresi | Etiket | Kullanıcıya gösterilen açıklama |
|---|---|---|
| `www.turkiye.gov.tr` | Resmî alan adı | Adres, katalogdaki e-Devlet kaydıyla eşleşiyor. |
| `turkiye.gov.tr.giris.example` | Şüpheli | Adresin başında kurumun adı geçiyor. Asıl alan adı **giris.example**. |
| `vatandas-rehberi.example` | Bilinmiyor | Bu adres hakkında yeterli bilgimiz yok. |

Kullanıcı **Neden?** seçeneğiyle kuralı, varsa [kurumun kendi açıklamasını](https://www.turkiye.gov.tr/bilgilendirme?konu=guvenlik) ve son doğrulama tarihini görür. Örnek adresler tıklanamaz. Gerçek aramada demo verileri kullanılmaz.

**Resmî alan adı** etiketi yalnızca adres eşleşmesini gösterir. Sayfanın içeriği için güvenlik garantisi vermez. Bir haberin başlığında kurumun adının geçmesi tek başına uyarı sebebi değildir.

## İlk sürümün mimarisi

| Bileşen | Görev |
|---|---|
| Web arayüzü | FastAPI yerel HTML, CSS ve JavaScript dosyalarını sunar. Uyarılar renk ve metinle gösterilir. Çevrimdışı demo aynı dosyalarla çalışır. |
| Korun API | FastAPI ile sorguyu alır, sonuçları düz metin olarak işler ve her sonuca yerel analiz bulgularını ekler. |
| SearXNG | Ayrı bir iç serviste çalışır. Seçilen arama sağlayıcılarından sonuç toplar. [Arama API'si](https://docs.searxng.org/dev/search_api.html) üzerinden POST kullanılır, JSON çıktısı iç serviste açılır. |
| Yerel analiz | Ağ erişimi gerektirmeden çalışır. Alan adını ayrıştırır, kurum kataloğuyla karşılaştırır ve gerekçe üretir. Arama servisinden bağımsız test edilebilir. |
| Kurum kataloğu | Sürüm takibinde tutulan veri dosyalarında kurum adı, onaylı adresler, alt alan adı kapsamı, birincil kaynak ve kontrol tarihi bulunur. İlk sürümde veritabanı gerekmez. |

### Gizlilik ve hata durumları

- Arama sorgusu seçilen dış arama sağlayıcılarına ulaşır. Arayüz bunu açıkça belirtir. Bağlantı kontrolü için sonuçlar başka bir değerlendirme hizmetine gönderilmez. [SearXNG veri akışı](https://docs.searxng.org/dev/search_api.html)
- Varsayılan kurulumda hesap, arama geçmişi ve izleme betiği yoktur. Sorgu adres çubuğuna yazılmaz. Sürüm doğrulamasında hata günlükleri, ters vekil sunucu ve kalıcı depolama da incelenecek.
- Korun bir sonucu göstermek için hedef siteye önceden bağlanmaz. Simge veya önizleme almak için de istek atmaz. Kullanıcı tıkladığında hedef siteye tarayıcısıyla doğrudan bağlanır.
- SearXNG yanıt vermezse kullanıcı tekrar deneyebilir. Analiz çalışmazsa sonuçlarda açıkça **Kontrol yapılamadı** yazar. Bu durum, analizin tamamlandığı **Bilinmiyor** durumundan ayrıdır.
- Alan adı karşılaştırması için standart URL ayrıştırma, Unicode alan adı dönüşümü ve tldextract ile gelen yerel [Public Suffix List](https://publicsuffix.org/) kopyası kullanılır. Katalogda açıkça onaylanmamış alt alan adları otomatik olarak resmî sayılmaz.

## Uygulama sırası

Her satır bağımsız olarak incelenebilecek bir geliştirme aşamasını gösterir.

| Görev | Teslim | Tamamlanma ölçütü |
|---|---|---|
| 01 · Çevrimdışı demo | Örnek sonuçlar ve TR/EN arayüz | Üç örnek doğru etiketi ve gerekçeyi gösterir. Klavyeyle kullanılabilir. Hiçbir dış istek yapılmaz. |
| 02 · Kurum kataloğu | Kamu, banka ve kargo alanlarından ilk 10 kurum | Her kaydın birincil kaynağı, kapsamı, tarihi ve inceleyen kişi bilgisi bulunur. Kaynaksız kayıt yayımlanmaz. |
| 03 · Adres analizi | Katalog eşleşmesi ve taklit uyarıları | Benzer yazım, yanıltıcı alt alan adı ve karıştırılabilen karakter örnekleri test edilir. Katalogda bulunmamak tek başına şüphe sayılmaz. |
| 04 · Canlı arama | SearXNG, API ve arayüz bağlantısı | Gerçek sonuçlar yerel kontrolden geçer. Boş yanıt, zaman aşımı ve analiz hatası ayrı biçimde gösterilir. |
| 05 · İlk etiketli sürüm | Docker Compose, iki dilde README, demo kaydı ve test raporu | Aşağıdaki hedefler ölçülür. Lisans ve veri kullanım koşulları sürüm öncesinde netleştirilir. |

### v0.1 kabul hedefleri

Bu rakamlar planlama hedefleridir. Henüz ölçüm yapılmadı.

- Docker hazır bir makinede temiz kurulum 10 dakika içinde tamamlanır. Test ortamı ve indirme süresi rapora eklenir.
- Ayrı tutulan 100 sentetik taklit adresinden en az 90'ı işaretlenir. 100 meşru örnekten en fazla 2'si yanlış uyarı alır. Bu ölçüm gerçek dünyadaki başarı oranı olarak sunulmaz.
- 20 sonucun yerel kontrolü, denemelerin en az %95'inde 100 ms altında tamamlanır. Dış arama süresi ayrıca raporlanır.
- Benzersiz bir deneme sorgusu, başarılı ve hatalı isteklerden sonra uygulamanın günlüklerinde veya kalıcı dosyalarında bulunmaz.
- Her iki dilde arama, gerekçe açma, boş sonuç ve hata durumları doğrulanır.

## Sonraki sürümler

| Sürüm | Hedef |
|---|---|
| v0.2 | Kullanım koşulları uygun tehdit listelerini yerelde güncelle. **Zararlı olarak listelenmiş** uyarısında kaynak ve tarih göster. Güncel liste eşleşmesi varsa resmî alan adı etiketinden önce göster. Eski veriyi açıkça belirt. |
| v0.3 | Takip parametresi temizliğini ayarlanabilir hâle getir. Yanlış uyarı bildiriminde göndermeden önce paylaşılacak içeriği göster. |
| v1.0 | Gizlilik ve erişilebilirlik kontrollerini, güncelleme rehberini, katkı kurallarını ve tekrarlanabilir test raporunu tamamla. |
| Daha sonra | İhtiyaç doğrulanırsa yerel bir modelin mevcut uyarıları sadeleştirmesini dene. Model tek başına bir adresin güvenli olduğuna karar vermesin. |

## Ana sayfa

Arama alanı mavi gökyüzünün ortasında yer alır. Kar baykuşları ve buzlu kıyı alt bölümde görünür. Dikey ve yatay ekranlar için ayrı çizimler kullanılır. Çizimler, yazı tipleri ve simgeler yerel dosyalardan yüklenir. Kurulum ve deneme adımları [README](README.md) dosyasında yer alır.
