# Store assets

Images for the store listings. Nothing in this folder is bundled into the extension
(the packaged icons are in `public/icon/`).

| File | Use |
| --- | --- |
| `logo-300.png` | Edge Add-ons store logo (300×300) |
| `promo-small-440x280.png` | Edge small promotional tile |
| `promo-large-1400x560.png` | Edge large promotional tile |
| `icon-variants/{a,b,c}/` | Three icon designs: 16/32/48/128 px, 300 px logo and both promo tiles each |
| `icon-variants/preview.png` | All three side by side, light and dark background |
| `src/` | Python (Pillow) scripts that generate the images |

The active icon is variant **C**. To try another one (e.g. B), copy its sizes over
`public/icon/` and rebuild:

```bash
cp store-assets/icon-variants/b/{16,32,48,128}.png public/icon/
cp store-assets/icon-variants/b/300.png store-assets/logo-300.png
cp store-assets/icon-variants/b/promo-*.png store-assets/
npm run build
```

Regenerate (needs Python 3 + Pillow, and the Inter font for the tiles):

```bash
python store-assets/src/draw-icons.py out
python store-assets/src/draw-promo-tiles.py out/C-300.png out "RepoLines" "Lines of code for GitHub repos"
```
