# Storycraft Studio

A browser interface for both existing creative tools. Paste a story to generate estimated scenes, download JSON/SRT, and validate subtitle quality. Files are processed locally in the browser; no backend is used.

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/studio/`. Requires a modern browser with ES modules and Python 3 for the local server. Do not open the HTML as a file URL because module imports may be blocked.

The interface reuses the existing tested modules. Browser interaction and mobile layout have not yet been independently tested. No public hosted deployment has been configured. The code is AI-assisted and MIT-licensed.
