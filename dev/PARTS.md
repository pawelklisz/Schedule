# Schedule: parts map of the built app

This map breaks the deployed `index.html` (commit `a31a039`, 2026-09-26) into
its parts. It's a stand-in until the real source is in this repo. Line numbers
are for that commit and drift with every edit; the section banners quoted here
are the stable anchors (search for them).

## What this repo is, and what it isn't

This repo is the **build output**: the `Android/` folder that `make_single.py`
writes. It isn't the source. The source lives on the PC and isn't here:

| Missing piece | Evidence in the bundle |
|---|---|
| `make_single.py` | header of `index.html`; `sw.js` CACHE comment |
| source folder (`src/` or `static/`; the two files disagree) | `index.html` header says `src/`, `HOW-TO-INSTALL.txt` says `static/` |
| ~16+ JS files, CSS files (at least `css/responsive.css`), a dev page (`gantt.html`) | file names in comments, listed below |
| `pmcore/schedule.py`: Python CPM, the test oracle | "Mirrors pmcore/schedule.py:Calendar" |
| `pmcore/journal.py`: Python change log | "Mirrors pmcore/journal.py" |
| `crossvalidate.py`: diffs JS CPM against Python over random projects | carves everything above `* State` into `cpm.mjs` and runs it in node |
| a server that serves `/api` | `<meta name="pm-server">` hook, `API` const |
| a numbered **invariants** list | the code cites invariants 2 to 16 (including 3b, 10c and 11b); the list itself isn't in the bundle |
| `Schedule.html`: the double-clickable desktop build | persistence and help comments |

When the source comes over, bring the invariants list and any design notes
with it. A lot of the code's own comments refer to them.

## How the bundle is put together (inferred)

`make_single.py` inlines the CSS files into one `<style>` and the JS files into
one `<script>`, without minifying: comments survive. It also writes a content
hash into `sw.js` as the cache name. It's a classic script (no modules), so
the parts share one global scope.

There are **no file-boundary markers** in the bundle. Where one source file
ends and the next begins is an inference from the section banners.

## Parts list

Confidence levels:
- **named**: a comment in the code names this file for this part. The file
  exists; its exact boundaries are still inferred.
- **unknown**: the part is clear but its file name isn't stated anywhere.

### Markup (lines 1173–1760)

Header and toolbar (eight view tabs: Gantt, Board, Priorities, Sprints, Load,
Table, Templates, Metrics), the Present overlay, reminders, toast, 15
`<dialog>`s (`dapp` appearance, `dset` settings, `dlink`, `dpop`, `dhealth`,
`dfill`, `dsprEdit`, `dtpl`, `dtcap`, `dstart`, `dhelp`, `dhistory`, `dimp`
import, `dmerge`, `dsprDone`), one container per view, the drawer and the
status bar. This probably all comes from the dev page (`gantt.html`).

### Styles (lines 14–1171)

These are in source order, so it's probably one file per area or a few files
concatenated. The only one named in the code is `css/responsive.css`.

| Lines | Area |
|---|---|
| 15 | appearance tokens: every colour and size is a variable ("a hardcoded colour anywhere below is a bug") |
| 103–331 | top bar, layout, task list (`--gcols` and `--gmin` come from `gridcols.js`), timeline |
| 332–381 | workload band; progress, baseline, late, repeating |
| 382–692 | board, sprints, load, priorities, Present |
| 693–932 | table, templates, metrics, pop menu |
| 933–1069 | drawer, link handle, settings, help, history |
| 1124–1153 | responsive: probably `css/responsive.css` (named at line 3912) |
| 1154–1170 | reduced motion, print |

### Script (lines 1761–10199)

