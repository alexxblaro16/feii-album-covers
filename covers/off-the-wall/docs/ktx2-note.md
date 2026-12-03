# KTX2 choice

Album, and the source picture's right (student-created / public domain / open licence / written permission): **student-created.** The route is about Michael Jackson's *Off the Wall* (Epic Records, 1979), but `public/sleeve.png` is not that cover and copies nothing from it: no person, no photograph, no commercial lettering. It is original art made for this repository by the route's author (Alejandro Blanco): a night gradient, a lit dance floor in perspective, a band of hand-laid brick, a neon title set in a system font ("OFF THE / WALL"), the line "UNA RUTA 3D DE ALEJANDRO BLANCO", three flat colour patches and a coloured square in each corner. How it was made: `tools/make-sleeve.mjs` (draws on a `<canvas>` in headless Edge with a fixed seed, so it comes out the same every time; colours and positions from `src/sleeveProbe.js`, the same file the checks below read). It is the "Off the Wall" record lying on the record-player table.

Chosen mode (ETC1S or UASTC; or PNG kept, if the encoder was missing — say so): **UASTC** (`src/sleeveKtx2.js`, `DEFAULT_SLEEVE_MODE`). Both encodes are committed; `?sleeve=png|etc1s|uastc` switches the mode for measuring.

Why it fits this sleeve (one honest reason: photo grain, sharp type, a logo...): the sleeve is mostly **sharp type and neon edges** over fine grain. Decoded off-line against the PNG (`ktx extract --transcode rgba8`, flipped back, compared pixel by pixel), ETC1S scores **29.3 dB** on the whole picture and **30.4 dB** on the title strip (rows 90–300); UASTC scores **46.2 dB** and **46.6 dB**. ETC1S also moved two of the three flat patches by Δ1; UASTC read all three back exactly (Δ0). On this machine both transcode to the same GPU format, so UASTC costs no extra GPU memory here; the price is a larger download (290 KB against 45 KB). On a phone whose GPU takes ETC2, ETC1S would also halve the GPU bytes: if the route ever needs to save memory on mobile, ETC1S is the switch to flip.

Measured on (machine, browser, date): HP OMEN laptop, Windows 11 Home 10.0.26300; Microsoft Edge 158.0.4370.45 headless, WebGL 2 on `ANGLE (Intel, Intel(R) UHD Graphics (0x0000A7A8) Direct3D11 vs_5_0 ps_5_0, D3D11)` (the integrated GPU, not a software renderer); 2026-12-03.
Levels counted (all levels on every row, or level 0 on every row): all levels on every row (10 levels, 512² down to 1²).

| Asset | File bytes (on disk) | GPU bytes (computed) | texture.format | Observation |
| --- | ---: | ---: | --- | --- |
| Source PNG | 497,535 | 1,398,100 | RGBAFormat | Unpacked on upload: 512 × 512 × 4 for level 0 plus the mipmaps three builds (× ≈ 4/3). The grain makes the file big too. |
| ETC1S .ktx2 | 45,166 | 349,552 | RGBA_BPTC_Format | Smallest file (≈ 9 % of the PNG). This Intel GPU has no ETC2, so the transcoder picks BC7: same GPU bytes as UASTC here. Visible loss on the type (30.4 dB). |
| UASTC .ktx2 | 290,221 | 349,552 | RGBA_BPTC_Format | `--zcmp 18`. File ≈ 58 % of the PNG; GPU bytes a quarter of it. Patches Δ0, type clean (46.6 dB). **Chosen.** |

**file bytes** = the size of the committed file the browser fetches. **GPU bytes** = computed in the page with `src/lib/gpuBytes.js` on the loaded texture (PNG: `TextureUtils.getByteLength` per level; KTX2: Σ `mipmaps[i].data.byteLength` as transcoded). With `?sleeve=…` the route leaves the numbers in `window.__otwSleeve` (`mode`, `colorSpace`, `bytes`, `levels`, `format`).

