# Birthday Arcade

Created by [Abubakar](https://github.com/abubakarhub) with [OpenAI Codex](https://github.com/openai/codex).

Open **dist/Birthday Arcade.html** to play the standalone version offline. The source website starts at **index.html**. All 12 scenes use the existing vanilla JavaScript, SVG, CSS and Node build.

## Play

- The arrows at the top move between scenes. The numbered menu opens the full scene list and discoveries. Music controls sit below the main button or inside the Memory Mix player. Tap the speaker once to mute music, game effects and voice notes everywhere. The browser remembers this setting across reloads when storage is available. The playlist also has a separate effects switch.
- Drag the gift to shake it, or tap to open. Memory Mix plays five original instrumentals. The playlist includes the original birthday notes and a local MP3 picker. Each scene suggests a track until you select one or press play. Music continues while changing scenes. You can swipe or drag the seek bar, repeat one track, or shuffle the next selection.
- Drag across the glass or joystick, press the arrow keys, or tap a toy. The claw catches the targeted plush on the second try if the first misses. Play again to collect all five.
- Open Your Birthday Loot to choose a treat. Collecting is free. Confirming a claim uses one allowance. The five toys and any physical prizes won on the wheel share that limit. Save tickets individually or as one long PNG. Only tickets stamped CLAIMED represent selected treats. Send the screenshot yourself.
- Tap the star or Spin it! to spin the wheel. Flip through Birthday Wrapped and open the seven letters. Look for little gold stars to find an eighth.
- Use the menu or photo booth to add pictures on this device. Drag a Polaroid to rearrange, swipe quickly for more groups, or tap to enlarge. Pinch to zoom, double tap to reset, or try a slideshow. The photo booth prints up to four full images on each strip. With no photos it prints illustrated stickers.
- Use the flame, the button or the optional microphone. A secure browser context with microphone permission is needed for blowing. The analyser reads live amplitude, never records or sends audio, and stops on a blow, cancellation, backgrounding, timeout or scene exit. After the wish, choose Cut cake and drag the knife left or focus it and press Enter.
- The final letter can be tapped to show it immediately. Replay keeps your collection. The finale also links to the scrapbook, mix and wallet and exports a birthday card.

## Personalise

Edit **birthday.js**. Set `name`, `date` as a display string and `age` for extra candles. Keep the five prize IDs intact and edit their rewards, colours and win messages. Set `maxRedemptions` to 0 for collecting only, 1 for one treat or another whole number for more. Wheel options flagged `treat` use that same allowance. The options, stats, messages, hidden photo, voice note, feature switches and playlist are all in this file.

Use short labels. For example, you can add entries like these inside the existing arrays or replace the corresponding settings.

```js
photos: [
  {src: "personal/beach.jpg", caption: "Birthday legend", focus: "50% 35%"}
],
tracks: [
  {title: "Birthday mix", src: "music/my-mix.mp3", cover: "personal/cover.jpg", hue: 30, message: "A little playlist for today."}
],
voice: "personal/voice.mp3",
hiddenPhoto: "personal/surprise.jpg",
```

Up to 30 photos appear in groups of three. The focus position affects thumbnails. Full-screen views and strip exports preserve aspect ratio. A cover defaults to a gallery picture when available. With no tracks the cassette still has birthday notes. The original mockup sheets, including the unused sample portrait, remain part of the artwork. The scrapbook defaults to an illustrated sunset.

### Files and privacy

- Local uploads are held only in the current tab until reload. The page never uploads them. Add private files to the ignored `personal/` directory. Use `music/` only for audio you intend to distribute with the site.
- Run `node build.cjs` with Node.js 22 or newer after changing any media or configuration. The standard build embeds referenced images and audio from `assets/` and `music/`. It also generates `offline-media.js` for opening the source entry point from disk. This file is included in the source ZIP. After a fresh Git clone, run the build before using the source from disk. A source site served via HTTP loads media directly.
- To deliberately embed configured files from `personal/` in a local gift, use `node build.cjs --personal`. This also places those files in the generated offline media pack. Inspect your export before sharing. To return to a non-personal build, clear personal configuration and run the standard build again.
- The app is static. Anyone with the HTML can inspect embedded files and text. The wallet is a friendly local record, not a secure redemption service. Tickets and discoveries persist in localStorage on this browser and origin. Clearing site data, using another browser or changing file locations may reset the allowance. No automatic messages are sent.

## Deploy

For a static host such as Vercel or Netlify, import this repository and use the following settings.

| Setting | Value |
| --- | --- |
| Branch | `main` |
| Root directory | Repository root |
| Framework | Other / static site |
| Build command | `npm run build` |
| Output directory | `dist` |

The build writes the site to `dist/index.html` and an identical offline copy to `dist/Birthday Arcade.html`. Both are generated locally or on the host. For GitHub Pages, you can also publish directly from `main` and `/ (root)` using the source `index.html` and its relative assets.

## Verification

With Chrome installed, run `npm ci` and `npm test`. The suite builds both exports, exercises real audio, checks five claw rewards and all eight wheel results, verifies the shared claim limit and PNG files, and tests interactions on synthetic media including microphone denial and cleanup. A silent WAV is used only as a control fixture in tests. It is excluded from the site. Run `npm run screens` for all 12 scenes at 375 × 667, 390 × 844 and 1366 × 768. Results go into `checks/`.

For a second engine, install Playwright WebKit with `npx playwright install webkit` and run `node tests/webkit.cjs` after building. The Windows WebKit test browser requires separate MP3 files. The build copies these into `dist/music` for browsers without Web Audio. Keep this folder next to the HTML for those browsers. The default tracks are also embedded for modern browsers.

These are automated Chrome and WebKit checks. Physical iPhones, Android hardware and WhatsApp in-app browsers need separate testing. If an embedded browser blocks saving, open the link in a system browser.

## Credits

The original supplied mockups are used as sprite sheets. Four additional toys were created with the built-in image generation tool. The prompts and production notes are in [ASSETS.md](ASSETS.md). Sound generated the five original instrumentals and foley. Web Audio provides reactive game cues. Coiny, Fredoka, Caveat and canvas-confetti are bundled with their licenses in `assets/`.
