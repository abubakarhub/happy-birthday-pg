# Birthday Arcade

Created by [Abubakar](https://github.com/abubakarhub) with [OpenAI Codex](https://github.com/openai/codex).

Open **index.html** in a browser to play offline. The six scenes are the gift, cassette, claw machine, prize ticket, scrapbook and candle. The top arrows and dots let you skip or revisit a scene. Play again starts over.

- Tap the gift to unwrap it or drag it to shake it.
- Play cycles through three written birthday notes. The two smaller buttons change notes manually.
- Move the claw by dragging across the glass or joystick, using the arrow buttons or pressing the left and right arrow keys. Grab a star tries the current position. The second try wins automatically.
- Claim the voucher to reveal Save ticket and Continue. Save ticket downloads a PNG. The barcode is decorative.
- Drag a picture to move it, tap to enlarge it, or use its circular arrows to flip it. In the viewer, use the arrows, swipe or play a slideshow. Close with the X or Escape.
- Tap the flame or Blow it out to make a wish.

## Personalise

Edit **birthday.js** and reopen **index.html** to preview changes. The default artwork uses the two supplied PNGs as sprite sheets. The scrapbook displays an original sunset illustration, flowers and a kitten. The original reference sheets, including the unused sample portrait, remain embedded as source artwork in the standalone file.

Set `name`, `sender`, `reward`, `wish` and the three notes. Short captions and notes fit best. Keep at least one note. Local audio is optional. For example, put the media beside the source files in a folder called `personal` and use entries like these in `birthday.js`.

```js
photos: [
  {src: "personal/beach.jpg", caption: "Birthday legend", focus: "50% 35%"}
],
tracks: [
  {src: "personal/mix.mp3", title: "Birthday mix"}
],
```

The first 30 photos appear in groups of up to three. Swipe quickly on a card or use the group arrows to switch groups. The thumbnail uses the focus position. Open the viewer for the whole picture. When tracks are present the cassette uses the browser's audio player controls. Playback starts on request. Some mobile browsers manage volume with the hardware buttons.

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

## Source and checks

The source runs directly from `index.html` with no dependencies to install. The CSS, SVG clipping paths, JavaScript, artwork, fonts and confetti code all live in this folder. Node.js 22 or newer can rebuild the single file with `node build.cjs`. The build embeds the default assets and licenses. Optional personal media paths stay relative, so copy your `personal` folder beside the rebuilt HTML if using those paths.

To repeat automated checks with an installed Chrome browser, run `npm ci`, `npm test` and `npm run screens`. The screenshot script saves six scenes per size to `checks`. Tests use Playwright, synthetic photos, a silent WAV and a deliberately missing track. They cover mobile-sized Chrome with touch emulation, normal and reduced motion, and desktop screenshots. Physical phones, iOS Safari and in-app browsers require separate testing.

## Privacy and credits

Nothing is uploaded by the app. There is no access code or server. Anyone with the file can inspect all embedded content. Keep personal media local unless you intend to share it with the recipient. The noindex and nofollow tags do not provide access control.

The supplied mockups are used for this birthday project. Coiny, Fredoka and Caveat are bundled with their licenses in `assets`. The canvas-confetti license is also included.
