#!/usr/bin/env bash

SCRIPT_DIR=$( cd -- "$( dirname -- "${BASH_SOURCE[0]}" )" &> /dev/null && pwd)

declare -a SITE_THEMES=("uagc" "journalism" "china")

for theme in "${SITE_THEMES[@]}"
do
  echo "Running frontend build for \"$theme\"."
  cd $SCRIPT_DIR/../docroot/themes/$theme
  npm install
  npm run build
done