| Line | Part | Key names | Source file | Confidence |
|---|---|---|---|---|
| 1769 | Working-day calendar | `Cal` | core file; carved into `cpm.mjs` by `crossvalidate.py` | named (carve), file name unknown |
| 1800 | CPM: forward and backward pass, float | `cpm`, `SUB` | same core file | same |
| 1983 | State: pristine copy, seed, demo project, `S` | `PRISTINE`, `S`, `cal` | same file, below the carve line | inferred |
| 2073 | Tunables | `CFG`, `el`, `taskOf` | unknown | unknown |
| 2252 | Small helpers | `esc`, `cell`, `safeUrl` | unknown | unknown |
| 2269 | Key dates for the scheduler | `keyDateOf`, `schedExtra` | `keydates.js` | named |
| 2317 | Priority score, 1–100 | `SCORES`, `scoreAll` | `score.js` | named |
| 2419 | Workload (resource loading) | `LOAD`, `peopleOf` | unknown | unknown |
| 2570 | Day planner | `personWeek`, `setWeek` | `planner.js` | named |
| 2713 | Filters (logic) | `filt`, `filtering` | unknown | unknown |
| 2824 | Journal: append-only log, undo and redo | `LOG`, `pushAll`, `setStatus` | unknown; twin of `journal.py` | unknown |
| 3167 | What editing a field does | `EDITS` | `edits.js` | named |
| 3216 | Create and delete rows | `addTask`, `deleteTask` | unknown | unknown |
| 3266 | Links (dependencies) | `addDep`, `linkTasks` | unknown | unknown |
| 3318 | Link editor | `openLink`, `hitBar` | unknown | unknown |
| 3413 | Render geometry | `RH`, `x`, `midY` | unknown | unknown |
| 3448 | Appearance (themes, fonts, density) | `FONTS`, `appear` | unknown | unknown |
| 3859 | Task-list columns | `GCOLS`, `layGridCols` | `gridcols.js` | named |
| 3997 | Re-parenting and the tree | `reparent`, `ontoOf` | `tree.js` | named |
| 4528 | Board | `boardCards`, `card` | unknown | unknown |
| 4803 | Quick add | `quickAdd` | unknown | unknown |
| 5008 | Sprints (backlog page) | `makeSprint`, `velocity` | `sprints.js` | named |
| 5565 | Sprints made by a pattern; sprint room | `patternSprints`, `sprintRoom` | `sprintauto.js` | named |
| 5688 | Pop-up: logging unplanned work | `openPopup`, `assessPopup` | unknown | unknown |
| 5821 | Health check | `healthIssues` | unknown | unknown |
| 5919 | Reminders | `remindMoment` | `reminders.js` | named |
| 6022 | Load view | `renderLoadView` | unknown | unknown |
| 6133 | Priorities view and Present | `renderPrioView`, `openPresent` | `priorities.js` | named |
| 6326 | Pop menu (⋯ and right-click) | `popMenu` | `popmenu.js` | named |
| 6368 | Table view | `tRows`, `TCX` | `table.js` | named |
| 6778 | Templates | `tplOf`, `parseDeps` | `templates.js` | named |
| 7142 | Metrics, burn-down, effort against points | `LOE`, `burnPick`, `loeAsk` | `metrics.js` | named |
| 7514 | Drag: move and resize bars | `grab`, `API` | unknown | unknown |
| 7635 | Detail drawer | `folds`, `setFold` | unknown | unknown |
| 8046 | History | `historyRows` | `history.js` | named |
| 8143 | Help topics | `HELP`, `openHelp` | `help.js` | named |
| 8302 | CSV export | `csv`, `dl` | unknown | unknown |
| 8348 | Project file (.json) export | `projectDoc` | unknown | unknown |
| 8399 | Save as app | `saveAsApp` | unknown | unknown |
| 8428 | Merging another device's changes | `mergePlan`, `mergeInto` | unknown | unknown |
| 8829 | Wiring: `setView`, filter UI, toolbar menus, baseline, calendar export, weekly backup, list width, appearance and settings dialogs (the key dates UI says `keydates.js`) | `setView` | probably the main file, maybe several | unknown |
| 9656 | Project-file validation before import | `isDay`, `listOf` | unknown | unknown |
| 9861 | Persistence (IndexedDB), `normalize`, startup | `DB_NAME`, `readState` | unknown | unknown |

That's 16 parts with a named file and about 25 without.

## Where it's safe to change things before the source arrives

**Safe:** anything that exists only in the bundle. That covers views, CSS,
dialogs, help text, appearance, and the board, table, sprint and metrics UI.
Changes here carry back to the source by text match (see below).

**Wait for the source:** anything with a twin or a contract outside the bundle.
- **Calendar and CPM (lines 1769–1982).** These must stay bit-identical with
  `schedule.py` ("invariant 3"). A change here without the matching Python
  change breaks `crossvalidate.py`.
- **Journal.** Its format mirrors `journal.py`.
- **State schema, `normalize`, validation, project file, merge.** Project files
  move between the PC and the tablet. If one build writes a field that the
  other build's validator rejects, import breaks in one direction.
- **The `* State` banner position.** `PRISTINE` must stay below it, or the
  `crossvalidate.py` carve pulls in `document`.

## Shipping a change from here

1. Edit `index.html`.
2. Change `CACHE` in `sw.js` (`make_single.py` normally sets it to a hash of
   the files), so installed copies treat it as a new release.
3. Run `node dev/smoke.js`: it opens every view and fails on any page error.
4. Make one commit per change, with a message that says what and why.
5. Merge to `main`; GitHub Pages deploys from `main` at the repo root.

## Carrying changes back once the source is here

1. **Check for drift.** Run `make_single.py` on the uploaded source and diff
   the result against `a31a039:index.html`. If they're identical, nothing
   moved on the PC after 2026-09-26.
2. **Replay.** For each commit made here, take each hunk of its
   `index.html` diff, find the one source file that contains the hunk's old
   text, and apply it there. Because the bundle is verbatim, this is a text
   search, not a judgement call. A short script does it; where the PC also
   changed the same lines, the hunk stops and gets merged by hand.
3. Rebuild and diff against the current `index.html`. Identical means the
   carry-back is complete.

### Changes made here so far

