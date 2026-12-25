#!/usr/bin/env bash
set -euo pipefail
python -m pip install --only-binary=:all: piper-tts==1.9.2 onnxruntime==1.32.0 numpy==2.5.5 lameenc==1.9.0 onnx==1.20.1
base="https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231"
for file in tokenizer.json onnx/model_quantized.onnx voices/{af_heart,am_michael,am_puck,af_sarah,am_onyx,bf_emma,bm_lewis}.bin; do
  curl --fail --silent --show-error --location --retry 3 --max-time 200 -o "${file##*/}" "$base/$file"
done
sha256sum --check <<'SUMS'
fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478  model_quantized.onnx
77a02c8e164413299b4b4c403b14f8e0e1c1b727db4d46a09d6327b861060a34  tokenizer.json
d583ccff3cdca2f7fae535cb998ac07e9fcb90f09737b9a41fa2734ec44a8f0b  af_heart.bin
1d1f21dd8da39c30705cd4c75d039d265e9bc4a2a93ed09bc9e1b1225eb95ba1  am_michael.bin
fcf73c989033e9233e0b98713eca600c8c74dcc1614b37009d5450ff4a2274a0  am_puck.bin
4409fbc125afabacc615d94db5398d847006a737b0247d6892b7a9a0007a2f0a  af_sarah.bin
da5d135b424164916d75a68ffb4c2abce3d7d5ccc82dd1ee6cf447ce286145e6  am_onyx.bin
669fe0647f9dd04fcab92f1439a40eeb4c8b4ab1f82e4996fe3d918ce4a63b73  bf_emma.bin
b8f671cef828c30e66fdf0b0756a76bba58f6bb3398cbbf27058642acbcedb97  bm_lewis.bin
SUMS
python prepare_model.py
python -m unittest test_speech test_trade_clips test_prepare_trades test_prepare_live
