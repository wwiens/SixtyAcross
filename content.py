"""Site content for Sixty Across.

Kept in plain Python so it can later move to a database or CMS without
touching the templates.
"""

SITE = {
    "name": "Sixty Across",
    "tagline": "Your day, at a glance",
    "description": (
        "Sixty Across lays your day out as a line, morning to midnight, with your "
        "schedule on it. An 8.8-inch day clock for the desk, shelf or nightstand."
    ),
    # Open questions from the brief: set these once decided.
    # When None, the CTA text/button falls back or is hidden.
    "cta_text": None,  # e.g. "Kits ship in March. $149 including the panel."
    "repo_url": "https://github.com/wwiens/linealtime",
}

NAV = [("home", "Home"), ("library", "Faces"), ("firmware", "Firmware")]

FEATURED = [
    ("Vesper", "vesper.png", "Brass trim, a walnut case and a live seconds dial."),
    ("Stillwater", "stillwater.png", "A landscape with a moving reflection."),
    ("Marantz", "marantz.png", "A receiver with a tuning needle that follows the time."),
]

# Built-in day faces in swipe order, then Nightstand.
FACES = [
    {
        "name": "Spectrum Ruler",
        "img": "03_spectrum.png",
        "text": "72 quarter-hour bars on a red-to-green-to-blue ramp. The current quarter glows; events are strips beneath it.",
    },
    {
        "name": "Walnut Day Bar",
        "img": "04_walnut.png",
        "text": "A ruler on dark wood with Morning, Afternoon and Evening, and a medal-headed pin that walks along the day.",
    },
    {
        "name": "Glow Columns",
        "img": "05_glow.png",
        "text": "24 hour tiles. Events fill the hours they cover with a glow; a white line marks now.",
    },
    {
        "name": "Daylight Band",
        "img": "06_daylight.png",
        "text": "The day as a sky gradient through sunrise, noon and sunset, with past hours shaded.",
    },
    {
        "name": "Split-Flap",
        "img": "07_flap.png",
        "text": "A departure board: hours, minutes, seconds, day and date on flaps that fall over as they change.",
    },
    {
        "name": "Words",
        "img": "07c_words.png",
        "text": "The time as a sentence: “It’s just gone quarter past nine on a Tuesday morning.”",
    },
    {
        "name": "Lunar Phase",
        "img": "07d_moon.png",
        "text": "Tonight’s moon in its real phase, how much is lit, and the days to the next full and new moon.",
    },
    {
        "name": "Typewriter Tape",
        "img": "07e_tape.png",
        "text": "Each minute is typed onto a paper ribbon that drifts off to the left. Quarter hours are in red.",
    },
    {
        "name": "World Bands",
        "img": "world-bands.png",
        "text": "Line up local time with three other cities and find overlapping work hours.",
    },
    {
        "name": "Light Bank",
        "img": "light-bank.png",
        "text": "Five-minute bars light up across the day. Taller marks show the quarters and hours.",
    },
    {
        "name": "Still Water",
        "img": "still-water.png",
        "text": "A reflection follows the time along a horizon that changes with sunrise and sunset.",
    },
    {
        "name": "Nightstand",
        "img": "16_nightstand.png",
        "text": "Red on black, dim, for the bedroom. Takes over by itself at night.",
    },
]

# Number of faces the hero carousel cycles through (all day faces).
HERO_FACE_COUNT = len(FACES) - 1

CALENDAR_STEPS = [
    {"num": "1", "title": "Scan the QR code", "text": "The clock shows a web address and a QR code. Open it on your phone."},
    {"num": "2", "title": "Paste the private link", "text": "Copy your calendar’s private iCal address from Google and paste it in. Done."},
    {"label": "Refresh", "title": "Every 15 minutes", "text": "Or tap Sync now when you’ve just changed something."},
    {"label": "Handles", "title": "Real calendars", "text": "Repeating events, exceptions, moved and cancelled meetings, time zones."},
]

GESTURES = [
    {"label": "Swipe left or right", "does": "Change face", "path": "M8 20h24M14 14l-6 6 6 6M26 14l6 6-6 6"},
    {"label": "Swipe up", "does": "Open Settings", "path": "M20 32V8M14 14l6-6 6 6"},
    {"label": "Swipe down", "does": "Open the focus timer", "path": "M20 8v24M14 26l6 6 6-6"},
    {
        "label": "Tap an alert",
        "does": "Dismiss it",
        "path": "M20 20m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M20 8v4M20 28v4M8 20h4M28 20h4",
    },
]

PRIVACY = [
    ("Face transfers", "Your clock address and pairing code stay in your browser and on your local network. When you replace a face over a paired connection, this browser keeps a backup."),
    ("Clock talks to", "Your local network, a time server and the Google calendars you connect. Paired face transfers stay on your Wi-Fi."),
    (
        "Your link",
        "Your calendar’s private link is stored only on the clock. It’s never shown on screen, "
        "never logged and never sent back by the setup page.",
    ),
    ("Setup pages", "Only exist while you have that screen open, and only on your home network."),
]

# (label, value) or (label, link text, URL)
SPECS = [
    ("Display", "Waveshare 8.8-inch DSI touch panel, 1920 × 480 landscape"),
    ("Board", "Waveshare ESP32-P4 module dev kit (16 MB flash, 32 MB PSRAM), Wi-Fi 6 through its ESP32-C6"),
    ("Power", "USB-C, 5 V; the panel needs at least 0.43 A"),
    ("Wi-Fi", "2.4 GHz"),
    ("Calendars", "Up to 3 Google calendars, by private iCal link"),
    ("Updates", "Over Wi-Fi with automatic rollback"),
    ("Software", "Built with LVGL"),
    ("Source", "Sixty Across on GitHub", "https://github.com/wwiens/linealtime"),
]
