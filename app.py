"""Sixty Across: a static DIY build guide.

The /faces and /firmware routes below are no longer linked from the site. They stay
so clocks and bookmarks from before the redesign keep working. Run python app.py for
the loopback-only personal library.
"""
import json
import os
from pathlib import Path

from flask import Flask, abort, render_template, request, send_file, send_from_directory

from release import IMAGE, describe

import content

app = Flask(__name__)
ROOT = Path(app.root_path)
catalogue = json.loads((ROOT / "catalogue.json").read_text())
public_ids = {face["id"] for face in catalogue}
release = describe(IMAGE) if IMAGE.is_file() else None
personal = ROOT / "private_faces"


def local_items():
    if (app.config.get("PERSONAL_LIBRARY") and request.remote_addr in ("127.0.0.1", "::1")
            and request.host.split(":")[0] in ("localhost", "127.0.0.1")
            and not request.headers.get("Forwarded") and not request.headers.get("X-Forwarded-For")
            and request.headers.get("Sec-Fetch-Site", "none") in ("none", "same-origin")):
        return app.config["PERSONAL_LIBRARY"]
    return []


LEGACY = ("/faces", "/firmware")


@app.after_request
def protect_local(response):
    if app.config.get("PERSONAL_LIBRARY") and request.path.startswith("/faces"):
        response.headers["Cache-Control"] = "private, no-store"
        response.headers["Cross-Origin-Resource-Policy"] = "same-origin"
    if request.path.startswith(LEGACY):
        # Still served for existing clocks, but kept out of search results.
        response.headers["X-Robots-Tag"] = "noindex"
    return response


@app.get("/faces/<slug>.webp")
def personal_preview(slug):
    if not any(face["id"] == slug for face in local_items()):
        abort(404)
    return send_from_directory(personal, slug + ".webp")


@app.get("/faces")
def library():
    items = catalogue + local_items()
    return render_template("faces.html", items=items,
                           groups=sorted({face["group"] for face in items}))


@app.get("/faces/<slug>.ltface")
def face_file(slug):
    if slug in public_ids:
        folder = ROOT / "faces"
    elif any(face["id"] == slug for face in local_items()):
        folder = personal
    else:
        abort(404)
    return send_from_directory(folder, slug + ".ltface", as_attachment=True,
                               mimetype="application/octet-stream", max_age=0)


@app.get("/firmware")
def firmware():
    return render_template("firmware.html", release=release)


@app.get("/firmware/download")
def firmware_file():
    if not release:
        return "No release available", 404
    return send_file(IMAGE, as_attachment=True, download_name=f"sixty-across-{release['version']}.bin",
                     mimetype="application/octet-stream", etag=release["digest"], max_age=0)


@app.context_processor
def inject_site():
    return {"site": content.SITE, "nav": content.NAV}


@app.route("/")
def home():
    return render_template(
        "index.html",
        faces=content.FACES[:-1],
        build_steps=content.BUILD_STEPS,
        hero_faces=content.FACES[: content.HERO_FACE_COUNT],
        calendar_steps=content.CALENDAR_STEPS,
        gestures=content.GESTURES,
        privacy=content.PRIVACY,
        specs=content.SPECS,
    )


@app.route("/parts")
def parts():
    return render_template("parts.html", parts=content.PARTS, pi_parts=content.PI_PARTS,
                           tools=content.TOOLS, specs=content.SPECS)


@app.route("/code")
def code():
    return render_template("code.html")


@app.route("/print")
def print_files():
    return render_template("print.html", files=content.PRINT_FILES)


@app.route("/assembly")
def assembly():
    return render_template("assembly.html")


@app.route("/help")
def help():
    return render_template("help.html", faq=content.FAQ)


@app.context_processor
def inject_guide():
    return {"build_steps": content.BUILD_STEPS, "links": {
        "panel": content.WAVESHARE_PANEL, "board": content.WAVESHARE_BOARD}}


@app.route("/favicon.ico")
def favicon():
    # Some browsers and crawlers ask for /favicon.ico directly.
    return send_from_directory(app.static_folder, "favicon-32.png", mimetype="image/png")


if __name__ == "__main__":
    manifest = personal / "catalogue.json"
    if manifest.is_file():
        app.config["PERSONAL_LIBRARY"] = json.loads(manifest.read_text())
    app.run(host="127.0.0.1", port=int(os.environ.get("PORT", 5068)), debug=False)
