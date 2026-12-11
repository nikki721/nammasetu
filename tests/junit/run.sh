#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."

build=tests/junit/build
mkdir -p "$build/tools" "$build/classes" "$build/reports"

fetch_jar() {
  local repository_path=$1 expected_sha=$2 path temporary
  path="$build/tools/${repository_path##*/}"
  if ! printf '%s  %s\n' "$expected_sha" "$path" | shasum -a 256 -c >/dev/null 2>&1; then
    temporary=$(mktemp "$build/tools/.download.XXXXXX")
    if ! curl --fail --silent --show-error --location --retry 2 \
      "https://repo.maven.apache.org/maven2/$repository_path" -o "$temporary" ||
      ! printf '%s  %s\n' "$expected_sha" "$temporary" | shasum -a 256 -c >&2; then
      rm -f -- "$temporary"
      return 1
    fi
    mv -- "$temporary" "$path"
  fi
  printf '%s\n' "$path"
}

junit=$(fetch_jar org/junit/platform/junit-platform-console-standalone/1.11.4/junit-platform-console-standalone-1.11.4.jar \
  b016ef6b1c3454d6d7c2c88ce081dabf289699686af6622d6e4e2e1b54b4a2fc)

if command -v javac >/dev/null; then
  javac --release 17 -cp "$junit" -d "$build/classes" tests/junit/src/NammaSetuTest.java
else
  ecj=$(fetch_jar org/eclipse/jdt/ecj/3.38.0/ecj-3.38.0.jar \
    97c566b120009c203a2fc8b291f4a9adbc171cf1ccb70f06f6b4e1828c00ce8e)
  java -jar "$ecj" -17 -proc:none -cp "$junit" -d "$build/classes" tests/junit/src/NammaSetuTest.java
fi

npm run build
java -jar "$junit" execute --disable-ansi-colors --class-path "$build/classes" \
  --select-class NammaSetuTest --reports-dir "$build/reports" --fail-if-no-tests
