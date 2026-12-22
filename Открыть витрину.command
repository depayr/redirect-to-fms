#!/bin/zsh
set -eu
cd -- "${0:A:h}"

exec /usr/bin/python3 - <<'PY'
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import subprocess

with ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler) as server:
    url = f'http://127.0.0.1:{server.server_port}/index.html'
    print(f'Дев-стенд: {url}\nОставьте это окно открытым, пока пользуетесь стендом.', flush=True)
    subprocess.run(['/usr/bin/open', url], check=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
PY
