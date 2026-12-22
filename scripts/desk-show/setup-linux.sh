#!/usr/bin/env bash
# Fresh Ubuntu x86_64 GitHub runner. No signing keys or paid inference needed.
set -euo pipefail
cd "$(dirname "$0")"
: "${RUNNER_TEMP:?}" "${GITHUB_ENV:?}" "${GITHUB_PATH:?}"
kit="$RUNNER_TEMP/desk-media"
mkdir -p "$kit/bin"

# Match the offline studio's English voice pack and quantized CPU model.
model() {
  local src="$1" dest="$kit/$2" sha="$3"
  curl --proto '=https' --proto-redir '=https' --fail --location --silent --show-error \
    --retry 3 --retry-all-errors --connect-timeout 10 --max-time 180 \
    -o "$dest" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$src"
  printf '%s  %s\n' "$sha" "$dest" | sha256sum --check
}
model kokoro-v1.0.int8.onnx kokoro.onnx 6e742170d309016e5891a994e1ce1559c702a2ccd0075e67ef7157974f6406cb
model voices-v1.0.bin voices.bin bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d

if [[ ! -s /usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf ||
      ! -s /usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf ]]; then
  sudo apt-get -o Acquire::Retries=3 update -qq
  sudo apt-get -o Acquire::Retries=3 install -y --no-install-recommends fonts-dejavu-core fonts-dejavu-extra fonts-liberation
fi
python -m pip install --disable-pip-version-check --only-binary=:all: --require-hashes -r requirements-linux.txt
npm ci --ignore-scripts --no-audit --no-fund --include=optional
node -e 'require("@napi-rs/canvas").createCanvas(16,16)'
ffmpeg="$(python -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())')"
ln -sf "$ffmpeg" "$kit/bin/ffmpeg"
"$kit/bin/ffmpeg" -version
printf '%s\n' "$kit/bin" >> "$GITHUB_PATH"
printf 'DESK_KOKORO_DIR=%s\nDESK_ASSETS_DIR=%s/public\n' "$kit" "$GITHUB_WORKSPACE" >> "$GITHUB_ENV"
