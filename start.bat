@echo off
title Buho Tech SEO Auditor
cd /d "%~dp0"
echo Buho Tech SEO Auditor - Buhu Labs
if "%~1"=="" (
  node auditor.js
) else (
  node auditor.js %1 --brand "%~2"
)
