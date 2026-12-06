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

## Calendar Hack `.ics` format

- All events are all-day (`DTSTART;VALUE=DATE:YYYYMMDD`, with an exclusive `DTEND`).
- Each week (Mon to Sun) has a 7-day event whose SUMMARY is `Training Week N Distance: a-b km`, or `Final Training Week! Distance: a-b km`. The first week may be partial and have no distance.
- Each day has a 1-day event describing the workout, e.g. `Recovery 6-8 km`, `LT 13-14 km with 20-25 minutes at LT pace`, `Rest or cross-train`, `Goal Marathon`.
- Text uses iCal escapes (`\;`, `\,`, `\n`).
