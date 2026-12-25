#!/usr/bin/env bash
# Sastavlja rp-vaga.apk samo alatima iz Android SDK-a (bez Gradlea).
set -euo pipefail
cd "$(dirname "$0")"
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | grep -E '/[0-9.]+$' | sort -V | tail -1)
JAR=$(ls -d "$ANDROID_HOME"/platforms/android-*/ | grep -E 'android-3[4-9](\.[0-9]+)?/$' | sort -V | tail -1)android.jar
echo "build-tools: $BT"; echo "platform: $JAR"
rm -rf out; mkdir -p out/gen out/classes
"$BT/aapt2" compile --dir res -o out/res.zip
"$BT/aapt2" link -o out/base.apk -I "$JAR" --manifest AndroidManifest.xml --java out/gen \
  --version-code "${VERSION_CODE:-1}" --version-name "1.${VERSION_CODE:-1}" out/res.zip
javac -Xlint:-options --release 11 -cp "$JAR" -d out/classes $(find src out/gen -name '*.java')
"$BT/d8" --release --min-api 34 --lib "$JAR" --output out $(find out/classes -name '*.class')
(cd out && zip -q base.apk classes.dex)
"$BT/zipalign" -f 4 out/base.apk out/aligned.apk
# Ključ vrijedi samo za ovu izgradnju: za novu verziju prvo obriši staru aplikaciju s mobitela
PASS=$(openssl rand -hex 16)
keytool -genkeypair -keystore out/key.p12 -storetype PKCS12 -storepass "$PASS" -alias k -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=RP Vaga"
"$BT/apksigner" sign --ks out/key.p12 --ks-pass "pass:$PASS" --out rp-vaga.apk out/aligned.apk
rm -f out/key.p12
"$BT/apksigner" verify --print-certs rp-vaga.apk
"$BT/aapt2" dump badging rp-vaga.apk
