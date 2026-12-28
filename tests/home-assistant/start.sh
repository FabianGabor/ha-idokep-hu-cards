#!/usr/bin/env bash
# Starts a new Home Assistant with the cards and the test data. Needs uv.
#   HA_VERSION=2026.10.0 tests/home-assistant/start.sh
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../.." && pwd)"
cache="$root/.cache/home-assistant-${HA_VERSION:-latest}"
config="$root/.cache/config"

if [ ! -x "$cache/bin/hass" ]; then
  uv venv --quiet --clear --python 3.14 "$cache"
  uv pip install --quiet --python "$cache" "homeassistant${HA_VERSION:+==$HA_VERSION}"
  # Home Assistant would install these one by one while the tests are running.
  "$cache/bin/python" - > "$cache/requirements.txt" <<'PY'
import json, pathlib, homeassistant
components = pathlib.Path(homeassistant.__file__).parent / "components"
for name in ("assist_pipeline", "camera", "conversation", "frontend", "tts"):
    manifest = json.loads((components / name / "manifest.json").read_text())
    print("\n".join(manifest.get("requirements", [])))
PY
  uv pip install --quiet --python "$cache" -r "$cache/requirements.txt"
fi

rm -rf "$config"
cp -r "$here/config" "$config"
mkdir -p "$config/www"
cp "$root/dist/ha-idokep-hu-cards.js" "$config/www/"
exec "$cache/bin/hass" -c "$config"
