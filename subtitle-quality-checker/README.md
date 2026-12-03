# Subtitle Quality Checker

A dependency-free Node.js utility for checking SRT subtitles for invalid timestamps, reversed intervals, overlap, incorrect numbering, empty cues, long lines and high estimated reading speed.

Requires Node.js 18+. Run from this directory:

```sh
node cli.mjs example.srt
node test.mjs
```

The report is JSON. Exit code 0 means no issues, 1 means quality issues, and 2 means usage or file errors. Defaults are 20 Unicode code points per second and 42 per line; these are adjustable heuristics, not universal accessibility standards. The library supports `inspectSrt(text, {maxCps, maxLineLength})`. It handles basic SRT, not all vendor-specific extensions, and does not check timing against actual audio.

The initial code was generated with AI assistance. Eight core logic checks ran in a JavaScript runtime. The Node CLI has not yet been integration-tested.
