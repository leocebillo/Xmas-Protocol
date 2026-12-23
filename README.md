# Operation Christmas — Roz Edition

A small interactive Christmas experience made for Roz. It begins with a J.A.R.V.I.S. system check and a conversation with Leo, then moves into a snowy Christmas scene with a lit tree, music and wrapped gifts to discover.

The gifts are spread across the days leading up to Christmas. Each one has a little moment of its own, with the last present held back for Christmas Day.

## The experience

- **J.A.R.V.I.S. and Leo:** a speaker-labelled introduction that builds towards Christmas Protocol, with separate retro-style voice ticks.
- **The winter scene:** a night sky, aurora, distant scenery and village lights, snowfall, evergreens and a decorated Christmas tree.
- **The presents:**
  - **December 22 — The Calls & Games:** three small memories from time spent together.
  - **December 23 — Our Little World:** a short interactive quiz.
  - **December 24 — A Note for You:** a personal letter.
  - **December 24 — Little Reasons:** five messages to discover.
  - **December 25 — The Last Present:** the Christmas Day message.

Gifts unlock at midnight using the visitor's device-local date and remain available after they open. The final gift stays sealed until December 25.

## The final letter

The Christmas Day message is about wishing you had shown more commitment, missing the calls and games, and being grateful for the chance to have tried. It speaks about the closeness you shared with care and respect, making clear that affection should never come at the expense of her comfort or boundaries.

## Music and sound

The background music is the instrumental recording **“We Wish You a Merry Christmas”**, arranged by Kevin MacLeod. It is streamed from Wikimedia Commons, so an internet connection is needed. The recording is licensed under CC BY 4.0.

Credit: Kevin MacLeod — https://incompetech.com/  
Licence: https://creativecommons.org/licenses/by/4.0/

The J.A.R.V.I.S. and Leo voice ticks and interface cues are generated in the browser for this project. Browsers may wait for the visitor's first tap before playing audio.

## Project files

- `index.html` — page structure and content containers
- `style.css` — layout, colours, scene and animations
- `script.js` — dialogue, gift schedule, interactions and personal messages
- `assets/` — artwork used in the scene

To run it locally, open `index.html` in a browser. If audio or local assets behave differently when opened directly, run the folder through a simple local web server instead.

## A note for editing

Roz's personal messages and gift content are kept in `script.js`. This project is separate from the Riah edition so the two sets of memories and messages don't get mixed together.

For a full preview, add `?director=1` to the page address. Director View makes every gift available and lets you replay the introduction; it stays hidden from the normal visitor view.
