# Today's Workout

An Android Home screen widget for the Claude app. It shows the day's workout from a 6-day lifting plan and logs the weight used on each lift.

## What it does

- Opens on today's workout, with sets, reps and rest times. Sunday is a rest day.
- Moves back and forward through the week, and returns to today after 10 minutes.
- Switches between three plans: A, B and C.
- Swaps a single exercise for the matching one from another plan.
- Lights an exercise's dot when tapped, to mark it done.
- Logs weights in lb for each lift, with a dated history and a line chart. It keeps the last 24 entries per lift.

## Files

| File | Purpose |
| --- | --- |
| `widget.js` | The widget: plans, layout, actions and weight log |
| `widget.json` | Its name, settings and the requests it was built from |

## Changing the plan

Edit `PLAN` near the top of `widget.js`. Each exercise is `[name, sets × reps, rest]`, grouped by plan and by weekday (1 is Monday, 6 is Saturday).

Keep the exercises in the same order across all three plans. Swaps and muscle labels go by position, so slot 1 in Plan A must train the same muscles as slot 1 in Plans B and C.

## Running it

The code runs inside the Claude app's widget host on Android 12 or later. It is not a standalone Android app, and it won't run in a browser or in Node.

Logged weights are saved by the widget on the phone. They are not in this repository.
