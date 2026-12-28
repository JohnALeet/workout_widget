#!/bin/bash
# Builds a signed APK. Needs: aapt, javac, dalvik-exchange (dx), zipalign, apksigner, and Android platform 23.
set -e
cd "$(dirname "$0")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf out && mkdir -p out/gen out/classes
aapt package -f -m -J out/gen -M AndroidManifest.xml -S res -A assets -I $JAR -0 arsc -F out/raw.apk
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath $JAR -d out/classes $(find src out/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=26 --output=out/classes.dex out/classes
(cd out && aapt add raw.apk classes.dex > /dev/null)
zipalign -f -p 4 out/raw.apk out/aligned.apk
apksigner sign --ks signing/release.jks --ks-pass file:signing/password.txt --out todays-workout.apk out/aligned.apk
rm -rf out/raw.apk out/aligned.apk
