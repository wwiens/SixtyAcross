"""Site content for Sixty Across.

Kept in plain Python so it can later move to a database or CMS without
touching the templates.
"""

SITE = {
    "name": "Sixty Across",
    "tagline": "A clock you build yourself",
    "description": (
        "Sixty Across is a DIY desk clock that lays your day out as a line, morning to "
        "midnight, with your calendar on it. Every part, file and step to build one is here."
    ),
    "repo_url": "https://github.com/wwiens/SixtyAcross",
    "license_url": "https://github.com/wwiens/linealtime/blob/main/LICENSE",
}

# The build guide, in the order you work through it. Old /faces and /firmware
# URLs still work for clocks already out there, but are no longer linked.
NAV = [("parts", "Parts"), ("code", "Code"), ("print_files", "3D Print"),
       ("assembly", "Assembly"), ("help", "Help")]

BUILD_STEPS = [
    {"endpoint": "parts", "title": "Get the parts",
     "text": "Two off-the-shelf Waveshare boards, a USB-C supply and a handful of screws."},
    {"endpoint": "code", "title": "Flash the code",
     "text": "Flash the open-source firmware over USB, join Wi-Fi and link your calendars."},
    {"endpoint": "print_files", "title": "Print the case",
     "text": "Download the case files and print them in PLA or PETG."},
    {"endpoint": "assembly", "title": "Put it together",
     "text": "Connect the panel, fit everything in the case and close it up."},
    {"endpoint": "help", "title": "Troubleshoot",
     "text": "Fixes for the common snags, and answers to the questions people ask."},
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
    ("No account", "There's no app, no sign-up and no cloud service. You set the clock up on its own touchscreen."),
    ("Clock talks to", "Your local network, a time server and the Google calendars you connect. Nothing else."),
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
    ("Source", "Open source on GitHub (MIT license)", "https://github.com/wwiens/SixtyAcross"),
]

WAVESHARE_PANEL = "https://www.waveshare.com/wiki/8.8-DSI-TOUCH-A"
WAVESHARE_BOARD = "https://docs.waveshare.com/ESP32-P4-Module-DEV-KIT"

# Bill of materials for the recommended ESP32-P4 build.
# (part, qty, notes, link or None). "To be confirmed" rows depend on the case design.
PARTS = [
    ("Waveshare 8.8-DSI-TOUCH-A", "1",
     "The 8.8-inch, 480 × 1920 MIPI-DSI touch panel, used sideways. Check that a DSI ribbon "
     "cable for your board is in the box.", WAVESHARE_PANEL),
    ("Waveshare ESP32-P4-Module-DEV-KIT", "1",
     "The version with 16 MB flash and 32 MB PSRAM. Wi-Fi comes from its on-board ESP32-C6.",
     WAVESHARE_BOARD),
    ("USB-C power supply, 5 V", "1",
     "It powers the board and the panel together. The panel alone draws at least 0.43 A, "
     "so use one rated 2 A or more.", None),
    ("USB-C data cable", "1",
     "For flashing from your computer. A charge-only cable won't work.", None),
    ("3D-printed case", "1 set", "See the 3D Print page for the files and settings.", None),
    ("Case screws and fittings", "To be confirmed", "Listed with the case files.", None),
]

PI_PARTS = [
    ("Raspberry Pi 3B+ or 4", "Instead of the ESP32-P4 kit. The Pi Zero 2 W has no DSI connector."),
    ("microSD card, 8 GB or more", "With Raspberry Pi OS Lite."),
    ("2 female-to-female jumper wires", "For 5 V and GND from the GPIO header to the panel."),
    ("Raspberry Pi power supply", "The official one, or another that can run the panel as well."),
]

TOOLS = [
    ("A computer", "Mac, Linux or Windows, with ESP-IDF 5.5 installed to build and flash the firmware."),
    ("A 3D printer", "Or a print service. PLA or PETG both work."),
    ("Small Phillips screwdriver", "For the board and case screws."),
    ("A plastic spudger or fingernail", "To open and close the ribbon cable latches without cracking them."),
]

# Questions people ask before and after building one.
FAQ = [
    ("How hard is it to build?",
     "If you've flashed a microcontroller before, it's an afternoon. There's no soldering: the panel "
     "connects with one ribbon cable, and the rest is screws."),
    ("ESP32-P4 or Raspberry Pi?",
     "The ESP32-P4 kit is the full clock: Wi-Fi setup on the touchscreen, Google calendars and updates "
     "over Wi-Fi with automatic rollback. The Pi runs the same faces and is quicker to set up if you "
     "already have one, but it has no calendar sync or Wi-Fi updates."),
    ("Does it make any sound?",
     "No. The alarm is visual: the screen goes to full brightness and says Good morning."),
    ("Does it run on batteries?", "No. It runs from a USB-C supply and is meant to stay plugged in."),
    ("Which calendars does it support?",
     "Up to three Google calendars, using each one's secret iCal address. All-day events aren't shown, "
     "and titles lose accents and emoji because the fonts are ASCII."),
    ("Does it need an account or an app?",
     "No. Everything is set up on the clock's own touchscreen, or from a page the clock serves on your Wi-Fi."),
    ("Can I change the code?",
     "Yes. It's C with LVGL 9.3, under the MIT license. You can render every screen on a Mac or Linux "
     "computer without any hardware while you work on it."),
]

# Case files, served from static/print/. Add a row per file once they're ready:
# ("Front bezel", "front-bezel.3mf", "Print face down. No supports.")
PRINT_FILES = []
