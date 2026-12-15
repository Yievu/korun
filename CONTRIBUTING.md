# Korun’a katkı

Yeni bir kurum ekleyebilir, hatalı bir uyarıyı örnekle açıklayabilir veya Türkçe ve İngilizce arayüzü iyileştirebilirsin. Küçük, tek konulu değişikliklerin incelenmesi daha kolay olur.

## Kurum eklemek

1. Kurumun kendi sitesinde veya ilgili kamu kaynağında yayımlanmış tam sunucu adını bul. Arama sonucu başlığını tek başına kaynak olarak kullanma.
2. [Kataloğa](korun/catalog.json) kurum adını, onaylı sunucu adlarını, kaynak adresini, doğrulama tarihini ve inceleyen kişinin herkese açık kullanıcı adını ekle. Alan adlarını küçük harflerle ve gerekiyorsa Punycode biçiminde kaydet. Her alt alan adını ayrı doğrula.
3. Gerekliyse [dizin üreticisine](tools/build-standalone.py) Türkçe ve İngilizce arama terimleri ekle. Yeni kaydı hem eşleşmesi hem de eşleşmemesi gereken bir sorguyla sına.
4. `python3 tools/build-standalone.py --directory-only` çalıştır. Üretilen `korun/web/directory.js` dosyasını katalogla aynı değişikliğe ekle.

## Yerel kontroller

Python 3.13 ve Node.js 22 ile proje dizininde çalıştır. Aşağıdaki kontroller canlı arama sağlayıcısı gerektirmez.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m unittest discover -s tests -v
node --check korun/web/app.js
node --check korun/web/directory.js
node --test tests/test_directory.cjs
bash -n baslat.sh
bash -n tools/install-linux.sh
```

Arayüz testi için jsdom’u geçici bir klasöre kur. Test, ağ isteklerini örnek yanıtlarla karşılar. Komutlar Bash içindir.

```bash
ui_dir=$(mktemp -d)
npm install --prefix "$ui_dir" --no-save --no-package-lock --ignore-scripts jsdom@28.1.0
NODE_PATH="$ui_dir/node_modules" node tests/test_ui.cjs
```

Tek dosyalık çevrimdışı sürümü üretmek için `.venv/bin/python tools/build-standalone.py --output /tmp/korun.html` çalıştır ve dosyayı tarayıcıda aç. Arayüz değişikliklerinde iki dili, dar ekranı ve klavyeyle gezinmeyi dene. Örnek arama dışarıya sorgu göndermemeli.

## Değişikliğini paylaşmak

Pull request açıklamasına sorunu, beklenen davranışı ve çalıştırdığın testleri yaz. Katalog değişikliklerinde birincil kaynak bağlantısını ekle. Arayüzdeki metinler değiştiyse iki dilde de kontrol et.

Herkese açık bildirimlerde `.env` dosyanı, erişim anahtarlarını, özel bağlantılarını veya gerçek arama geçmişini paylaşma. Adres örnekleri için `.example` kullan. Bir güvenlik açığı bulursan, teknik ayrıntıları herkese açık bir issue’ya eklemeden önce depo sahibine özel olarak bildir.

## Contributing in English

When adding an organization, use a first-party source for each exact hostname. Include the verification date and a public reviewer handle in [the catalog](korun/catalog.json). Add relevant search terms in [the generator](tools/build-standalone.py), run `python3 tools/build-standalone.py --directory-only` and commit the generated directory alongside the source. Run the local checks above. In your pull request, explain the change and how you tested it. Use synthetic examples and keep credentials, real queries and sensitive URLs out of public reports.
