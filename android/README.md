# Building the Android app

- `assets/`: the app's screens (HTML, CSS, JS) and the plans. `plan.json` and `plan.js` hold the same data. Run `node makeplan.cjs` to make both again from `../widget.src.js`. The Claude widget has changed its plans and added a Plan D since these were last made, so check the app after you run it.
- `src/`: the Android shell, the home screen widget, and `Core.java`, which reads the saved data by the same rules as `app.js`.
- `res/` and `AndroidManifest.xml`: layouts, icon and settings.
- `test/`: `ui.py` tests the screens (Playwright and Chrome), and `CoreTest.java` checks that the widget's logic matches the app's.

## Build

On Ubuntu:

```sh
sudo apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk
```

`build.sh` signs the app with your own key, which is not in this repository. Make one once:

```sh
mkdir -p signing
openssl rand -hex 24 | tr -d '\n' > signing/password.txt
keytool -genkeypair -keystore signing/release.jks -storepass:file signing/password.txt -keypass:file signing/password.txt \
  -alias workout -keyalg RSA -keysize 3072 -validity 10950 -dname "CN=Todays Workout"
./build.sh
```

Android only accepts an update signed with the same key as the installed app. Keep `signing/` private, and raise `android:versionCode` for each update.
