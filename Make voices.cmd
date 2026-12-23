@echo off
title Learn and Play - making voices
cd /d "%~dp0"
if not exist tools\voice-maker\node_modules (
  echo Getting ready. This happens once.
  pushd tools\voice-maker
  call npm install --omit=optional --no-fund --no-audit
  popd
)
node tools\voice-maker\make-voices.mjs
pause
