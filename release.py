"""Read the version from the ESP-IDF app descriptor of the bundled public build."""
from hashlib import sha256
from pathlib import Path
import re

IMAGE = Path(__file__).parent / "firmware" / "linealtime.bin"


def describe(path):
    data = path.read_bytes()
    if (not 288 <= len(data) <= 5*1024*1024 or data[0] != 0xE9 or
            data[12:14] != b"\x12\x00" or data[32:36] != bytes.fromhex("3254cdab") or
            data[80:112].split(b"\0")[0] != b"linealtime" or
            data[23] != 1 or sha256(data[:-32]).digest() != data[-32:]):
        raise ValueError("Expected a complete Sixty Across ESP32-P4 OTA image with its appended hash")
    if b"<meta name=build content=linealtime-public>" not in data:
        raise ValueError("Use the firmware from tools/build_public.sh to exclude private artwork")
    version = data[48:80].split(b"\0")[0].decode("ascii")
    if not re.fullmatch(r"[a-zA-Z0-9._-]+", version):
        raise ValueError("Invalid release version")
    return dict(version=version, size=f"{len(data)/1048576:.2f} MiB", digest=sha256(data).hexdigest())
