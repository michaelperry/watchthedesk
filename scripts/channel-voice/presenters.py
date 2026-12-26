"""Optional on-air leads. Alex stays in the unsuffixed program slot."""

# Kokoro voice and tempo, in picker order. Use the voice's own English
# dialect for pronunciation (b = British, a = American).
PRESENTERS = {
    'lena': ('bf_emma', 1.045),
    'marcus': ('bm_lewis', .955),
    'maya': ('af_bella', 1.015),
    'june': ('bf_isabella', .96),
    'diego': ('am_fenrir', .97),
}
LEAD_SUFFIX = '(?:-(' + '|'.join(PRESENTERS) + '))?'
