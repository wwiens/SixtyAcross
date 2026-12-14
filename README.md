# Sixty Across

Run `.venv/bin/python app.py` from this folder and open http://127.0.0.1:5068.
To recreate the environment, run `uv venv && uv pip install -r requirements.txt`.

The homepage shows the 11 built-in day faces. The library contains precompiled files in
`faces/`, simulator previews in `static/faces/` and metadata in `catalogue.json`.
The SHA-256 in each entry must match its file. Direct sends require localhost or HTTPS.
Use Settings → Software on the clock and keep its pairing window open until verification finishes.
Backups are stored in this browser and can be downloaded at the bottom of the library.

Only the loopback launcher loads `private_faces/`. Keep this directory out of every deployment.
It is ignored by Git, Railway and Docker. Run `gunicorn app:app` for the public site.
To update firmware, replace firmware/linealtime.bin with the public OTA image and restart.
The app verifies the embedded digest and public marker and reads the version from the file.

Run `.venv/bin/python -m unittest` and `node --test test_*.js` for offline tests.
