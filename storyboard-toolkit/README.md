# Storyboard Toolkit

A dependency-free Node.js utility for planning short narration clips and exporting estimated subtitles. It does not generate video, call an AI API, or perform audio alignment.

## Run

Requires Node.js 18+. From this directory:

```sh
node cli.mjs example.txt storyboard 10 150
node test.mjs
```

The command creates `storyboard.json` (scene numbers, narration, start and end in milliseconds) and `storyboard.srt` (subtitle cues). Existing output files are not overwritten; choose a different output prefix to run again. Use UTF-8 input. Timing is estimated from whitespace-delimited words at the selected speaking rate; adjust after recording. Sentence boundaries are preferred where possible, and long sentences are split. Language-specific word segmentation is not provided.

The library exports `planScenes(text, options)`, `srtTime(ms)`, and `toSrt(scenes)` from `planner.mjs`.

## Development

The initial implementation was generated with AI assistance. The 10 included core logic checks were run in a JavaScript runtime; Node CLI integration has not been tested yet. Feedback and reproducible bug reports are welcome.
