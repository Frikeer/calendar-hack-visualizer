# TODO

Longer-term ideas, after the initial visualizer (daily activities and weekly volume) is in place.

- [x] Volume by intensity per week (stacked bars; workout types grouped into Easy / Endurance / Marathon pace / Threshold / Speed / Race)
- [x] Daily volume within each week in the calendar view (line graph per week)
- [ ] Intensity view: easy vs. quality share per week, plus LT / VO₂max / marathon-pace work parsed from titles (e.g. "20-25 minutes at LT pace", "5 x 1 km", "13 km at marathon pace"). Builds on the intensity grouping.
- [ ] Base the charts on training load (TRIMP-like) instead of distance: weight each workout by intensity as well as volume. The plan only gives km, so this needs an estimated duration per workout (e.g. a pace per intensity) and a weight per intensity zone.
- [ ] Persist the loaded plan in localStorage
- [ ] Edit the plan: move or swap days, edit an activity, recompute totals
- [ ] Export the modified plan back to `.ics`
