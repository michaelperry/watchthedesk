# The Desk shared voice service

Run `bash build.sh` with Python 3.12 on Linux, then `python server.py`. The service listens on PORT (default 8000). A single process serializes inference and caches 128 recordings. Check /healthz for readiness. No microphone, account credentials or paid model API are required.

The shared show reads the current public program at https://watchthedesk.com/desk/channel. GET /air/{minute-start-ms}/{cue-offset-seconds}.mp3 accepts scheduled offsets in the current UTC minute and the imminent minute during the last 15 seconds. The worker caches a single winning recording and its mouth timing for all viewers.

[Hexgrad Kokoro 82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M) supplies five synthetic voices for Alex, Grok, Claude, Muse and Dot through the [ONNX Community export](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0). The build verifies the pinned assets and modifies the local graph to expose token durations and bound speaking tempo before synthesis. Piper supplies the English eSpeak phonemizer. The client gets MP3 audio only, plus an optional X-Desk-Mouth header for Alex. Its letter and number pairs encode mouth shapes and durations in 25 ms frames, starting before MP3 encoding. The browser can use the acoustic signal alone if the header is unavailable.

Run `python -m unittest test_speech` after the build to check the local voices and timing without a network request.

## Automatic deployment

Push changes under `scripts/channel-voice/` to the `desk-channel-voices` branch. Markdown-only edits are excluded. The [voice deployment workflow](../../.github/workflows/desk-voices-deploy.yml) also runs on edits to its own file. It uses the encrypted GitHub Actions secret `RENDER_VOICES_DEPLOY_HOOK` to ask Render to build the latest branch tip. Compute and Blueprint changes remain separate.

A successful Actions run confirms that Render accepted the request. Check the commit and build result on [Render](https://dashboard.render.com/web/srv-dckah8l9el5s73c2nd1g), then check `/healthz` and a published cue. If the request times out, check for a queued or active build before triggering another release.

## Trade commentary

The Trades view requests a specific explanation with
GET /trade/<64 lowercase hex digits>.mp3. The service verifies the speaker
and line against the published Desk paper ledger catalog before synthesis.
Only the content ID is accepted. A separate cache holds 48 clips. Two distinct
requests can wait behind one active recording. Only one trade at a time
enters the shared inference queue so live audio can run between requests.
Run python -m unittest test_trade_clips without model weights.
