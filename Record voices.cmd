@echo off
title Learn and Play - keep this window open while recording
cd /d "%~dp0"
start "" http://localhost:5178/record/
node tools\serve.mjs
pause
