# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A browser-only web app that visualizes running plans exported from Calendar Hack as iCal (`.ics`) files. An example plan is in `example/plan.ics`. Longer-term features are tracked in `TODO.md`.

Stack: Vite + React + TypeScript, Vitest for tests, oxlint for linting. There is no backend; the `.ics` file is read client-side.

## Commands

- `npm run dev`: start the dev server
- `npm run build`: type-check (`tsc -b`) and build
- `npm run lint`: lint with oxlint
- `npm test`: run all tests once
- `npx vitest run src/path/to/file.test.ts`: run a single test file (add `-t "name"` to filter by test name)

## Architecture

Data flows one way: `.ics` text → `src/ics/parse.ts` (`parseIcs`, generic VEVENT parsing) → `src/plan/model.ts` (`buildPlan`, Calendar Hack–specific grouping into weeks) → React components in `src/components/`. `src/plan/load.ts` chains the two steps.

- Dates are ISO `YYYY-MM-DD` strings throughout, never `Date` objects; use the UTC helpers in `src/dates.ts` so all-day dates don't shift with the time zone.
- Distances are `{min, max}` ranges (`Range` in `src/plan/activity.ts`), because Calendar Hack gives ranges like `13-14 km`. Workout type and distance are both parsed from the activity title there.
- Workout types (`ActivityType`, parsed from titles) are grouped into intensities (`Intensity`: easy, endurance, marathon pace, threshold, speed, race) by `intensityOf` in `src/plan/activity.ts`. The UI colours and groups by intensity; names and colours live in `src/components/intensities.ts`. Their colours are a deliberate cool-to-hot heat scale chosen by the user (Easy blue … Speed red, Race deep red), knowingly not colour-blind-safe for the yellow/orange/red neighbours, so keep the legends and tooltip labels.
- Training time: `src/plan/segments.ts` splits a workout into the efforts named in its title (`20-25 minutes at LT pace`, `23 km at marathon pace`, `5 x 1 km`, `8K-15K tune-up race`, and hill sprints / strides at 15 s each as speed) plus a base intensity for the remaining distance; `src/plan/duration.ts` turns that into km per intensity (`activityKm`, converting timed efforts at that intensity's pace) and then minutes per intensity using the user's paces (seconds per km per intensity). Time, training load and the Volume by intensity chart all use this one split, so they always agree. `src/plan/trainingLoad.ts` turns minutes per intensity (`activityMinutes`) into a TRIMP-style load using per-intensity weights. Paces and load weights are edited in `PaceSettings` and kept in `localStorage` via `src/settings.ts`.
- `ColumnChart` draws one column per week in the bold style from `example/image.png` (untracked reference image): no gridlines, one vertical axis line, bold tick and `W1` labels, square columns over a faint track. Both weekly charts use it and are shown one at a time via `ChartSwitcher`. The right-hand space for a `secondaryAxis` is always reserved so both charts place weeks and phases identically. `renderOverlay` / `renderUnderlay` draw a series over / behind the columns (the Strava-style distance line over the load columns).
- `src/plan/fitness.ts` (`fitnessByDay`) runs daily load through 42-day (fitness) and 7-day (fatigue) exponential averages; form is the previous day's fitness minus fatigue. Both start at the first week's average daily load. Shown by `FitnessChart`, the third chart on the toggle, which uses `ColumnChart` with `minValue` (below-zero axis) and no columns, drawing daily lines via `renderOverlay`'s `band`.
- Component tests render with `react-dom/server`'s `renderToStaticMarkup` (no DOM test library) against `example/plan.ics`, imported with `?raw`.

## Calendar Hack `.ics` format

- All events are all-day (`DTSTART;VALUE=DATE:YYYYMMDD`, with an exclusive `DTEND`).
- Each week (Mon to Sun) has a 7-day event whose SUMMARY is `Training Week N Distance: a-b km`, or `Final Training Week! Distance: a-b km`. The first week may be partial and have no distance. The app ignores the title's distance and always uses the sum of the training days (`Week.totalKm`). It also ignores Calendar Hack's week numbers and labels weeks `Week 1`, `Week 2`, … by position, because a plan may not start at its week 1 (the example has its partial first week removed).
- Week titles may end in `Phase: <name>` (e.g. `… Distance: 49.9-57.9 km Phase: Endurance`). Calendar Hack doesn't write this; the user adds it by hand. `parseWeekPhase` reads it into `Week.phase`, the weekly chart shows consecutive weeks in a phase as a labelled strip (`ColumnChart` `groups`), and the calendar splits into one `<tbody>` per phase with a heading row. Every other phase is shaded with `--phase-shade` (in `index.css`) in both places, so keep them in step.
- Each day has a 1-day event describing the workout, e.g. `Recovery 6-8 km`, `LT 13-14 km with 20-25 minutes at LT pace`, `Rest or cross-train`, `Goal Marathon`.
- Text uses iCal escapes (`\;`, `\,`, `\n`).
