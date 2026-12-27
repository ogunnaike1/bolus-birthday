#!/bin/sh
# Rebuild prototype/bundle.js after editing prototype/js/*
cd "$(dirname "$0")/../prototype" && npx --yes esbuild js/app.js --bundle --minify --format=iife --loader:.png=dataurl --outfile=bundle.js
