#!/usr/bin/env bash
# Sastavlja rp-vaga.apk (za RP Fitness) i moja-vaga.apk (za Moje tijelo) samo alatima iz Android SDK-a (bez Gradlea).
set -euo pipefail
cd "$(dirname "$0")"
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | grep -E '/[0-9.]+$' | sort -V | tail -1)
JAR=$(ls -d "$ANDROID_HOME"/platforms/android-*/ | grep -E 'android-3[4-9](\.[0-9]+)?/$' | sort -V | tail -1)android.jar
echo "build-tools: $BT"; echo "platform: $JAR"
rm -rf out *.apk; mkdir -p out/rp out/tijelo
cp -r AndroidManifest.xml res src out/rp/; cp -r AndroidManifest.xml res src out/tijelo/
# Druga aplikacija je isti kod s drugim imenom, bojom i adresom
mv out/tijelo/src/hr/grakalic/rpvaga out/tijelo/src/hr/grakalic/mojavaga
find out/tijelo -type f -exec sed -i -e 's/hr\.grakalic\.rpvaga/hr.grakalic.mojavaga/g' \
  -e 's#rp-fitness/analytics\.html#rp-fitness/tijelo/#' -e 's/RP Fitness/Moje tijelo/g' \
  -e 's/RP Vaga/Moja vaga/g; s/RP Waage/Meine Waage/g; s/RP Scale/My scale/g' -e 's/#EF233C/#0f766e/' {} +

build() {
  local D=out/$1 APK=$2
  echo "== $APK"
  mkdir -p "$D/gen" "$D/classes"
  "$BT/aapt2" compile --dir "$D/res" -o "$D/res.zip"
  "$BT/aapt2" link -o "$D/base.apk" -I "$JAR" --manifest "$D/AndroidManifest.xml" --java "$D/gen" \
    --version-code "${VERSION_CODE:-1}" --version-name "1.${VERSION_CODE:-1}" "$D/res.zip"
  javac -Xlint:-options --release 11 -cp "$JAR" -d "$D/classes" $(find "$D/src" "$D/gen" -name '*.java')
  "$BT/d8" --release --min-api 34 --lib "$JAR" --output "$D" $(find "$D/classes" -name '*.class')
  (cd "$D" && zip -q base.apk classes.dex)
  "$BT/zipalign" -f 4 "$D/base.apk" "$D/aligned.apk"
  # Ključ vrijedi samo za ovu izgradnju: za novu verziju prvo obriši staru aplikaciju s mobitela
  local PASS; PASS=$(openssl rand -hex 16)
  keytool -genkeypair -keystore "$D/key.p12" -storetype PKCS12 -storepass "$PASS" -alias k -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Vaga"
  "$BT/apksigner" sign --ks "$D/key.p12" --ks-pass "pass:$PASS" --out "$APK" "$D/aligned.apk"
  rm -f "$D/key.p12"
  "$BT/apksigner" verify "$APK"
  "$BT/aapt2" dump badging "$APK"
}
build rp rp-vaga.apk
build tijelo moja-vaga.apk
