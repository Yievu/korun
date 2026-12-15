#!/usr/bin/env bash
set -eu

case "$#" in
    0) open_browser=true ;;
    1)
        if [[ "$1" != --no-open ]]; then
            printf '%s\n' 'Kullanım ./baslat.sh [--no-open]' >&2
            exit 2
        fi
        open_browser=false ;;
    *)
        printf '%s\n' 'Kullanım ./baslat.sh [--no-open]' >&2
        exit 2 ;;
esac

launcher=$(readlink -f -- "$BASH_SOURCE")
cd -- "$(dirname -- "$launcher")"
site_url=http://127.0.0.1:8000

open_page() {
    if [[ "$open_browser" == true ]] && ! xdg-open "$1" >/dev/null 2>&1; then
        printf 'Tarayıcıda açılacak adres %s\n' "$1" >&2
        return 1
    fi
}

use_directory() {
    printf '%s\n' "$1" >&2
    printf 'Yerel kurum dizini %s/korun/web/index.html\n' "$PWD" >&2
    open_page "$PWD/korun/web/index.html" || true
    exit 1
}

probe() {
    curl --disable --noproxy '*' --silent --fail --connect-timeout 1 --max-time 2 \
        "$site_url$1"
}

live_search_ready() {
    local schema
    [[ "$(probe /health)" == '{"status":"ok"}' ]] || return 1
    [[ "$(probe /ready)" == '{"status":"ready"}' ]] || return 1
    schema=$(probe /openapi.json) || return 1
    [[ "$schema" == *'"/api/search":{"post":'* && "$schema" == *'"/api/analyze":{"post":'* ]]
}

create_secret_file() (
    set +x
    umask 077
    local secret temp_file
    secret=$(openssl rand -hex 32) || exit 1
    temp_file=$(mktemp -- .env.tmp.XXXXXXXX) || exit 1
    trap 'rm -f -- "$temp_file"' EXIT
    printf 'SEARXNG_SECRET=%s\n' "$secret" > "$temp_file" || exit 1
    ln -T -- "$temp_file" .env 2>/dev/null || [[ -e .env || -L .env ]]
)

if ! command -v curl >/dev/null 2>&1; then
    use_directory 'Canlı aramayı doğrulamak için curl gerekli.'
fi
if live_search_ready; then
    printf 'Korun hazır %s/\n' "$site_url"
    open_page "$site_url/"
    exit
fi

if ! docker compose version >/dev/null 2>&1; then
    use_directory 'Canlı aramayı başlatmak için Docker ve Docker Compose gerekli.'
fi
if ! server_version=$(docker info --format '{{.ServerVersion}}' 2>/dev/null) ||
    [[ -z "$server_version" || "$server_version" == '<no value>' ]]; then
    use_directory 'Docker hizmetine erişilemedi. Hizmet kapalı olabilir veya kullanıcı erişimi eksik olabilir.'
fi
if [[ ! -e .env && ! -L .env ]] && ! create_secret_file; then
    use_directory 'SearXNG için yerel ayar dosyası oluşturulamadı. OpenSSL ve dizine yazma izni gerekli.'
fi
if ! docker compose -f compose.yaml config --quiet >/dev/null 2>&1; then
    use_directory 'Docker Compose yapılandırması yüklenemedi. .env dosyasındaki SEARXNG_SECRET ayarını kontrol edin.'
fi

printf '%s\n' 'Korun başlatılıyor. İlk kurulumda Docker imajlarının indirilmesi zaman alabilir.'
if ! docker compose -f compose.yaml up -d --build >/dev/null 2>&1; then
    use_directory 'Docker Compose hizmetleri başlatamadı. İmajları indirmek için ağ erişimini ve 8000 numaralı bağlantı noktasının durumunu kontrol edin.'
fi

deadline=$((SECONDS + 45))
until (( SECONDS >= deadline )); do
    if live_search_ready; then
        printf 'Korun hazır %s/\n' "$site_url"
        open_page "$site_url/"
        exit
    fi
    sleep 1
done
use_directory 'Yerel arama servisi bekleme süresi içinde hazır olmadı.'
