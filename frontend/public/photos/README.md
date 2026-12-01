# Real dress photography

Everything on the site is **photo-first**: if a real photo exists for a slot it is shown, otherwise the generated artwork is drawn.
Open the running site at `/#/photo-guide` to see every slot, its exact file name and whether it already has a photo.

## Fastest way to get a fully photographic site — pools

Drop 6–10 photos per category here. Every product, design, tile and category in that group fills from the pool automatically.

```
pool/three-piece/   three-piece sets, full length
pool/kurti/         kurtis
pool/dress/         dresses
pool/gown/          gowns / anarkalis / wedding wear  (falls back to dress)
pool/fabric/        fabric close-ups
```

File names inside a pool don't matter (`01.jpg`, `02.jpg` … is fine). Pool photos repeat across products when there are fewer photos than products.

## Exact photos (always win over pools)

```
products/<product-slug>/1.jpg      front (main shop image)
products/<product-slug>/2.jpg      second angle (shown on hover)
products/<product-slug>/3.jpg      back
products/<product-slug>/4.jpg      fabric close-up
products/<product-slug>/<colour>/1.jpg   optional: shot for one colour (e.g. .../muted-rose/1.jpg)
designs/df-d-1001.jpg              design gallery + booking (design ID, lower-case)
categories/kurti.jpg               category tiles
fabrics/cotton-lawn.jpg            fabric swatches
blog/<post-slug>.jpg               article covers
site/hero.jpg                      homepage hero (the single biggest visual)
site/tailoring.jpg, site/outlet.jpg, site/factory.jpg …   see the photo guide page
```

Product slugs are the product name in lower-case with dashes, e.g. `Noor Jacquard Three Piece` → `noor-jacquard-three-piece`.
Formats: `.jpg .jpeg .png .webp .avif`. Names are case-insensitive.

## After adding photos

```bash
npm run photos            # re-index (also runs automatically on npm start and every build)
npm run photos:optimize   # optional: shrink big files in place (keep your originals elsewhere!)
npm run photos:watch      # optional: re-index automatically while you add files
```

Then commit and push — GitHub Actions re-deploys the preview.

Use only photographs you own or have licensed for commercial use.
