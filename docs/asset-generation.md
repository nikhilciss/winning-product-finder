# Generated visual assets

All raster assets were generated using the built-in image generation tool. No API credentials, fallback CLI, external image URLs, or third-party stock images were used. The selected generated PNGs were copied into this project and encoded as optimized local WebP assets using Sharp. Product images are 640 × 640; illustrations are 420 × 420; the app mark is 160 × 160.

## Final saved locations

- `public/assets/logo.webp`: custom target / rising analytics app mark, used in the sidebar and login.
- `public/assets/products/<product-slug>.webp`: all 36 primary product photographs, used throughout the catalog, reports, comparisons, suppliers, and product research.
- `public/assets/products/<product-slug>-gallery.webp`: 14 additional lifestyle photographs, used in the product gallery. Includes the top ten products by default weighted score.
- `public/assets/illustrations/assistant.webp`: custom abstract AI companion, used in the research assistant.
- `public/assets/illustrations/empty-state.webp`: original empty-state illustration, used when a list or shortlist is empty.
- `public/assets/thumbnails/<product-slug>.webp`: local optimized copies of the generated product photographs, composed into fictional video thumbnails in the app.
- `public/assets/architecture/*.svg`: original code-native vector diagrams of system architecture, discovery, integrations, and evaluation.
- `public/assets/integrations/*.svg`, `categories/*.svg`, `avatars/*.svg`: original local vector assets.

## Final prompt set

### Logo

“Use case: logo-brand. Create a premium minimal app logo mark for Winning Product Finder, an e-commerce market intelligence platform. A bold ascending geometric arrow fused with a rounded target, in electric royal blue #2563EB. Square blue rounded tile with pure white symbol, simple crisp flat vector style, centered, no text, no shadow, no other objects. Small-app-icon legibility.”

### Product catalog template

“Use case: product-mockup. Create a photorealistic premium e-commerce studio product photograph of one [PRODUCT NAME]. Make the object immediately recognizable, functional and realistically designed. Matte ivory, sage or muted blue finish appropriate to the product, on an uncluttered very pale cool gray studio backdrop. Beautiful soft diffused lighting, subtle grounded shadow, three quarter view, centered square composition with generous padding, premium catalog quality, realistic material detail. No text, logos, watermark or other products.”

A separate image generation call was made for each of the 36 product names in `src/data/products.ts`. The first four used more specific product briefs: ivory twin-arm shoe dryer on pale lavender, sage/ivory pet-hair roller on pale beige, sage paw-cleaner cup on pale mint, and lilac compact travel steamer on pale lavender. The four Lifestyle/Smart products used the equivalent product-mockup prompt with instantly recognizable functional design and a pale cool gray background.

### Gallery template

“Use case: product-mockup. Create a beautiful editorial product photograph of [PRODUCT NAME], in an appropriate real everyday use environment, natural daylight, tasteful modern apartment or travel setting as appropriate. The product is the hero, centered, close and prominent, muted colors, realistic textures, shallow depth of field, premium catalog photo. No text or logos, square composition.”

Applied separately to shoe dryer, pet hair remover, paw cleaner, garment steamer, magnetic window cleaner, footrest, trunk organizer, tire inflator, lint brush, and plant monitor. Four additional product-specific prompts showed an arm support on a working desk, a shower filter installed in a tiled bathroom, a spill-proof bowl in a home with a dog, and an organized under-sink storage rack.

### AI companion

“Use case: stylized-concept. A premium friendly abstract AI research assistant sculptural mascot, small pearly blue glass orb with tiny sparkling star floating beside it, subtle geometric orbit ring, soft pale lavender seamless studio background, tasteful futuristic 3D art, beautiful soft shadows and realistic frosted glass, centered square image, no face no text no letters.”

### Empty state

“Use case: stylized-concept. Premium minimal 3D illustration of an open small ivory storage box with a small frosted blue magnifying glass leaning against it, one tiny blue star above, very pale blue seamless background, art-directed soft lighting and grounded shadows, friendly modern SaaS empty state, centered square with plenty of whitespace, no text no letters.”