| Change | Touches (bundle part → probable file) | Zone |
|---|---|---|
| Score: new weights (20/25/25/10/10/10), "pressing" replaces "blocks", plus `risk` and `waiting` | Tunables `CFG.score`; priority score → `score.js`; Priorities card → `priorities.js`; pop-up wording; Help → `help.js` | safe |
| Built-in task field `risk` (low, medium, high) | journal `FIELDS.task`; `EDITS` → `edits.js`; drawer; table → `table.js`; import check `TASK_RULES` | additive: the import check only tests the fields it knows, so an older build opens files that have it |
| Settings: "Use as Importance / Risk" for choice fields | project settings (Fields) | safe |
| Demo: Priority and Risk custom fields become Importance and Risk | State → `DEMO` | safe |
| Save on leaving the app: a half-typed field is committed and the pending save written at once when the app is hidden (`leaving`, `saveNow`); a comment being written is kept on the device until posted (`cDrafts`, localStorage `pm.cdraft`) | persistence; drawer | safe: same storage format |
| Task panel redraws after the press that ends an edit, not during it (`settling`, `redrawSoon`, `heldIn`, `putBack`); `render()` and `drawer()` return early while a panel field's own change handler runs; `flushEdits()` does too | drawer; first lines of `render()`; `flushEdits()` | safe |
| Bring unfinished work up to today (`behindToday`, `bringPlan`, `openBring`, dialog `dbring`), opened from the Health check. Changes tasks' `not_before` and `duration` only; `cpm()` is untouched | a part of its own after the Health check; dialog markup; Help | safe |
| Built-in task field `work_days`: the days of work in a started task whose `duration` was stretched to today. Used through `workDays()` for what is left, group % (`rollups`), the score's waiting part (`score.js`) and captured templates (`templates.js`); `workload()` counts what is left from today | journal `FIELDS.task`; `EDITS` → `edits.js`; `setStatus`, `recur`, bar drag; import check `TASK_RULES` | additive, like `risk`: both older builds open such a file and work out the same dates. **If `schedule.py` or `journal.py` reject unknown task fields, add it there** |
| Quick add reads `@name 2p fri !high` at the end of a line (`readLine`) and takes a pasted list; a card's due chip shows the task's own due date | quick add; board card | safe |
| Priorities: tasks on nobody's day (`notPlanned`, `#priotri`) | `priorities.js`; view markup; `CFG.show` | safe |
| Priorities: ▶ Start on tasks not started, in place of +25% (`firstStarted`, `unmet`); every control 48 px by touch; a quick second tap can't reach another button (`lastAct`, `CFG.ui.twiceMs`). `warnStarted()` takes extra text and says whether it spoke | `priorities.js`; board (`warnStarted`); Priorities styles; Help | safe |
| App icon menu: Add task and Today (`shortcuts` in the manifest; `fromAddress` reads `#add`, `#today`, `#task=<id>`), and the Add tasks dialog (`openAdd`, `dadd`), which is quick add's own box with `opts.dialog` | quick add; startup; dialog markup; Help; **`manifest.webmanifest`, `HOW-TO-INSTALL.txt` and two new files, `shortcut-add.png` and `shortcut-today.png`, which `make_single.py` has to copy into `Android/`** | safe |
| Wrap-up for a day, a week or an interval of your own (`wrapUp`, dialogs `dwrap` and `dwrapset`), opened from Priorities and from Metrics' Done tile. The plan at an interval's start is worked out from the log (`logByRow`, `projectAt`, `planOn`), which is only read | a part of its own after Metrics; `priorities.js` (button); `metrics.js` (tile); dialog markup; styles; Help | safe |
| Project field `wraps`, the wrap-up's intervals (null is Day and Week, `WRAPS0`) | journal `PROJ_JSON`; `DEMO`; `normalize`; import check `PROJECT_RULES` | additive, as `risk` and `work_days` are |
| Unfinished work can be carried over to the next working day as well as brought up to today (`openBring(day)`, `behindToday(day)`, `CARRY_LABEL`); a suggested start is left to move by itself | the part after the Health check | safe |
| Reminder notifications go through the service worker (`systemNotice`; `notificationclick` in `sw.js`; `#task=<id>` opens a task) | `reminders.js`; startup; **`sw.js`** | safe, but `sw.js` changes too |
| Share backup (`shareBackup`, `canShareFile`): the project through the device's share menu, as `.txt` because Chrome won't share `.json`; Import takes `.txt` too; the weekly backup's message offers it | weekly backup; File menu and file inputs (markup); Help; `HOW-TO-INSTALL.txt` | safe |
| Asks the browser to keep the project (`keepStorage`), and says so in the File menu | persistence; File menu markup | safe |

Until these changes reach the PC source, run the same version on every
device (the Pages address works on a PC too). An older build keeps a task's
`risk` and `work_days`, and the project's `wraps`, when it opens a project, but it won't track edits to
them in its history or carry them across a merge.

`node dev/tests/all.js` checks all of the above from 2026-12-29 on. Give it a
folder with a built `index.html` and `sw.js` to run the same checks on a build
from the PC source.

Splitting the bundle into guessed files now would make this harder, not
easier. Where a guessed boundary is wrong, git treats the real files as
unrelated and every change becomes a manual port. Hunks replay against the
real files wherever the boundaries actually fall.
