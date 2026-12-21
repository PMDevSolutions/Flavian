# Flavian Desktop GUI

A cross-platform desktop app that wraps Flavian's existing CLI workflows — the setup
wizard, the Docker WordPress lifecycle, the Figma/Canva/InDesign conversion pipelines,
and the visual-QA workflow — so a designer or less-technical WordPress user can go from
"design in" to "working theme out" without touching a terminal.

> **Status:** v3.0.0 (epic #100) — feature-complete across the six sub-issues. The app
> ships the **orchestration core** plus five screens: **Prerequisites**, **Setup wizard**,
> **WordPress (Docker)**, **Convert design**, and **Visual QA**, with packaging config in
> place. Launching the desktop window has been validated via the build; a future
> "Open project folder…" action and node-pty-backed interactive sessions are the main
> follow-ups.

The GUI is a **thin orchestration layer**: it invokes the repo's existing scripts and
pipelines (`scripts/init.mjs`, `wordpress-local.sh`, `flavian pipeline …`, the visual-QA
scripts) and Claude Code — it does **not** reimplement any pipeline logic.

## Stack

- **Electron + TypeScript + React**, built with [electron-vite](https://electron-vite.org/)
  and packaged (later) with electron-builder.
- Lives as a workspace package at `packages/gui/` (`@flavian/gui`).
- The Electron **main process is Node.js**, so it imports the repo's existing Node modules
  directly (e.g. `scripts/init/apply.mjs`) and shares one code path with the CLI.

## Architecture

A hard layering boundary keeps the orchestration logic testable without launching Electron:

| Layer | Path | Rule |
| --- | --- | --- |
| Shared | `src/shared/` | Types + IPC channel constants; imported by both sides. |
| Core | `src/core/` | **Pure Node/TS, no `electron` import.** Process spawning, the shell resolver, the task model, output parsing. 100% unit-tested. |
| Main | `src/main/` | Electron main; imports core, bridges core events ⇄ IPC, owns the window. |
| Preload | `src/preload/` | `contextBridge` only — exposes the typed `window.flavian` bridge. |
| Renderer | `src/renderer/` | React; talks only to `window.flavian`. |

The renderer can only invoke named, typed operations on the bridge — never an arbitrary
command. Each future feature adds one typed method + an `ipcMain` handler; the generic
task-streaming channel (`onTaskEvent` / `getTaskSnapshot` / `cancelTask`) works for all of
them.

### Process layer

`ProcessRunner` spawns a command (`child_process`, no `shell:true`), streams stdout/stderr
as structured events, reports the exit code, and is cancellable. A cross-platform
**shell resolver** finds a POSIX `bash` (Git Bash on Windows, excluding the WSL
`System32\bash.exe`) to run the repo's `.sh` scripts; `docker`/`node`/`pnpm`/`claude` are
invoked directly. A `PtyRunner` stub reserves the seam for node-pty (needed later for the
Figma `claude` session and `docker logs -f`).

## Screens

| Screen | What it does | Wraps |
| --- | --- | --- |
| **Prerequisites** | Runs the prereq check and shows a pass/fail checklist with actionable guidance. | `scripts/check-prerequisites.sh` |
| **Setup wizard** | Scaffolds a project (slug, theme starter, Canva/Woo/multisite/port…). | `scripts/init/` `resolveDefaults()` + `apply()` (in-process) |
| **WordPress (Docker)** | Build/start/stop/restart/install, live container status, theme activation, log streaming; quick links to the site / wp-admin / phpMyAdmin, first-run ordering guidance, and actionable error hints (Docker not running, port conflicts) linking to `docs/docker-troubleshooting.md`. | `wordpress-local.sh` + `docker compose` |
| **Convert design** | Pick Figma / Canva / InDesign, provide the input (Figma URL with validation + Dev Mode/Professional-plan note; native folder picker for Canva; native `.idml`/PDF file picker for InDesign), launch the existing workflow, and stream progress with running/success/failure states. On success, surfaces the theme location with a direct **Activate** action; on failure, links to the troubleshooting docs. Links to each pipeline's docs. | `claude -p` / `scripts/init/` `applyTheme()` (in-process, Canva) / `flavian pipeline indesign` |
| **Visual QA** | Runs visual-diff + Lighthouse and renders the artifacts: regression diff triptychs, Lighthouse scores, the QA agent's report, and (where available) **design-vs-result** side-by-side from the visual-qa-agent screenshots. | `pnpm visual:diff` / `pnpm lighthouse:run` |

The **Setup wizard** mirrors `pnpm run init` — the same inputs and flags documented in
**[CLI-WIZARD.md](CLI-WIZARD.md)** — and runs the wizard's `apply()` / `resolveDefaults()`
in-process (one shared code path, no duplicated setup logic) rather than spawning the CLI.
It surfaces each step (`.env` written, theme scaffolded, git commit) as a streamed log with
success/error states, and validates inputs (via `resolveDefaults`) before running.

**Convert design → Canva** uses the same Canva generator as the wizard, through the scripts'
theme-only entry point, `applyTheme()`. It builds `themes/<slug>/` and writes
`docs/NEXT-STEPS.md`. It does not read or write `.env`, add the WooCommerce hook or touch git,
so converting a second design inside a project that is already set up leaves its database
name, passwords and port as they were. Only the Setup wizard writes `.env`.

The scripts belong to the project, so they can be older than the app. If a project's
`scripts/init/apply.mjs` has no `applyTheme()`, the Canva conversion stops before it starts
and asks you to update the project's `scripts/init` folder: those older scripts could only
run the whole setup, which rebuilds `.env` from `.env.example`.

## Commands

From the repo root:

```bash
pnpm gui:dev         # launch the app in development (Vite HMR)
pnpm gui:build       # build main/preload/renderer bundles
pnpm gui:test        # run the core unit tests (headless, no Electron window)
pnpm gui:lint        # ESLint (flat config: TypeScript + React)
pnpm gui:typecheck   # type-check main + renderer
pnpm gui:package     # build + produce an installer via electron-builder
```

Or from `packages/gui/`: `pnpm dev` / `pnpm build` / `pnpm test` / `pnpm typecheck`.

## Tests

The orchestration core is covered by `node --test` (via `tsx`) under
`packages/gui/tests/` — process runner, shell resolver, prerequisite parser,
prerequisite orchestration, and project-root detection. CI
(`.github/workflows/gui.yml`, Node 22) runs **lint → typecheck → tests**, all
headless — no window is launched. Linting is ESLint 9 flat config
(`eslint.config.mjs`): typescript-eslint for all `.ts`/`.tsx`/`.mts`, plus
React + React-Hooks rules for the renderer. Type-checking stays in `tsc`.

## Packaging & distribution

```bash
pnpm gui:package   # electron-vite build && electron-builder
```

Config: `packages/gui/electron-builder.yml` (targets: NSIS on Windows, DMG on macOS,
AppImage on Linux; output to `packages/gui/dist/`). Windows produces
`dist/Flavian Setup <version>.exe` (installer) plus a runnable `dist/win-unpacked/`.

Builds are **unsigned** (`signAndEditExecutable: false`) so `gui:package` works on a stock
Windows without elevated privileges. electron-builder's code-signing toolchain
(`winCodeSign`) ships macOS symlinks that Windows can't extract without Developer Mode or
an elevated shell, so it 404s the build — disabling signing sidesteps it entirely. For a
**signed release**, supply a certificate (`CSC_LINK` / `CSC_KEY_PASSWORD`), remove
`signAndEditExecutable: false`, and build on a host with signing privileges (Developer Mode
/ elevated shell, or CI).

**Versioning & release artifacts.** The GUI version is written by release-please
(`packages/gui/package.json` is an `extra-files` entry in `release-please-config.json`), so
it tracks the repo's git-tag-driven version and is **never hand-bumped**. When release-please
creates the tag and a **draft** GitHub Release, the same workflow run calls the **GUI Release
Build** workflow (`.github/workflows/gui-release.yml`, a reusable workflow) with the new tag; it
builds the installers (DMG for Apple silicon and Intel, NSIS EXE, AppImage), smoke-tests each,
keeps them as workflow artifacts, attaches them to the draft and then publishes the release. Draft
first because this repository's releases are immutable once published (nothing can be attached
afterwards), and called from `release-please.yml` because the release is created with
`GITHUB_TOKEN`, for which GitHub never starts an `on: release` workflow (issue #189). If a platform
fails, the draft stays unpublished: fix the cause and run the workflow by hand with the tag,
`gh workflow run gui-release.yml -f tag=v2.2.0`, which attaches and publishes; a tag whose release
is already published is refused. Without a tag the workflow only builds and keeps the installers
as artifacts. A packaged-launch smoke test also runs on every GUI PR (`.github/workflows/gui.yml`,
via Xvfb).

The GUI **operates on a Flavian project directory on disk** — it writes themes, `.env`, and
conversion output there, so those files must stay writable. The app bundle therefore ships
only the GUI itself and does **not** embed the template or its scripts. At startup it locates
the project by walking up from where it runs (launching from inside a checkout "just works");
the **Open project folder…** action (sidebar "Choose project…" / "Change…") lets you point it
at any checkout, and the choice is remembered between launches.

The distribution model: a user installs the app and runs it against a Flavian project on
disk, driving setup → Docker → conversion → QA entirely through the UI — no terminal.

## First run & walkthrough

1. **Install & launch** — run the installer for your OS (or `pnpm gui:dev` from a checkout).
2. **Open a project** — on first launch, click **Choose folder…** and pick your Flavian
   checkout (the folder with `wordpress-local.sh`). It's remembered next time.
3. **Prerequisites** — confirm Claude Code, Docker, Git, and Node are detected; fix anything
   flagged.
4. **Setup wizard** — scaffold a project (slug, theme starter, options) — runs the same
   `apply()`/`resolveDefaults()` as `pnpm run init`.
5. **WordPress** — **Build → Start → Install**, then open the site / wp-admin from the quick
   links.
6. **Convert design** — pick Figma / Canva / InDesign, provide the input, launch, and watch
   the streamed progress; on success, click **Activate theme**.
7. **Visual QA** — run visual-diff + Lighthouse and review the diffs, scores, and any
   design-vs-result comparison.

## Requirements

Running the GUI requires the same tools Flavian itself needs — Claude Code, Docker, Git,
Node — which is exactly what the **Prerequisites** screen detects (by running
`scripts/check-prerequisites.sh` and rendering the result with actionable guidance). On
Windows the GUI needs Git Bash available to run the repo's `.sh` scripts.

## Troubleshooting

**Linux: the window never opens and the process dies with SIGSEGV** (Ubuntu 26.04 and other
Wayland desktops; the log shows `ui/gtk/gtk_ui.cc … Schema org.gnome.desktop.interface does not
have key font-antialiasing` just before the crash). Electron 42 selects the Wayland backend on its
own before any main-process code runs and then crashes creating its first window. Neither
`app.commandLine.appendSwitch` nor `ELECTRON_OZONE_PLATFORM_HINT` changes that choice; only
`--ozone-platform=x11` on the real command line does (the app then runs through XWayland). So every
launcher this package owns passes it on Linux (issue #190):

- `pnpm gui:dev`, `preview` and `start` go through `packages/gui/scripts/run-electron-vite.mjs`,
  which forwards the switch to Electron after electron-vite's `--` separator;
- the smoke test (`tests/smoke/smoke.mjs`) launches with it, so CI under Xvfb and a local Wayland
  session start the app the same way;
- the packaged AppImage carries it in `appImage.executableArgs` (`electron-builder.yml`), together
  with the `--no-sandbox` default that setting `executableArgs` would otherwise drop.

- any other launcher (a bare `electron out/main/index.js`, the binary in `dist/linux-unpacked/`, an
  AppImage started from a terminal, whose `AppRun` only forwards the arguments it was given) is
  caught by the main process: when Electron has already chosen Wayland and no `--ozone-platform…`
  switch was passed, it relaunches itself once with the pin (`src/main/x11-relaunch.ts`; inside an
  AppImage it relaunches the AppImage file, because the mount goes away with the first process).

To try native Wayland anyway, choose the backend yourself; both the runner and the relaunch respect
an explicit `--ozone-platform…` switch or `ELECTRON_OZONE_PLATFORM_HINT`:
`pnpm --filter @flavian/gui exec electron-vite dev -- --ozone-platform=wayland`. Do not run
`electron-vite dev` without a backend switch on Wayland: electron-vite exits when its Electron does,
so the relaunch would lose the dev server. The shared flag list lives in
`packages/gui/scripts/launch-flags.mjs`.

**`electron --version` prints a Node version, or the app dies with `Cannot read properties of
undefined (reading 'whenReady')`.** The shell exports `ELECTRON_RUN_AS_NODE=1`, which turns the
Electron binary into plain Node; editor-hosted terminals (VS Code) set it. The dev runner and the
smoke test strip it from the environment they launch with. For a direct `electron` invocation,
unset it for that command: `env -u ELECTRON_RUN_AS_NODE pnpm --filter @flavian/gui exec electron …`.
