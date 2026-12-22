# The Desk shared voice service

Run `bash build.sh` with Python 3.12 on Linux, then `python server.py`. The service listens on PORT (default 8000). A single process serializes inference and caches 128 recordings. Check /healthz for readiness. The service needs no microphone, account credentials, or paid model API.

The only speech input is the current public program at https://watchthedesk.com/desk/channel. A GET to /air/{minute-start-ms}/{cue-offset-seconds}.mp3 only accepts scheduled offsets in the current UTC minute. The site worker stores one winning MP3 per cue for all listeners. The player skips to the current position when joining late. If a service is unavailable the captions continue.

The fixed voice IDs use [Piper LibriTTS-R medium](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/libritts_r/medium), trained on the [LibriTTS-R corpus](https://www.openslr.org/141/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Audio is synthesized, normalized and encoded to MP3. No training recordings are redistributed by this service.
