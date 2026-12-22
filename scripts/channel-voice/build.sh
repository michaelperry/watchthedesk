#!/usr/bin/env bash
set -euo pipefail
python -m pip install --only-binary=:all: piper-tts==1.9.2 onnxruntime==1.32.0 numpy==2.5.5 lameenc==1.9.0
for suffix in onnx onnx.json; do
  curl --fail --silent --show-error --location --retry 3 --max-time 200 -o "voice.$suffix" \
    "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/libritts_r/medium/en_US-libritts_r-medium.$suffix"
done
sha256sum --check <<'SUMS'
10bb85e071d616fcf4071f369f1799d0491492ab3c5d552ec19fb548fac13195  voice.onnx
b471dc60d2d8335e819c393d196d6fbf792817f40051257b269878505bc9afb3  voice.onnx.json
SUMS
