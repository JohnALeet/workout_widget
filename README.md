# Today's Workout

A 6-day lifting plan on your Android home screen, with check-offs, a weight log for every lift, and profiles for workouts of your own.

**[Download the Android app (APK)](https://github.com/JohnALeet/workout_widget/raw/main/todays-workout.apk)** · Android 8 or later · no account, no internet permission

| Today's workout | Weight log | Home screen widget |
| :---: | :---: | :---: |
| <img src="docs/app.png" width="260" alt="The app on a Monday: Push day, two of six exercises checked off, each with its weight"> | <img src="docs/weight-log.png" width="260" alt="The weight log for Incline DB press: 70 lb, a line chart and five dated entries"> | <img src="docs/widget.png" width="260" alt="Design preview of the home screen widget with six exercises and their weights"> |

| Profiles | Workout editor |
| :---: | :---: |
| <img src="docs/profiles.png" width="260" alt="Edit workouts: three profiles, one loaded, with buttons to rename, share, delete, save, create and import, then the days of the week"> | <img src="docs/editor.png" width="260" alt="The editor for a Monday workout named Chest day, with arrows to reorder and a cross to remove each exercise"> |

*The app's screens were captured in a desktop browser with sample weights. The widget picture is a design preview.*

## What it does

- Opens on today's workout, with sets, reps, rest times and the muscle each exercise trains. Sunday is a rest day.
- Has three plans, A, B and C, and can swap a single exercise for the matching one in another plan.
- Checks off exercises, in the app or on the home screen widget.
- Logs weights in lb for each lift, with a dated history and a line chart. Checking off an exercise logs its last weight again.
- Lets you add your own exercises to any day, and remove any you don't want.
- Saves whole weeks as profiles you can edit, load, rename, share and delete.
- Backs up and restores your data as text you can send yourself.

## Edit workouts and profiles in the Android app

Tap **Edit workouts** in the app, or **Edit** on the home screen widget.

- **Save as new** copies the week you're looking at into a profile. **New blank** starts an empty one.
- **Load** a profile by tapping it. The app and the widget both switch to it.
- **In a profile**, open a day to name the workout and to add, change, reorder or remove exercises. A day with no exercises is a rest day.
- **Share** sends a profile as text. The other person pastes it under **Import**.
- **The built-in 6-day plan** can't be deleted. You can add and remove exercises in it, and save it as a profile to change everything else.

Weights are kept by exercise name, so they carry over between profiles. Deleting a profile doesn't delete its weights.

## Install the Android app

1. On your phone, download the APK from the link above and open it.
2. Allow installs from your browser when Android asks. Play Protect may warn that it doesn't recognize the developer.
3. Touch and hold the home screen, tap **Widgets**, and add **Today's Workout**.

To update, download the APK again and open it. Your data stays.

Your weights and profiles are saved only on your phone. Uninstalling the app erases them, so send yourself a backup first.

This is an early version. The screens and logic have automated tests, but it hasn't been tested on a physical phone yet.

## Claude widget

This version runs inside the Claude app on Android.

| Today's workout | Weight log |
| :---: | :---: |
| <img src="docs/claude-widget.png" width="260" alt="The Claude widget on a Monday: Push day, two of six exercises checked off, with weights, a swap button on each row and a pencil button at the bottom"> | <img src="docs/claude-widget-log.png" width="260" alt="The widget's weight log for Incline DB press: 70 lb, a line chart and five dated entries"> |

| Plans | Edit a day | Edit an exercise |
| :---: | :---: | :---: |
| <img src="docs/claude-widget-plans.png" width="260" alt="The list of plans: built-in A, B and C, and two custom plans, Summer cut loaded and Hotel gym"> | <img src="docs/claude-widget-day.png" width="260" alt="Monday, named Chest day, with three exercises and buttons to add an exercise and name the day"> | <img src="docs/claude-widget-exercise.png" width="260" alt="Landmine twist with plus and minus buttons for sets, reps and rest, and buttons to rename, move and remove it"> |

*Simulated previews with sample data. The phone's own font may look slightly different.*

- **Tap an exercise** to open its weight log, with a simple drawing of the lift's start and finish positions. The drawings are schematic, not a form check.
- **Tap the circle** beside it to cross the exercise off. Tap again to undo.
- **Four built-in plans**, A to D. Plan D is built from exercises Jeff Nippard recommends.

On the large widget, tap the pencil to edit:

- **Copy to edit** saves a built-in plan as your own. **New plan** starts a blank one.
- **Load** a plan by tapping it in the list. The switch button also cycles through your plans.
- **Open a day** to name it and to add, change, reorder or remove exercises. You can type an exercise in one go, such as `Hip thrust 4 x 8-12 90 s`.

Renaming an exercise moves its weight log to the new name.

## Two versions

| | Android app | Claude widget |
| --- | --- | --- |
| Where | `todays-workout.apk`, source in [`android/`](android) | `widget.js` and `widget.json`, readable source in `widget.src.js` |
| Needs | Android 8 or later | The Claude app on Android 12 or later, on a plan with widgets |
| Custom workouts | Editor and up to 30 profiles | Editor and up to 6 plans of your own |
| Share a profile | Yes, as text | No |

The Claude widget came first. Its code runs only inside the Claude app, so the Android app is a separate version. The newest changes (Plan D, updated exercises in A, B and C, the lift drawings and the separate circle tap) are only in the Claude widget so far. The two don't share data.

## Changing the built-in plans

Edit `PLAN` near the top of `widget.src.js`, then run `npm install` and `npm run pack` to rebuild `widget.js`. Don't edit `widget.js` by hand: it's packed to fit the 64 KB widget limit. Each exercise is `[name, sets × reps, rest]`, grouped by plan and by weekday (1 is Monday, 6 is Saturday). Keep the order the same across all four plans, because swaps and muscle labels go by position.

To carry the change into the Android app, see [`android/README.md`](android/README.md).