Texture count (renderer.info.memory.textures, a count, not bytes), before and after the sleeve loads: **not read this time.** By construction the sleeve is one more texture than before (its own material on the "Off the Wall" record; the other four records keep the procedural atlas), and the mode only changes how many bytes that texture takes, not how many textures there are. To be read with `?budget` before and after in a later pass.

Orientation check (does uv 0,0 land bottom-left and the title read upright? how was the file encoded?): **yes.** Both `.ktx2` files were encoded flipped (`--lower_left_maps_to_s0t0`; `ktx info` shows `KTXorientation: ru`), and the first data row of each decoded file holds the green corner square (`rgb(47, 191, 113)` UASTC, `rgb(49, 190, 115)` ETC1S), the one drawn bottom-left = uv 0,0. On screen the title reads upright on the table. No `1.0 - vUv.y` anywhere.
colorSpace check (what does texture.colorSpace log after loading? what did you do if it was not srgb?): **`srgb` in all three modes.** Both encodes used `--assign_oetf srgb` (`Transfer: KHR_DF_TRANSFER_SRGB`); the PNG is labelled sRGB by the route's own loader (`SrgbTextureLoader` in `src/sleeveKtx2.js`). Because that label cannot see a conversion baked into the pixels, the three flat patches were also read back from the decoded files: pink 255,95,162 · grey 128,128,128 · gold 255,209,102 → UASTC Δ0/Δ0/Δ0, ETC1S Δ1/Δ0/Δ1.

## How these numbers were made (2026-12-03)

Encoder: KTX-Software **v4.4.2** (`toktx`, `ktx`, official Khronos installer for Windows). From the repo root:

```bash
node covers/off-the-wall/tools/make-sleeve.mjs   # needs puppeteer-core and Edge
npm run encode -- off-the-wall                    # scripts/encode-cover.mjs
```

which ran

```bash
toktx --t2 --encode etc1s --genmipmap --lower_left_maps_to_s0t0 --assign_oetf srgb \
  covers/off-the-wall/public/sleeve-etc1s.ktx2 covers/off-the-wall/public/sleeve.png
toktx --t2 --encode uastc --zcmp 18 --genmipmap --lower_left_maps_to_s0t0 --assign_oetf srgb \
  covers/off-the-wall/public/sleeve-uastc.ktx2 covers/off-the-wall/public/sleeve.png
```

and checked each output with `ktx info` (valid, sRGB transfer, `ru`). Quality: `ktx extract --transcode rgba8` on each file, then the decoded picture and the PNG were compared in a canvas (PSNR over RGB, the title strip, the patches and the corners).

---

# Rights of everything the route shows (D8)

- **Authored by the route's author (drawn or modelled in code):** the brick wall and its shader, Michael and every set piece, the own KTX2 sleeve above, the five period sleeves on the record-player table (`sleeves.js`: toy blocks for 1970, snowflakes for the Christmas album, sunset rings for 1976, neon for 1979, op-art waves for 1969; each says "diseño propio" and copies no cover), the 1979 studio monitor (a live render of the scene from the tripod camera, like the 1982 one), the TV's two drawn scenes ("Noche de baile" with an invented robot dancer and "Noche de niebla": moon, fog and bats, in black and white; no music-video frames), the arcade demo, `public/thumbnail.svg` and the shoe squeak, synthesised with Web Audio.
- **Removed for D8:** the commercial cover JPGs, the `src/sounds/*.mp3` and the Pinterest/Tumblr GIFs and Reddit photo (instructor, 2026-11-30); and, in this PR, the cover artwork the route still fetched from Apple at load time (`covers.js` now returns no picture), a Google thumbnail of a 1982 photo session and every shout (the "Shouts" buttons are gone).
- **Sounds:**
  - *Shouts* ("¡Ji-ji!", "¡Au!", "¡Hoo!"): **recorded by the route's author with his own voice** (Alejandro Blanco, Samsung voice recorder, 2026-12-03), so they are student-created. Originals kept outside the repository; the committed files are trimmed, high-passed at 80 Hz, loudness-normalised (−16 LUFS, −1.5 dBTP) and encoded to 64 kbps mono MP3 with ffmpeg: `public/voz-alejandro/jiji.mp3` (15,264 B), `au.mp3` (5,651 B), `hoo.mp3` (6,069 B). Played by `src/voice.js`; the panel's group is labelled "Gritos (mi voz)". They replace the instructor-removed samples of unknown origin; there is no recording of Michael Jackson in the route.
  - *Shoe squeak:* synthesised with Web Audio (filtered noise), no recording.
  - *Music:* see the next line.
