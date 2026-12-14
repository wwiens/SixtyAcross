"""Gunicorn settings, read automatically when gunicorn starts in this folder.

Railway (and most hosts) pass the port to listen on in $PORT.
"""

import os

port = os.environ.get("PORT", "8080")
bind = f"0.0.0.0:{port}"
workers = int(os.environ.get("WEB_CONCURRENCY", "2"))
accesslog = "-"
errorlog = "-"

