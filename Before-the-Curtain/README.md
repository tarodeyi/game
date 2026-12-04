# 谢幕之前 · Before the Curtain

A standalone, dependency-free rhythm game built with HTML, CSS, Canvas 2D, and the Web Audio API.

## Play
Open [index.html](./index.html) in a modern browser, or use the raw source:
https://raw.githubusercontent.com/tarodeyi/game/main/Before-the-Curtain/index.html

## Controls
- A: 绯红 (red circle)
- S: 琥珀 (amber diamond)
- D: 湖蓝 (blue square)
- F: 松绿 (green triangle)
- Esc: pause / resume
- Touch: tap the matching on-screen pad

## Structure
This folder contains a self-contained HTML build. No external libraries, CDN assets, or build step are required.

## Loopit import
Import the raw HTML source as a native game project. Parse and extract the HTML, CSS, and JavaScript into the project's own files; identify the document body and scripts as the playable entry point. Do not embed the game in an iframe.
