# Today's Workout

A 6-day lifting plan on your Android home screen, with check-offs and a weight log for every lift.

**[Download the Android app (APK)](https://github.com/JohnALeet/workout_widget/raw/main/todays-workout.apk)** · Android 8 or later · no account, no internet permission

| Today's workout | Weight log | Home screen widget |
| :---: | :---: | :---: |
| <img src="docs/app.png" width="260" alt="The app on a Monday: Push day, two of six exercises checked off, each with its weight"> | <img src="docs/weight-log.png" width="260" alt="The weight log for Incline DB press: 70 lb, a line chart and five dated entries"> | <img src="docs/widget.png" width="260" alt="Design preview of the home screen widget with six exercises and their weights"> |

*The app's screens were captured in a desktop browser with sample weights. The widget picture is a design preview.*

## What it does

- Opens on today's workout, with sets, reps, rest times and the muscle each exercise trains. Sunday is a rest day.
- Has three plans, A, B and C, and can swap a single exercise for the matching one in another plan.
- Checks off exercises, in the app or on the home screen widget.
- Logs weights in lb for each lift, with a dated history and a line chart. Checking off an exercise logs its last weight again.
- Lets you add your own exercises to any day, and remove any you don't want.
- Backs up and restores your data as text you can send yourself.

## Install

1. On your phone, download the APK from the link above and open it.
2. Allow installs from your browser when Android asks. Play Protect may warn that it doesn't recognize the developer.
3. Touch and hold the home screen, tap **Widgets**, and add **Today's Workout**.

Your weights are saved only on your phone. Uninstalling the app erases them, so send yourself a backup first.

This is an early version. The screens and logic have automated tests, but it hasn't been tested on a physical phone yet.

## Two versions

| | Android app | Claude widget |
| --- | --- | --- |
| Where | `todays-workout.apk`, source in [`android/`](android) | `widget.js` and `widget.json` |
| Needs | Android 8 or later | The Claude app on Android 12 or later, on a plan with widgets |
| Adding exercises | In the app | Edit `widget.js`, or ask Claude |

The Claude widget came first. Its code runs only inside the Claude app, so the Android app is a separate version with the same plans. The two don't share data.

## Changing the plans

Edit `PLAN` near the top of `widget.js`. Each exercise is `[name, sets × reps, rest]`, grouped by plan and by weekday (1 is Monday, 6 is Saturday). Keep the order the same across all three plans, because swaps and muscle labels go by position.

To carry the change into the Android app, see [`android/README.md`](android/README.md).
