# TODO

Longer-term ideas, after the initial visualizer (daily activities and weekly volume) is in place.

- [x] Volume by intensity per week (stacked bars; workout types grouped into Easy / Endurance / Marathon pace / Threshold / Speed / Race)
- [x] Daily volume within each week in the calendar view (line graph per week)
- [ ] Intensity view: easy vs. quality share per week, plus LT / VO₂max / marathon-pace work parsed from titles (e.g. "20-25 minutes at LT pace", "5 x 1 km", "13 km at marathon pace"). Builds on the intensity grouping.
- [x] Training time per day and week from user-entered paces per intensity (workouts split into their efforts, e.g. LT minutes + easy remainder)
- [x] Training load (TRIMP-like: minutes per intensity × editable zone weight) as bars in the weekly chart, with distance as a Strava-style line
- [ ] Show load in the other views too (volume by intensity, the daily line, calendar cells)
- [ ] Persist the loaded plan in localStorage
- [ ] Edit the plan: move or swap days, edit an activity, recompute totals
- [ ] Export the modified plan back to `.ics`
