# თეart design

One white satin ribbon runs through the whole page. The artworks hang from it at the top, it follows the reader down the margins, and it ties a bow at the contact form. The page takes its colour from the artwork in front.

## Colour
The ground, headings, buttons and bands follow the artwork in front. The colour is read from each photo's strongest hue: the ground uses lightness 85% and `--deep` uses lightness 22%, so text keeps its contrast. The kraft values below are the starting colours and the logo's.

| Token | Hex | Use |
|---|---|---|
| paper | #C4A67D | Page ground with fibre grain. All body text sits here. |
| kraft | #AA885E | Logo oval only. Fails contrast for body text. |
| board | #6E5233 | Cardboard band (commissions, footer) with white text. |
| chalk | #FFFFFF | Satin ribbon, picture mats, form fields, stitch lines, line art. |
| ink | #363434 | Text and buttons, the charcoal from the logo. |
| ink-2 | #4B3A27 | Secondary text on paper (about 4.7:1). |

## Type
- English display: Cormorant Garamond 600, line height about 1.0, headings scaled up 1.2x because of its small x-height.
- Georgian display: Noto Serif Georgian 500 at 87.5% width, line height 1.2. Google Fonts has no finer Georgian serif.
- Text in both languages: Google Sans. Line height 1.75 in Georgian and 1.6 in English.
- The traced logo is the only script lettering.

## Devices
- Running stitch: a dashed line, white on board and charcoal on paper. It is the only divider.
- White paper mat with a warm, soft shadow under every artwork.
- Petal motif (`brand/petal.svg`), used once, on the cardboard band.
- Buttons: pills in `--deep`. On dark bands they are white.
- Logo: three masked layers (`brand/logo-oval.svg`, `logo-light.svg`, `logo-ink.svg`). The oval takes `--deep`, the line drawing stays white, and the "art" lettering takes a pale `--bg`.
- Navigation: a floating bar that tucks away while scrolling down. A pill slides to the current section and the language switch has a sliding thumb. On phones it becomes a full-screen menu that opens from a circle.
- Gallery: columns are packed by height in JS. The first 6 works show, and a button reveals the rest without reflowing.

## Motion
- The 3D canvas is fixed behind the page. The camera moves down with the scroll, so the ribbon stays matched to the page layout, and it unrolls just ahead of the reader.
- Opening a piece flies the camera up to it, with the detail panel beside it (a bottom sheet on phones). The arrow keys walk along the ribbon.
- The pieces sway only slightly when the cursor passes them.
- One moment on load: the headline settles in and the pieces drop onto the ribbon one after another.
- The detail sheet opens with a spring (about 380ms) and closes faster with an ease-in (180ms).
- Switching language crossfades the page in 300ms.
- With reduced motion, all of this is off and the shelf snaps.

## Rules
- Georgian first, English as the second language. The name is always "თეart".
- Prices are in ₾. Sizes and prices are examples until the studio confirms them.
- Studio voice. No artist bio, testimonials or invented claims.
- Avoid: dark backgrounds, neon accents, middle-dot meta strings, ALL-CAPS labels, gradient scrims, identical card grids.
