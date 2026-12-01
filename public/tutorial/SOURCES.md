# Tutorial asset sources

The records below describe the unchanged originals. The welcome cards serve
`astronaut.webp` (800×1427) and `hugh-cat.webp` (1211×681) derived from them.

## Images

### astronaut.jpg

- Source: https://app.paper.design/file-assets/01M5FR54E0729H8ATH9J80M8QN/01M5N2W6R0019M20KWSQHK287F.jpg
- SHA-256: `ffd223211fafc0b0062c8a1b80f7f81de51bfe83c56f26046bdcc4a86d915358`
- Bytes: 174718
- Dimensions: 1148x2048 (JPEG, sRGB)
- Signature: `FF D8 FF E0` (JPEG/JFIF)

### hugh-cat.png

- Source: https://app.paper.design/file-assets/01M5FR54E0729H8ATH9J80M8QN/01M5K9MBKFPK03K28S8GD6RR4P.png
- SHA-256: `9ea39dace4710901d0df6612e6104f1acb6cb92a532f983a60dc72dcbe0a66d4`
- Bytes: 612806
- Dimensions: 1211x681 (PNG, sRGB)
- Signature: `89 50 4E 47 0D 0A 1A 0A` (PNG)

Both files were downloaded twice from the URLs above and the two fetches hashed identically.

## Font

Bodoni Moda, weight 700, optical size 60, Latin subset (static instance).

- CSS endpoint: https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@60,700&display=swap
- WOFF2: https://fonts.gstatic.com/s/bodonimoda/v28/aFT67PxzY382XsXX63LUYL6GYFcan6NJrKp-FPvfJMShrpsGFUt8oand8Id4tA.woff2
- SHA-256: `35768d8dbe0562835ad4d637124b0ba4763be1b6326d1be9e59d508426ec3307`
- Bytes: 14732
- Signature: `77 4F 46 32` (`wOF2`)
- Unicode range: `U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD`
- Served from `src/css/font/`; no remote font request at runtime.

### License

- Upstream OFL: https://raw.githubusercontent.com/google/fonts/main/ofl/bodonimoda/OFL.txt
- Local copy: `public/tutorial/BodoniModa-OFL.txt`
- Shipping: the notice lives under `public/` because Vite does not emit files from `src/`; it ships as a static asset next to the artwork and font it covers.
- SHA-256: `931dfe2e0cd3c9443295f5c1d754b8a8403bf060df50c1d5900267ade83d0046`
- Bytes: 4400
- Copyright 2020 The Bodoni Moda Project Authors, SIL Open Font License 1.1.