- **Public domain video:** the TV's third scene, "Noticias", plays `public/casa-blanca-1984.webm` (8.5 s, muted, 320 px, VP9, 217,260 B): Michael Jackson at the White House on 14 May 1984, filmed by the **White House Television Office** (a work of the U.S. federal government, so public domain; U.S. National Archives, catalog 75502270). Taken from Wikimedia Commons, `File:Michael Jackson White House speech 1984.webm` (cut from `File:President Reagan and Michael Jackson.webm`), re-encoded smaller with ffmpeg and without sound. It is not a music video: no free clip of the album videos exists.
- **Streamed, not hosted:** 30-second previews served by Apple Music (iTunes Search API) and the official Spotify embed, both with a link to the album. ℗ 1979 MJJ Productions Inc.
- **Fonts:** Yellowtail, Mr Dafoe, Oswald, Architects Daughter and Monoton from Google Fonts (SIL Open Font License).
- **Photos in the info cards, linked from Wikimedia Commons** (author and licence as each file page gives them, read 2026-12-03; each card shows its credit):

| Card | File | Author | Licence |
| --- | --- | --- | --- |
| Studio 54 | 54-ny.jpg | Americasroof | CC BY-SA 3.0 |
| Grammy | Grammy Award trophies - Kenny Rogers "The Gambler" (cropped).jpg | Thank You (23 Millions+) views, Los Angeles | CC BY 2.0 |
| Polaroid | Polaroid SX-70 camera.jpg | Michael Gatchell | CC BY 2.0 |
| Arcade | Asteroids upright cabinet.jpg | Aaron Hightower (Ahigh) | CC BY-SA 3.0 |
| Boombox | Sharp GF-999 Boombox - Exhibit at Edo Tokyo Museum (edited).jpeg | Nesnad | CC BY 4.0 |
| Walkman | Original Sony Walkman TPS-L2.JPG | Binarysequence | CC BY-SA 4.0 |
| Billie Jean | Michael Jackson glove (8229092427).jpg | John Seb Barber, Leeds | CC BY 2.0 |
| Rubik | Rubiks cube by keqs.jpg | Lars Karlsson (Keqs) | CC BY-SA 3.0 |
| Beat It | Michael Jackson Beat It Jacket (6043162620).jpg | Phillip, Miami | CC BY 2.0 |
| Thriller | Michael Jackson Thriller Jacket, Grammy Museum 2020.jpg | Mic JohnsonLP | CC BY 2.0 |
| Muscles (a boa, not his) | Boa-Constrictor-Imperator-Belize-Zoo.jpg | Bjørn Christian Tørrissen | CC BY-SA 3.0 |
| Tiger (a cub, not the shoot's) | Tiger Cub - JCTR.jpg | Join2manish | CC BY-SA 4.0 |
| TV and console | Atari-2600-Wood-4Sw-Set.jpg | Evan Amos | Public domain |
| Westlake | Westlake Recording Studios.jpg | Abi Skipp, London | CC BY 2.0 |
| Black backdrop (a studio, not the shoot's) | Professionelle Produktfotografie im Fotostudio.jpg | Klaus Ohlenschläger | CC BY-SA 4.0 |

Historical facts in the cards: Wikipedia ([Billie Jean](https://en.wikipedia.org/wiki/Billie_Jean), [Thriller (music video)](https://en.wikipedia.org/wiki/Thriller_(music_video))), the [Billboard chart history](https://www.billboard.com/artist/michael-jackson/chart-history/hsi/) and the [Library of Congress National Film Registry](https://www.loc.gov/programs/national-film-preservation-board/film-registry/complete-national-film-registry-listing/).
