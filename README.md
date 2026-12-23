# A Place Where Nothing Is Expected of You.

A night garden to rest in. A bench with rain, a pond that keeps what is written on it, fireflies, a lily with a letter in it, a moon that says goodnight, and now and then a shooting star, in the sky and on the water. Nothing to finish.

## Make it yours

- **The words** are all near the top of `index.html`, in plain text. Each `<li>` is one firefly: add or remove as many as you like, but keep at least one.
- **Your voice**: put a recording named `goodnight.mp3` next to `index.html`, and the moon plays it when it is touched. Until then the moon only shows the written goodnight.
- **The music**: replace `piano.mp3` with any other song under the same name.
- **The hidden line** is with the one firefly whose light is out, in the grass at the foot of the bench.

What is written on the pond is kept by the visitor's own browser and never sent anywhere, so nobody else can read it. How long it lasts is up to that browser. When the garden is shown inside another site, such as claude.ai, Safari may forget it once it is fully closed; at a web address of its own it lasts longer.

## See it

Run `python3 -m http.server` in this folder and open http://localhost:8000. Opened directly as a file, the piano and the voice stay silent.

`node one-file.cjs garden.html` makes the version for claude.ai: a single page with the sounds inside it, because a page with a second file may not open for someone who only has the link.

`node check.cjs` walks through the whole garden and tries everything in it (needs Playwright). `node check.cjs garden.html` does the same for the single page.

## Credits

The piano in `piano.mp3` is made from the notes of the Salamander Grand Piano by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
