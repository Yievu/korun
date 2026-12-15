#!/usr/bin/env bash
set -eu

if [[ "$#" != 0 ]]; then
    printf '%s\n' 'Kullanım ./tools/install-linux.sh' >&2
    exit 2
fi

installer=$(readlink -f -- "$BASH_SOURCE")
project_dir=$(cd -- "$(dirname -- "$installer")/.." && pwd -P)
launcher="$project_dir/baslat.sh"
icon="$project_dir/assets/brand/korun-512.png"
bin_dir="$HOME/.local/bin"
menu_dir="$HOME/.local/share/applications"
bin_file="$bin_dir/korun"
menu_file="$menu_dir/korun.desktop"

if [[ ! -x "$launcher" || ! -r "$icon" ]]; then
    printf '%s\n' 'Kurulum için Korun başlatıcısı ve simgesi gerekli.' >&2
    exit 1
fi

if [[ "$bin_file$icon" == *[$'\r\n\t']* ]]; then
    printf '%s\n' 'Kurulum yolu satır sonu veya sekme içeriyor.' >&2
    exit 1
fi

if [[ -e "$bin_file" || -L "$bin_file" ]]; then
    if [[ ! -L "$bin_file" || "$(readlink -f -- "$bin_file")" != "$launcher" ]]; then
        printf 'Mevcut başlatıcı dosyası korunuyor %s\n' "$bin_file" >&2
        exit 1
    fi
fi

desktop_value() {
    printf '%s' "$1" | sed 's/\\/\\\\/g'
}

exec_path=$(printf '%s' "$bin_file" | sed 's/[\\"$`]/\\&/g; s/%/%%/g')
exec_value=$(desktop_value "$exec_path")
icon_value=$(desktop_value "$icon")

mkdir -p -- "$bin_dir" "$menu_dir"
temp_file=$(mktemp -- "$menu_dir/.korun.XXXXXXXX")
trap 'rm -f -- "$temp_file"' EXIT
cat > "$temp_file" <<EOF
[Desktop Entry]
Type=Application
Name=Korun
Name[tr]=Korun
Comment=Local site directory and private web search
Comment[tr]=Yerel kurum dizini ve gizlilik odaklı web araması
Exec=bash "$exec_value"
Icon=$icon_value
Terminal=true
Categories=Network;
EOF

if [[ -e "$menu_file" || -L "$menu_file" ]]; then
    if [[ -L "$menu_file" || ! -f "$menu_file" ]] || ! cmp -s -- "$temp_file" "$menu_file"; then
        printf 'Mevcut menü dosyası korunuyor %s\n' "$menu_file" >&2
        exit 1
    fi
else
    chmod 644 -- "$temp_file"
    ln -T -- "$temp_file" "$menu_file"
fi

if [[ ! -L "$bin_file" ]]; then
    ln -sT -- "$launcher" "$bin_file"
fi
printf '%s\n' 'Korun uygulama menüsüne eklendi. Terminal komutu korun.'
