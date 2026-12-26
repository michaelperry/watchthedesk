"""Optional on-air leads. Alex stays in the unsuffixed program slot."""

# Kokoro voice and tempo, in picker order. Use the voice's own English
# dialect for pronunciation (b = British, a = American).
PRESENTERS = {
    'lena': ('bf_emma', .965),
    'marcus': ('bm_lewis', .955),
    'maya': ('af_bella', 1.015),
    'june': ('bf_isabella', .96),
    'diego': ('am_fenrir', .97),
}
LEAD_SUFFIX = '(?:-(' + '|'.join(PRESENTERS) + '))?'


def presenter_name(lead):
    """Saved desks and voice routes keep the original seat identifier."""
    return 'Sasha' if lead == 'lena' else lead.title()
