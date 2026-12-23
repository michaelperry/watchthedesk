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
Only the content ID is accepted. The service reads the public trade catalog
every 16 seconds when it contains lines, or every 45 seconds when empty.
After a new fill is committed, the site can wake the reader sooner with an
empty POST to `/trade-update`. The endpoint never accepts a script, price,
account, URL or other request body. It only signals the background thread.
Multiple signals within three seconds of a check share the next refresh.
Each change to the speaker or script produces a different recording ID.
New entries move ahead of historical receipts. Every line is verified
against its ID before a storage check or synthesis.

The background thread checks the site's storage-only preload URL first.
For a miss, the idle model renders one line and puts it in the local
128-clip trade cache. The thread then requests that clip from the site
using `?prepared=1`. The site forwards that flag and stores the finished
MP3 and mouth timing in its shared bucket. During a rolling deploy the
request can reach another process. It returns an uncached 204 on a miss
without joining the foreground queue. The site can keep serving completed
clips across deploys. The response header `X-Desk-Trade-Ready` on `/healthz` reports
confirmed recordings out of the current catalog. Readiness of the
service itself is independent of that count.

The model has one inference thread. Live audio and listener requests
interrupt speculative work. A listener asking for the same voice and
words takes over the existing job. Two distinct on-demand requests can
wait behind an active trade. A failed item is retried after a minute.

Run `python -m unittest test_trade_clips test_prepare_trades` without
model weights. The production build also runs `test_speech` with the model.
