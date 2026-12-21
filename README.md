# Sixty Across

Run `.venv/bin/python app.py` from this folder and open http://127.0.0.1:5068.
To recreate the environment, run `uv venv && uv pip install -r requirements.txt`.

The site is a DIY build guide: home, /parts, /code, /print, /assembly and /help. Page text lives
in the templates and in `content.py`. Add case files to `static/print/` and list them in
`content.PRINT_FILES`; the 3D Print page shows a "coming soon" note until then.

Legacy URLs: /faces, /faces/<id>.ltface, /firmware and /firmware/download are no longer linked
but still work for existing clocks and bookmarks, and are served with `X-Robots-Tag: noindex`.
Their library contains precompiled files in
`faces/`, simulator previews in `static/faces/` and metadata in `catalogue.json`.
The SHA-256 in each entry must match its file. Direct sends require localhost or HTTPS.
Use Settings → Software on the clock and keep its pairing window open until verification finishes.
Backups are stored in this browser and can be downloaded at the bottom of the library.

Only the loopback launcher loads `private_faces/`. Keep this directory out of every deployment.
It is ignored by Git, Railway and Docker. Run `gunicorn app:app` for the public site.
To update firmware, replace firmware/linealtime.bin with the public OTA image and restart.
The app verifies the embedded digest and public marker and reads the version from the file.

Run `.venv/bin/python -m unittest` and `node --test test_*.js` for offline tests.
