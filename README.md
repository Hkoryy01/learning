# Learning | Creative Developer Lab

Practical experiments in video automation, subtitle tooling, and front-end development.

**JavaScript · Node.js · HTML · CSS**

This repository brings together small, focused projects for learning and building useful creative workflows. The two command-line utilities run locally without third-party dependencies.

## Projects

| Project | What it does | Status |
| --- | --- | --- |
| [Storyboard Toolkit](storyboard-toolkit/) | Splits narration into short scenes and exports estimated JSON and SRT timings. | Prototype |
| [Subtitle Quality Checker](subtitle-quality-checker/) | Reports malformed timing, overlaps, long lines, and estimated reading speed in SRT files. | Prototype |
| [Portfolio](portfolio/) | Existing personal front-end portfolio. | Existing project |

## Browser workspace

[Storycraft Studio](studio/) combines both tools in a responsive browser interface with local file loading and JSON/SRT downloads. See the [local launch instructions](studio/README.md). The [production planner](studio/production.html) adds editable shot prompts, reusable character references, manual production status and user-defined generation credit estimates, with JSON and Markdown exports. A hosted demo is not configured yet.

## Quick start

Requires Node.js 18 or newer and Git.

```sh
git clone https://github.com/Hkoryy01/learning.git
cd learning
npm test
```

No dependency installation is required for the two CLI tools.

### Plan a storyboard

```sh
node storyboard-toolkit/cli.mjs storyboard-toolkit/example.txt storyboard 10 150
```

Outputs `storyboard.json` and `storyboard.srt`. Use a fresh output prefix if those files already exist. The last two arguments control maximum scene duration in seconds and estimated words per minute.

### Check subtitles

```sh
node subtitle-quality-checker/cli.mjs storyboard.srt
```

The checker prints a JSON report. Exit code 1 indicates detected quality issues, not a crash; code 2 indicates a usage or file error.

## Repository layout

```text
learning/
├── studio/                      # Browser workspace
├── portfolio/                   # Personal portfolio
├── storyboard-toolkit/          # Scene planning and subtitle export
├── subtitle-quality-checker/     # SRT validation
├── CONTRIBUTING.md
├── ROADMAP.md
├── tests/                      # CLI integration tests
├── CHANGELOG.md
└── package.json
```

## Quality and limitations

The initial core logic of both tools was checked in a JavaScript runtime (18 checks total). The test suite now includes five end-to-end CLI test cases for file output, collisions and exit codes; execution results must be checked separately. Storyboard timings are estimates, not audio-aligned captions. Subtitle quality thresholds are heuristics. These tools do not generate videos or call AI services.

The initial implementations were developed with AI assistance. This is an early-stage learning repository; adoption, downloads, and external contributions have not been established.

## Contributing

See [CHANGELOG.md](CHANGELOG.md) for changes. See [CONTRIBUTING.md](CONTRIBUTING.md) for local testing and reporting reproducible problems, and [ROADMAP.md](ROADMAP.md) for planned improvements.

**License:** The [Storyboard Toolkit](storyboard-toolkit/LICENSE) and [Subtitle Quality Checker](subtitle-quality-checker/LICENSE) are offered under the MIT license to the extent rights exist in their original code and documentation. The [Storycraft Studio interface](studio/LICENSE) uses the same MIT license. The pre-existing portfolio is not covered by these licenses; no repository-wide license is claimed.

Maintained through [@Hkoryy01](https://github.com/Hkoryy01).
