#!/usr/bin/env bash
# SEO Auditor — launcher (Linux / macOS)
cd "$(dirname "$0")"
echo "🔍  Búho Tech SEO Auditor · Búho Labs"
if [ -n "$1" ]; then
  node auditor.js "$1" --brand "${2:-Búho Studio}"
else
  node auditor.js
fi
