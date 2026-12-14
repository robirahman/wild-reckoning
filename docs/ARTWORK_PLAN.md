# Wild Reckoning artwork plan

This is a production plan for illustrating Wild Reckoning with Google's Nano Banana image model. It sets one visual style for every picture, lists every slot the game can show, and gives each one an exact file name, size, format, prompt and the line that wires it into the game. Work through it tier by tier; the game runs and looks right with any subset of the pictures, because the UI only shows a picture when its entry exists.

At a glance:

| Slot | Shown in | Folder under `public/images/` | Size | Background | Budget | Registered in |
|---|---|---|---|---|---|---|
| Species portrait | Start-screen species card, stats panel | `species/` | 512 x 512 (1:1) | Paper vignette (opaque) | 60 KB | `SPECIES_PORTRAITS` in `src/data/artManifest.ts` |
| Parasite icon | Parasitic Infections card | `parasites/` | 256 x 256 (1:1) | Transparent | 30 KB | `PARASITE_ICONS` |
| Injury icon | Health Complications card | `injuries/` | 256 x 256 (1:1) | Transparent | 30 KB | `INJURY_ICONS` |
| Body-condition silhouette | Next to "Body condition" in the stats panel | `body-condition/{speciesId}/` | 360 x 240 (3:2) | Transparent | 20 KB | `BODY_CONDITION_ART` |
| Event illustration | Beside the event text on the event card | `events/{category}/{speciesId}/` | 800 x 600 (4:3) | Full-bleed scene (opaque) | 150 KB | `src/data/illustrations.ts`, or an `image:` line on the event |
| Biome header (optional) | No slot yet (see 4.6) | `biomes/` | 1280 x 560 (21:9) | Full-bleed scene (opaque) | 120 KB | Needs a new manifest entry |

All paths in the manifest and in `illustrations.ts` are relative to `public/images/` and are turned into URLs under the site base `/wild-reckoning/` by `artUrl()`. Every file is WebP.

Contents

1. Quick start
2. Art direction
3. Files, sizes and export commands
4. Slots: portraits, parasite icons, injury icons, body condition, event illustrations, biome headers
5. Priority tiers
6. How to add a file
7. Accessibility and performance
8. Data notes

---

## 1. Quick start

1. Read section 2 once, then make the four anchor pictures in 2.8 (deer portrait, roundworm icon, deer silhouette, deer browsing scene). Every later picture is generated with one of these attached as its style reference.
2. Pick the next file from the Tier 1 list in section 5.
3. Paste the style block (2.6), the format block for that slot (2.7), and the subject from the slot's table. Attach the matching anchor.
4. Generate a few candidates, pick one, fix it with edit prompts rather than regenerating.
5. Save the full-size PNG master outside `public/`, then run the export command for its slot type (3.3).
6. Add its line to `src/data/artManifest.ts` or `src/data/illustrations.ts` (or the event's `image:` line).
7. Run the two checks in 6.2, then `npm run dev` and look at it where it appears (6.3).

Before registering any event illustration in a shared pool, read 4.5.2: the event picture picker needs a small species filter first.

---

## 2. Art direction

### 2.1 Where the look comes from

The concept mockup, `Wildlife adventure game.jpg` at the repository root, sets the tone: a typewriter face on near-white paper, thin black rules, a single picture beside each event, and black line-drawn icons in framed squares. The parasite icons pair the organism with a small framed inset of the organ it attacks: a roundworm with a stomach inset framed in red, a meningeal worm with a brain inset framed in violet. The tick has no inset, and the injury icon is a plain line drawing of a fractured leg bone.

The game's writing guide, `NARRATIVE_REWRITE.md`, asks for the animal's own sensory experience: accurate anatomy, no sentiment, no human concepts, humans as strange shapes rather than characters. The pictures follow the same rules.

### 2.2 The look: a naturalist's field notebook

Every picture looks like it came from the same field biologist's notebook.

- Medium: dip-pen ink drawing with loose, transparent watercolour washes. Illustrations and portraits are ink plus wash; icons are ink line only (as in the mockup); silhouettes are a flat grey fill with fine ink landmarks.
- Paper: warm off-white cold-press paper, `#F5F1E8`, with a faint, even grain. Keep the grain subtle: heavy texture looks muddy at small sizes and adds noticeably to the file size.
- Ink: warm sepia-black, `#1F1B16`. Line weight is confident and slightly varied, never scratchy. Relative to the canvas, outlines are about 0.5 to 0.8 percent of the long edge on illustrations and portraits, and about 2.5 percent on icons (bold enough to survive 40 x 40 px).
- Palette: paper, ink, raw umber, sepia and soft grey-green, all slightly muted. Animals are drawn in their true colours, a little muted. Each biome adds one accent colour (2.5), used at full strength in one or two small areas only. Warning colours that are the animal's identity (the strawberry poison frog's red, the monarch's orange) stay at full strength and count as that picture's accent.
- Light: soft daylight from the upper left, unless the scene is set at night or in a storm.
- Composition: the animal at its own eye height, close to the ground for small animals. Calm framing; no dramatic lens effects, no spotlights, no halos.
- Text: none, ever. Field-notebook prompts invite handwritten notes, labels and scale bars; the prompts forbid them and section 2.8 shows how to edit them out.

For the white-tailed deer only, keep saturated reds and oranges out of its scenes: deer are dichromats and see red and orange as a dull yellow-olive (see `docs/phenomenology/white-tailed-deer.md`). A hunter's blaze vest in a deer scene is drawn dull ochre-olive. This is the one place the pictures borrow the animal's senses directly; other species keep natural colour.

### 2.3 Animal-perspective rules

Do:

- Draw the exact species named, with correct proportions, markings, number of limbs, scales, scutes or segments. Check a field guide photo before approving.
- Show real behaviour and real postures: alarm, freezing, flight, grooming, browsing, displays.
- Show the world as the animal meets it: what is near, at its height, and what it attends to.
- Show people only as the animal perceives them: boots, legs, a shape on a stand, a distant figure, tracks, machines, lights. Never a face, never a character.

Do not:

- Give animals human expressions, smiles, eyebrows, tears, or big glossy cartoon eyes. No "cute" heads, no babies drawn bigger-eyed than they are.
- Sentimentalise: no sunsets for mood, no heroic poses, no sad close-ups, no symbolic lighting.
- Draw human concepts the animal cannot perceive: no signs with writing, no logos, no brand marks, no maps or diagrams inside scenes.
- Show gore. Predation is shown as the moment of tension or as field evidence afterwards (tracks, a rib cage in snow, ravens waiting), never as a kill in progress. Blood, if unavoidable, is at most a muted rust stain.

### 2.4 Farm animals: tone

Farm Animal Mode (chicken and pig) is about industrial farming, and its events are about confinement: crowding, wet litter, ammonia, bar biting, frustrated rooting, dust bathing with no dust. The art keeps the same hand and the same honesty as the wild species, with three differences:

- The world is built, not grown. Draw the facility with straight, ruled ink lines (wire, bars, slats, feeder lines, fans) against the organic line of the animals. Light is flat and fluorescent; the palette drains to greys. The one saturated colour is industrial safety yellow (ear tags, feeder pans), the only accent in the farmstead biome.
- The animal is drawn with exactly the same care and dignity as a wolf or an elephant, at its own eye level, with other bodies pressing in at the frame edges. The honesty is in the environment and the posture, not in suffering made graphic.
- No pictures of killing or invasive procedures. Male chick culling and slaughter (`chicken-male-culling`, `chicken-broiler-slaughter`, `pig-market-slaughter`) and artificial insemination (`pig-artificial-insemination`) stay text-only: an image there would read either as gratuitous or as sanitised, and the text already says what happens. Painful procedures are shown only by their result (a trimmed beak, docked tails), never in progress. To keep those events text-only, farm pictures are registered only by tag or by event, never in a category pool (4.5).

No slogans, captions or campaign imagery: the pictures show the conditions and let the player draw conclusions.

### 2.5 Biome accents

| Region ids | Accent | Hex (for checking, not for prompts) |
|---|---|---|
| `northern-minnesota`, `minnesota-winter-yard` | deep spruce green | `#3E5B45` |
| `east-african-savanna` | dry-grass ochre | `#C08A3E` |
| `pacific-northwest-ocean`, `columbia-river`, `spawning-stream` | cold slate teal | `#3D6B73` |
| `western-hudson-bay` | glacial ice blue | `#8DB3C7` |
| `caribbean-sea`, `nesting-beach-caribbean` | shallow-water turquoise | `#33A3A0` |
| `great-lakes-milkweed`, `texas-gulf-coast-stopover`, `oyamel-fir-forest-mexico` | goldenrod yellow | `#D9A62E` |
| `florida-fig-hammock` | ripe-fig rose | `#B4645B` |
| `mediterranean-reef` | Mediterranean cobalt blue | `#2E5F9A` |
| `midwest-prairie-apiary` | honey amber | `#D08C2A` |
| `arctic-breeding-colony`, `atlantic-flyway`, `antarctic-pack-ice-edge` | North Atlantic grey-blue | `#5E7D8E` |
| `costa-rican-rainforest` | rainforest emerald | `#2F7A4D` |
| `farmstead` | industrial safety yellow | `#E2B007` |

Species accents follow their default region: deer and wolf spruce green, elephant ochre, salmon slate teal, polar bear ice blue, turtle turquoise, monarch goldenrod, fig wasp fig rose, octopus cobalt, honeybee honey amber, tern grey-blue, frog emerald, chicken and pig safety yellow.

### 2.6 The style block

Paste this first in every prompt, replacing ACCENT with the accent word from 2.5 (for icons write "the inset frame colour named below"; for silhouettes write "none"). Describe colours in words in prompts; hex codes tend to be ignored or drawn as text.

```text
STYLE. A naturalist's field notebook. Confident dip-pen drawing in warm sepia-black ink with slight, natural variation in line weight. Where colour is used: loose, transparent watercolour washes on warm off-white cold-press paper with a faint, even grain, in a restrained, slightly muted natural palette of paper, ink, raw umber, sepia and soft grey-green. Accent colour: ACCENT, used in one or two small areas only. Scientifically accurate anatomy, proportions and markings for the exact species named. Animals hold themselves as real animals do: neutral, unposed faces, no human expression, no smile, no enlarged or glossy cartoon eyes, no clothing or props. Soft daylight from the upper left unless the scene says otherwise. Calm, observational, unsentimental. No text of any kind: no letters, numbers, handwriting, labels, captions, arrows, scale bars, signatures or logos, and no borders, frames, page edges, ruled lines, tape or notebook binding.
```

### 2.7 Format blocks

Paste the block for the slot after the style block, then the subject from the slot's table.

Portrait:

```text
FORMAT. Square picture. One animal only, the subject below, shown whole in three-quarter view facing left, centred and filling about two thirds of the frame. Its habitat is only suggested by a few loose strokes and washes behind and beneath it that fade into bare paper well before the edges, like a plate in a field guide. Keep the whole animal inside the central circle of the square, because the game may crop the picture to a circle or a small square.
```

Event illustration:

```text
FORMAT. Landscape picture, 4:3: a complete scene with washes reaching all four edges, no white border and no vignette. Seen from the animal's own eye height, close to the ground for small animals. Keep the animal and the key action inside the middle two thirds of the frame, because the game crops the edges. Show the moment as the animal meets it: no gore, no pools of blood, no kill in progress. People, if any, appear only as partial, anonymous shapes (boots, legs, a back, a distant figure), never a face.
```

Icon (parasites and injuries):

```text
FORMAT. Square icon on a plain, pure white background. Black line art only: bold, even outlines about one fortieth of the image width thick, a little simple hatching for form, no watercolour, no grey fills, no shadows, no paper texture. One subject, centred, filling about three quarters of the square, simple enough to read at 40 by 40 pixels, like a figure in a veterinary field guide. INSET
```

Replace INSET with either "No inset." or, using the table's inset column: "In the lower-right corner, add a small square inset about 40 percent of the icon's width, framed by a thin [colour] line and overlapping the main drawing slightly; inside it, a simple black line drawing of [organ]."

Body-condition silhouette:

```text
FORMAT. Landscape picture, 3:2, on a plain, pure white background. The animal below in strict side view facing left, standing, drawn as a flat, even, warm mid-grey silhouette with a thin dark outline. Inside the silhouette draw only the landmarks that show body condition (spine, ribs, hip bones, flank, neck, rump) as fine dark lines. No other shading, no eye shine, no fur texture, no ground, no shadow. The animal is centred and fills about 80 percent of the width.
```

Biome header (optional):

```text
FORMAT. Very wide landscape picture, 21:9: a band of landscape with washes reaching every edge. No animals and no people. Keep the lower third calm and simple.
```

### 2.8 Working with Nano Banana: consistency

Where to generate. Any current Nano Banana model works (Nano Banana, also called Gemini 2.5 Flash Image, or Nano Banana Pro); the Pro version follows long prompts and several reference images more faithfully. Google AI Studio and the Gemini API let you set the aspect ratio directly (in the API, `imageConfig.aspectRatio`). In the Gemini app, state the ratio in the prompt; if it is ignored, a common workaround is to attach a blank image of the right shape and ask for the picture to be drawn on that canvas. Every export size in this plan is at or below the default output (about one megapixel), so you never need the 2K or 4K options. Pictures from the consumer Gemini app may carry a small visible mark in a corner; AI Studio and the API add only Google's invisible SynthID watermark. Check the corners before exporting, and regenerate in AI Studio rather than painting a mark out.

Make the anchors first. Before any production work, make these four pictures and iterate on them until they are right. They become the style references for everything else; save their masters as `art-src/_refs/ref-portrait.png`, `ref-icon.png`, `ref-silhouette.png` and `ref-event.png`.

1. Portrait anchor (`species/white-tailed-deer.webp`):

```text
[style block, with ACCENT = deep spruce green]
[portrait format block]
Subject: An adult white-tailed doe (Odocoileus virginianus) in her grey-brown autumn coat, standing in three-quarter view facing left, head up, large ears turned forward; white throat patch, white eye ring and white band behind the black nose; tail down, showing its brown upper side. Behind her, a few loose strokes of aspen trunks and one spruce; leaf litter under her hooves.
```

2. Icon anchor (`parasites/gi-roundworm.webp`). Crop the roundworm icon out of `Wildlife adventure game.jpg` (the first icon under "Parasitic Infections") and attach it:

```text
Redraw the attached icon as a clean, finished icon, keeping its idea and layout: the worm drawn large, the stomach in a small inset in the lower-right corner framed by a thin red line.
[style block, with ACCENT = the inset frame colour named below]
[icon format block, with the inset sentence: framed by a thin red line, containing a simple black line drawing of a ruminant stomach (abomasum)]
Subject: A slender nematode (Haemonchus contortus) in loose loops; the female's red gut and white ovary twist around each other like a barber's pole, shown as spiral bands.
```

3. Silhouette anchor (`body-condition/white-tailed-deer/bcs-3.webp`):

```text
[style block, with ACCENT = none]
[silhouette format block]
Subject: An adult white-tailed deer without antlers (a doe), standing with head up, in good body condition: smooth back, ribs not visible, hip bones only gentle rounded bumps, flank flat, rump gently rounded.
```

4. Event anchor (`events/foraging/white-tailed-deer/browse.webp`):

```text
[style block, with ACCENT = deep spruce green]
[event format block]
Subject: A white-tailed doe browsing in northern mixed forest: head low, lips closed on the tip of a maple sapling, ears turned in two directions, tail down. Leaf litter, aspen and birch trunks, one dark spruce behind. Keep saturated reds and oranges out of the picture.
```

Then, for every later picture:

- Attach the matching anchor and begin the prompt with: "Use the attached image as the style reference: match its paper, ink line, washes and palette exactly. Do not copy its subject or layout." Attach one to three references at most; more dilutes them.
- Keep one conversation per asset family (deer events, ticks, other icons, silhouettes). When the style starts to drift, start a fresh conversation and re-attach the anchor.
- Keep each family's aspect ratio fixed: 1:1 portraits and icons, 3:2 silhouettes, 4:3 events, 21:9 headers. Never let the model pick.
- Fix by editing, not by regenerating. Small edits keep everything else stable: "Keep everything exactly the same, but remove the writing in the lower-left corner." "Keep everything, but make the paper the same tone as the reference." "Keep the deer, but move it to the centre third." "Keep everything, but simplify the background to a few washes."
- Use edit chains for series. The five deer silhouettes, the four ticks and the two morbilliviruses are made by editing one finished picture, so they share scale, line and layout (4.4 gives the chain).
- For anatomy, you may attach a photo with the instruction "Use the attached photo only for anatomy and markings, not for style."
- If text appears anyway, edit: "Remove all writing, letters and numbers; keep everything else exactly the same."
- Generate two to four candidates for each Tier 1 picture and pick the best; one candidate plus edits is usually enough later.

---

## 3. Files, sizes and export commands

### 3.1 Folders and names

```text
public/images/
  species/{speciesId}.webp
  parasites/{parasiteId}.webp
  injuries/{injuryId}.webp
  body-condition/{speciesId}/bcs-{1..5}.webp
  events/{category}/{speciesId}/{slug}.webp
  biomes/{regionId}.webp            (optional)
```

- Ids are exactly the ids in the code: lowercase kebab-case, as listed in the tables below.
- `{category}` is the event category the picture illustrates (`foraging`, `predator`, `seasonal`, `social`, `environmental`, `health`, `psychological`, `migration`, `reproduction`, `milestone`, `impairment`, `physiology`). `{speciesId}` is the playable species whose events it illustrates; the species folder is what lets the picker tell species apart (4.5.2). `{slug}` is a short kebab-case description; the tables fix every slug.
- `public/` does not exist yet; create `public/images/` and its subfolders as you add files. Vite copies `public/` to the site root, so `public/images/species/pig.webp` is served at `/wild-reckoning/images/species/pig.webp`.
- Keep the full-size PNG masters outside `public/`, in a folder with the same structure, for example `art-src/species/pig.png`. Keep that folder out of git (add `art-src/` to `.gitignore`, or keep it in cloud storage): masters are about 1 to 2 MB each and only the WebP files ship.

### 3.2 Sizes and budgets

| Slot | Generate at | Export | Display | Format | Budget (aim) |
|---|---|---|---|---|---|
| Portrait | 1:1 (1024 x 1024) | 512 x 512 | small card art (slot being added); sharp up to 256 CSS px | lossy WebP q80 | 60 KB (30 to 45) |
| Icon | 1:1 | 256 x 256, transparent | `.cardIcon` is 40 x 40 CSS px; sharp up to 128 | lossy WebP q85, lossless alpha | 30 KB (8 to 15) |
| Silhouette | 3:2 (1248 x 832) | 360 x 240, transparent | small (slot being added); sharp up to 180 x 120 CSS px | lossy WebP q85, lossless alpha | 20 KB (3 to 10) |
| Event | 4:3 (1184 x 864) | 800 x 600 | 120 x 90 CSS px box, `object-fit: cover`; sharp up to 400 x 300 | lossy WebP q75 to q80 | 150 KB (60 to 110) |
| Biome header | 21:9 (1536 x 672) | 1280 x 560 | no slot yet | lossy WebP q75 | 120 KB (60 to 90) |

Nano Banana's "4:3" output is 1184 x 864, slightly wider than 4:3, so the event command below crops it to exactly 800 x 600 (losing about 1 percent at each side). The model cannot make a transparent background: icons and silhouettes are generated on pure white and turned transparent by the commands below.

### 3.3 Export commands

These use ImageMagick 7 (`magick`; with ImageMagick 6 write `convert` instead) on macOS or Linux. Install with `brew install imagemagick webp` or `sudo apt install imagemagick webp`. Each command reads the master PNG and writes the final WebP into `public/images/`. They were tested with ImageMagick 6.9 and libwebp 1.3.

Portrait, 1:1, opaque:

```sh
magick art-src/species/white-tailed-deer.png -resize 512x512 -strip \
  -quality 80 -define webp:method=6 public/images/species/white-tailed-deer.webp
```

Event illustration, 4:3, opaque, cropped to exactly 800 x 600:

```sh
magick art-src/events/foraging/white-tailed-deer/browse.png -resize "800x600^" \
  -gravity center -extent 800x600 -strip -quality 78 -define webp:method=6 \
  public/images/events/foraging/white-tailed-deer/browse.webp
```

Icon, 1:1, transparent. This "un-blends" the white paper: white becomes fully transparent, black lines stay solid with smooth edges, and coloured inset frames keep their colour.

```sh
magick art-src/parasites/gi-roundworm.png -resize 256x256 -white-threshold 94% -alpha set \
  -channel A -fx "1-min(r,min(g,b))" \
  -channel RGB -fx "a<0.004 ? 0 : (u-(1-a))/a" +channel \
  -strip -quality 85 -define webp:alpha-quality=100 -define webp:method=6 \
  public/images/parasites/gi-roundworm.webp
```

Body-condition silhouette, 3:2, transparent, grey fill kept solid:

```sh
magick art-src/body-condition/white-tailed-deer/bcs-3.png -resize "360x240^" -gravity center \
  -background white -extent 360x240 -white-threshold 94% -alpha set \
  -channel A -fx "min(1,(1-intensity)/0.45)" \
  -channel RGB -fx "a<0.004 ? 0 : (u-(1-a))/a" +channel \
  -strip -quality 85 -define webp:alpha-quality=100 -define webp:method=6 \
  public/images/body-condition/white-tailed-deer/bcs-3.webp
```

Biome header, 21:9, opaque:

```sh
magick art-src/biomes/northern-minnesota.png -resize "1280x560^" -gravity center \
  -extent 1280x560 -strip -quality 75 -define webp:method=6 \
  public/images/biomes/northern-minnesota.webp
```

If you prefer `cwebp` for the encoding step, write a PNG with the same ImageMagick options and then run `cwebp -q 80 -m 6 in.png -o out.webp` (add `-alpha_q 100` for icons and silhouettes). If a file is over budget, lower the quality by 5 and re-export; if it is still over, the paper grain is too heavy: ask Nano Banana for a smoother paper with an edit.

---

## 4. Slots

### 4.1 Species portraits

Purpose: identifies the species on the start-screen species card (wild and farm modes) and in the stats panel during play. Fourteen files, one per species id; all are Tier 1. The start screen defaults to female, so portraits show adult females where the sexes differ. The picture sits beside the species name, so it is decorative (`alt=""`).

File: `public/images/species/{speciesId}.webp`, 512 x 512, opaque paper vignette, 60 KB. Prompt: style block (accent from the table) + portrait format block + the subject.

| Key (id) | Accent | Subject (paste after the portrait format block) |
|---|---|---|
| `white-tailed-deer` | deep spruce green | An adult white-tailed doe (Odocoileus virginianus) in her grey-brown autumn coat, standing in three-quarter view facing left, head up, large ears turned forward; white throat patch, white eye ring and white band behind the black nose; tail down, showing its brown upper side. Behind her, a few loose strokes of aspen trunks and one spruce; leaf litter under her hooves. |
| `gray-wolf` | deep spruce green | An adult gray wolf (Canis lupus) with a grizzled grey, tan and cream coat, standing in three-quarter view facing left at a snowy forest edge: long legs, narrow chest, large feet, ears up, mouth closed, tail hanging low and relaxed; a few birch trunks and a spruce behind. |
| `african-elephant` | dry-grass ochre | An adult female African savanna elephant (Loxodonta africana) walking slowly in three-quarter view facing left: very large ears, a back that dips behind the shoulders, deeply wrinkled grey hide dusted with red earth, modest curved tusks, a trunk tip with two finger-like lips. A flat-topped acacia and dry grass behind. |
| `chinook-salmon` | cold slate teal | An ocean-phase adult chinook salmon (Oncorhynchus tshawytscha) swimming in side view facing left: bright silver flanks, blue-green back with irregular black spots that continue onto both lobes of the tail, black gum line. A faint suggestion of open blue-green water and light from above. |
| `polar-bear` | glacial ice blue | An adult polar bear (Ursus maritimus) walking across sea ice in three-quarter view facing left: long neck, small rounded ears, black nose, cream-white fur with a faint yellow tinge and blue-grey shadows, large furred paws. Low pressure ridges and a strip of dark open water behind. |
| `green-sea-turtle` | shallow-water turquoise | An adult green sea turtle (Chelonia mydas) swimming over seagrass in three-quarter view facing left: smooth, heart-shaped olive-brown shell with radiating dark streaks and four large scutes along each side, small rounded head with a single pair of large scales between the eyes, short serrated jaw, long front flippers each with one claw. |
| `monarch-butterfly` | goldenrod yellow | An adult female monarch butterfly (Danaus plexippus) on a common milkweed flower cluster, wings open and seen almost from above: orange wings with thick black veins, black borders with two rows of small white spots, black body with white dots, no black scent spots on the hindwings. |
| `fig-wasp` | ripe-fig rose | A female fig pollinator wasp (Pegoscapus mexicanus), a glossy dark brown insect about 1.5 mm long, drawn greatly enlarged like a specimen plate, standing on the smooth green skin of a small Florida strangler fig (Ficus aurea) beside the fig's tight, scale-lined opening; two pairs of clear wings, short elbowed antennae, pollen-dusted underside. |
| `common-octopus` | Mediterranean cobalt blue | A common octopus (Octopus vulgaris) resting on a Mediterranean rocky reef in three-quarter view facing left: mottled red-brown skin with raised papillae, some arms curled to show two rows of suckers, the others trailing over the rock; raised eyes with horizontal bar-shaped pupils. |
| `honeybee-worker` | honey amber | A worker honeybee (Apis mellifera) standing on fresh wax comb in three-quarter view facing left: golden-brown abdomen with dark bands, fuzzy thorax, two pairs of transparent wings folded over the back, elbowed antennae, a small load of pollen on the hind leg; hexagonal cells around her, some capped. |
| `arctic-tern` | North Atlantic grey-blue | An adult arctic tern (Sterna paradisaea) in breeding plumage standing on a lichen-covered rock facing left: black cap, blood-red bill, very short red legs, pale grey body, white cheek, long forked tail streamers reaching about to the wingtips. |
| `poison-dart-frog` | rainforest emerald | An adult strawberry poison frog (Oophaga pumilio) of the Costa Rican "blue jeans" form sitting on a bromeliad leaf facing left: bright red body with small black flecks, blue to blue-black legs, about 2 cm long, drawn enlarged; one drop of water on the leaf. |
| `chicken` | industrial safety yellow | A five-week-old white broiler chicken (Gallus gallus domesticus) standing in three-quarter view facing left on wood-shaving litter, drawn with the same care as a wild animal: heavy white body, deep breast, small pink comb, sturdy yellow legs. The edges of other white birds press into the frame; behind, a feeder line with yellow pans and the flat glow of fluorescent tubes, sketched lightly. |
| `pig` | industrial safety yellow | A four-month-old grower pig (Sus scrofa domesticus), pale pink-white with sparse bristles, standing in three-quarter view facing left on slatted concrete, a yellow plastic tag in one ear, short docked tail, ears forward; steel pen bars behind and other pigs' flanks at the frame edges. |

Lines for `src/data/artManifest.ts` (add only the lines whose file exists):

```ts
export const SPECIES_PORTRAITS: Partial<Record<string, string>> = {
  'white-tailed-deer': 'species/white-tailed-deer.webp',
  'gray-wolf': 'species/gray-wolf.webp',
  'african-elephant': 'species/african-elephant.webp',
  'chinook-salmon': 'species/chinook-salmon.webp',
  'polar-bear': 'species/polar-bear.webp',
  'green-sea-turtle': 'species/green-sea-turtle.webp',
  'monarch-butterfly': 'species/monarch-butterfly.webp',
  'fig-wasp': 'species/fig-wasp.webp',
  'common-octopus': 'species/common-octopus.webp',
  'honeybee-worker': 'species/honeybee-worker.webp',
  'arctic-tern': 'species/arctic-tern.webp',
  'poison-dart-frog': 'species/poison-dart-frog.webp',
  'chicken': 'species/chicken.webp',
  'pig': 'species/pig.webp',
};
```

### 4.2 Parasite icons

Purpose: identifies the parasite on its card in "Parasitic Infections", next to its name and severity (decorative, `alt=""`). Forty-nine keys across all species; the five shared deer parasites (`gi-roundworm`, `meningeal-worm`, `lone-star-tick`, `liver-fluke`, `nasal-bot-fly`) are also part of the gray wolf's bundle and are listed once, under the deer.

File: `public/images/parasites/{parasiteId}.webp`, 256 x 256, transparent, 30 KB. Prompt: style block (accent: "the inset frame colour named below") + icon format block (with the inset sentence from the table, or "No inset.") + subject. Attach the icon anchor.

How to draw them:

- Draw the organism as a field-guide figure. Worms, flukes, ticks, mites, lice and flies are drawn whole. Microbes (viruses, bacteria, protozoa, fungi, prions) are drawn as they look under a microscope; where the visible sign of a disease is clearer than the microbe (tumours, crumpled wings, crusted scales), draw the sign.
- Internal parasites get the mockup's organ inset in the lower-right corner. The frame colour names the organ system, so the same colour always means the same system. External parasites and visible signs get no inset.

| Frame | Organ system | Hex |
|---|---|---|
| red | digestive tract and liver | `#C0392B` |
| violet | brain and nervous system | `#8E44AD` |
| blue | lungs, gills, nasal passages | `#2E86C1` |
| rose | blood and heart | `#B03A6E` |
| orange | kidney | `#D35400` |
| ochre | muscle | `#B7950B` |
| slate grey | the whole body (parasitoids, systemic infections) | `#5D6D7E` |

Red and violet match the mockup's frames and the game's `--color-danger` and `--color-accent`. The colour is a secondary cue: the organ drawing itself names the system, so nothing depends on colour alone.

Status column: Shown = the species can catch it and the Parasitic Infections panel shows its card today. Hidden = the species can catch it, but the panel only shows the five shared deer parasites, so no card (and no icon) appears until the panel reads the species bundle (Data note 5). Unused = defined, but nothing in the game adds it yet. Tier 1 is every deer parasite (as planned); otherwise Tier 2 = can be caught, Tier 3 = unused.

Consistency: make the four ticks (`lone-star-tick`, `deer-tick`, `winter-tick`, `elephant-tick`) as an edit chain from the first finished tick, changing only the markings and body shape; do the same for `canine-distemper` and `morbillivirus` (both morbilliviruses; only the inset differs) and for the two mange keys.

| Key (id) | Name | Organism | Species | Status | Tier | Subject (paste after the icon format block) | Inset |
|---|---|---|---|---|---|---|---|
| `gi-roundworm` | GI Roundworm | Haemonchus contortus | white-tailed-deer | Unused | 1 | A slender nematode in loose loops; the female's red gut and white ovary twist around each other like a barber's pole, shown as spiral bands. | a ruminant stomach (abomasum), red frame |
| `meningeal-worm` | Meningeal Worm | Parelaphostrongylus tenuis | white-tailed-deer | Shown | 1 | A very thin, thread-like nematode in long, loose loops. | a brain in side view, violet frame |
| `lone-star-tick` | Lone Star Tick | Amblyomma americanum | white-tailed-deer | Unused | 1 | An adult female tick seen from above: eight legs, mouthparts forward, and a single pale spot at the back of the small shield behind the head. | none |
| `liver-fluke` | Liver Fluke | Fascioloides magna | white-tailed-deer | Shown | 1 | A large, flat, leaf-shaped fluke, broadly oval, with its branching gut drawn as fine lines. | a liver, red frame |
| `nasal-bot-fly` | Nasal Bot Fly | Cephenemyia stimulator | white-tailed-deer | Unused | 1 | A plump, segmented bot-fly larva with rings of tiny spines and two mouth hooks at the narrow front end. | the nasal passages of a deer head in section, blue frame |
| `chronic-wasting-disease` | Chronic Wasting Disease | CWD prion (PrPSc) | white-tailed-deer | Unused | 1 | A deer brain in side view whose tissue is full of small round holes, like a sponge. | none |
| `deer-tick` | Deer Tick | Ixodes scapularis | white-tailed-deer | Hidden | 1 | An adult female blacklegged tick seen from above: small dark shield behind the head, dark legs, the body behind the shield lightly stippled. | none |
| `winter-tick` | Winter Tick | Dermacentor albipictus | white-tailed-deer | Hidden | 1 | An engorged adult female winter tick: a large swollen oval body with a tiny head, short legs and a small pale, marbled shield. | none |
| `epizootic-hemorrhagic-disease` | Epizootic Hemorrhagic Disease | Orbivirus (EHDV) | white-tailed-deer | Unused | 1 | A tiny biting midge (Culicoides) in side view, its spotted wings folded flat over the back. | a small blood vessel, rose frame |
| `sarcoptic-mange` | Sarcoptic Mange | Sarcoptes scabiei | gray-wolf | Unused | 3 | A mange mite under the microscope: a round body with fine spines and pegs on the back and four pairs of short, stubby legs. | none |
| `canine-distemper` | Canine Distemper | Canine distemper virus (CDV) | gray-wolf | Unused | 3 | A round virus particle under the microscope, its envelope fringed with short surface spikes. | a brain in side view, violet frame |
| `rabies` | Rabies | Lyssavirus | gray-wolf | Unused | 3 | A small group of bullet-shaped virus particles (one end rounded, the other flat), under the microscope. | a brain in side view, violet frame |
| `parvovirus` | Canine Parvovirus | Canine parvovirus type 2 (CPV-2) | gray-wolf | Unused | 3 | A small, round, many-faceted virus particle with no envelope, under the microscope. | a loop of intestine, red frame |
| `elephant-roundworm` | Elephant Roundworm | Murshidia sp. | african-elephant | Hidden | 2 | A short, stout strongyle worm with a cup-shaped mouth capsule at its front end. | a loop of large intestine, red frame |
| `elephant-tick` | Elephant Tick | Amblyomma tholloni | african-elephant | Hidden | 2 | A large hard tick seen from above, its shield covered in an ornate pale pattern. | none |
| `trypanosomiasis` | Trypanosomiasis | Trypanosoma sp. | african-elephant | Unused | 3 | A single trypanosome under the microscope: a long, wavy cell with a rippling membrane along one side and a long whip-like flagellum. | red blood cells, rose frame |
| `sea-lice` | Sea Lice | Lepeophtheirus salmonis | chinook-salmon | Hidden | 2 | An adult female salmon louse seen from above: a broad, shield-shaped front body, a small rear body and two long egg strings trailing behind. | none |
| `ich-white-spot` | Ich / White Spot Disease | Ichthyophthirius multifiliis | chinook-salmon | Unused | 3 | A large, round, ciliated single cell with a horseshoe-shaped nucleus, under the microscope. | fish gills, blue frame |
| `bacterial-kidney-disease` | Bacterial Kidney Disease | Renibacterium salmoninarum | chinook-salmon | Unused | 3 | Small, short rod-shaped bacteria lying in pairs, under the microscope. | a kidney, orange frame |
| `trichinella` | Trichinella | Trichinella nativa | polar-bear | Hidden | 2 | A larva coiled tightly inside a lemon-shaped capsule. | a bundle of striped muscle fibres, ochre frame |
| `mange-mites` | Mange Mites | Sarcoptes scabiei | polar-bear | Unused | 3 | A mange mite under the microscope: a round body with fine spines and pegs on the back and four pairs of short, stubby legs. | none |
| `morbillivirus` | Phocine Distemper | Phocine distemper virus (PDV) | polar-bear | Unused | 3 | A round virus particle under the microscope, its envelope fringed with short surface spikes. | a pair of lungs, blue frame |
| `fibropapillomatosis` | Fibropapillomatosis | Chelonid herpesvirus 5 | green-sea-turtle | Hidden | 2 | A sea turtle's front flipper with several lumpy, cauliflower-like tumours on its skin. | none |
| `spirorchid-fluke` | Spirorchid Blood Fluke | Neospirorchis spp. | green-sea-turtle | Hidden | 2 | A long, slender blood fluke. | a heart with its main blood vessels, rose frame |
| `gut-fluke` | Intestinal Fluke | Cricocephalus spp. | green-sea-turtle | Hidden | 2 | A small, flat, oval fluke with a rim-like collar around its front end and two suckers. | a loop of intestine, red frame |
| `turtle-leech` | Marine Turtle Leech | Ozobranchus branchiatus | green-sea-turtle | Hidden | 2 | A small, segmented marine leech with a row of finger-like gill lobes along each side. | none |
| `barnacle-overload` | Barnacle Overload | Chelonibia testudinaria | green-sea-turtle | Unused | 3 | A cluster of turtle barnacles, low volcano-shaped shells with ridged plates, growing on a piece of sea turtle shell. | none |
| `oe-protozoan` | OE Protozoan | Ophryocystis elektroscirrha | monarch-butterfly | Unused | 3 | Under the microscope: a butterfly's overlapping abdominal scales with many small, dark, lemon-shaped spores lying between them. | none |
| `tachinid-parasitoid` | Tachinid Parasitoid | Lespesia archippivora | monarch-butterfly | Hidden | 2 | A bristly tachinid fly in side view, stout like a house fly, with strong bristles on its body. | a monarch caterpillar, slate grey frame |
| `fig-nematode` | Fig Nematode | Parasitodiplogaster laevigata | fig-wasp | Hidden | 2 | Three tiny, slender nematodes curled together. | a fig wasp larva, slate grey frame |
| `parasitoid-wasp` | Non-Pollinating Fig Wasp | Idarnes sp. | fig-wasp | Hidden | 2 | A female non-pollinating fig wasp with a thin ovipositor longer than her whole body. | none |
| `fungal-infection` | Fig Cavity Fungus | Fusarium solani | fig-wasp | Unused | 3 | Under the microscope: branching fungal threads with curved, canoe-shaped spores divided into several cells. | a fig wasp larva, slate grey frame |
| `dicyemid-parasite` | Dicyemid Parasite | Dicyema typus | common-octopus | Unused | 3 | Under the microscope: a tiny worm-like animal made of a few large cells, with a rounded cap at the front and fine cilia all over. | a kidney sac, orange frame |
| `aggregata-coccidian` | Coccidian Parasite | Aggregata octopiana | common-octopus | Unused | 3 | Under the microscope: round cysts packed with many small spore cases. | a loop of intestine, red frame |
| `vibrio-infection` | Vibrio Infection | Vibrio alginolyticus | common-octopus | Hidden | 2 | Under the microscope: curved, comma-shaped bacteria, each with one long whip-like tail. | an octopus arm tip with a pale sore, slate grey frame |
| `varroa-mite` | Varroa Mite | Varroa destructor | honeybee-worker | Hidden | 2 | A varroa mite seen from above: an oval shield wider than it is long, with short legs crowded at the front edge. | none |
| `nosema-ceranae` | Nosema | Nosema ceranae | honeybee-worker | Hidden | 2 | Under the microscope: a scatter of small oval spores. | a bee midgut, red frame |
| `deformed-wing-virus` | Deformed Wing Virus | Deformed wing virus (DWV) | honeybee-worker | Unused | 3 | A worker honeybee in side view with small, crumpled, shrivelled wings. | none |
| `avian-malaria` | Avian Malaria | Plasmodium relictum | arctic-tern | Hidden | 2 | A mosquito (Culex) in side view. | oval, nucleated bird red blood cells, some with dark parasites inside, rose frame |
| `feather-lice` | Feather Lice | Quadraceps punctatus | arctic-tern | Hidden | 2 | A flat, elongated chewing louse gripping the barbs of a feather. | none |
| `cestode-tapeworm` | Intestinal Tapeworm | Tetrabothrius erostris | arctic-tern | Unused | 3 | A ribbon-like tapeworm with a tiny head and a long chain of segments. | a loop of intestine, red frame |
| `avian-cholera` | Avian Cholera | Pasteurella multocida | arctic-tern | Unused | 3 | Under the microscope: short, oval rod-shaped bacteria, darker at both ends. | red blood cells, rose frame |
| `chytrid-fungus` | Chytrid Fungus | Batrachochytrium dendrobatidis | poison-dart-frog | Hidden | 2 | Under the microscope: frog skin cells with round spore cases inside them, each spore case with a short discharge tube. | none |
| `frog-nematode` | Lung Nematode | Rhabdias pseudosphaerocephala | poison-dart-frog | Hidden | 2 | A slender nematode in loose loops. | a pair of frog lungs, blue frame |
| `myxosporidian` | Myxosporidian Protozoan | Myxobolus sp. | poison-dart-frog | Unused | 3 | Under the microscope: oval spores, each with two small pear-shaped capsules at one end (keep the capsules small and close together so they do not look like eyes). | a bundle of striped muscle fibres, ochre frame |
| `chicken-mite` | Red Mite | Dermanyssus gallinae | chicken | Hidden | 2 | A red mite seen from above: a rounded, swollen body and long legs. | none |
| `scaly-leg-mite` | Scaly Leg Mite | Knemidocoptes mutans | chicken | Hidden | 2 | A chicken's lower leg and foot with its scales lifted and crusted. | none |
| `pig-louse` | Hog Louse | Haematopinus suis | pig | Hidden | 2 | A large sucking louse seen from above: a flat body, narrow head and claw-tipped legs. | none |
| `swine-roundworm` | Large Roundworm | Ascaris suum | pig | Hidden | 2 | A large, thick roundworm in loose coils. | a loop of intestine, red frame |

Lines for `src/data/artManifest.ts` (add only the lines whose file exists). `mange-mites` (polar bear) and `sarcoptic-mange` (gray wolf) are the same mite, *Sarcoptes scabiei*, so one drawing can serve both keys:

```ts
export const PARASITE_ICONS: Partial<Record<string, string>> = {
  // white-tailed-deer
  'gi-roundworm': 'parasites/gi-roundworm.webp',
  'meningeal-worm': 'parasites/meningeal-worm.webp',
  'lone-star-tick': 'parasites/lone-star-tick.webp',
  'liver-fluke': 'parasites/liver-fluke.webp',
  'nasal-bot-fly': 'parasites/nasal-bot-fly.webp',
  'chronic-wasting-disease': 'parasites/chronic-wasting-disease.webp',
  'deer-tick': 'parasites/deer-tick.webp',
  'winter-tick': 'parasites/winter-tick.webp',
  'epizootic-hemorrhagic-disease': 'parasites/epizootic-hemorrhagic-disease.webp',
  // gray-wolf
  'sarcoptic-mange': 'parasites/sarcoptic-mange.webp',
  'canine-distemper': 'parasites/canine-distemper.webp',
  'rabies': 'parasites/rabies.webp',
  'parvovirus': 'parasites/parvovirus.webp',
  // african-elephant
  'elephant-roundworm': 'parasites/elephant-roundworm.webp',
  'elephant-tick': 'parasites/elephant-tick.webp',
  'trypanosomiasis': 'parasites/trypanosomiasis.webp',
  // chinook-salmon
  'sea-lice': 'parasites/sea-lice.webp',
  'ich-white-spot': 'parasites/ich-white-spot.webp',
  'bacterial-kidney-disease': 'parasites/bacterial-kidney-disease.webp',
  // polar-bear
  'trichinella': 'parasites/trichinella.webp',
  'mange-mites': 'parasites/sarcoptic-mange.webp',  // or draw its own: parasites/mange-mites.webp
  'morbillivirus': 'parasites/morbillivirus.webp',
  // green-sea-turtle
  'fibropapillomatosis': 'parasites/fibropapillomatosis.webp',
  'spirorchid-fluke': 'parasites/spirorchid-fluke.webp',
  'gut-fluke': 'parasites/gut-fluke.webp',
  'turtle-leech': 'parasites/turtle-leech.webp',
  'barnacle-overload': 'parasites/barnacle-overload.webp',
  // monarch-butterfly
  'oe-protozoan': 'parasites/oe-protozoan.webp',
  'tachinid-parasitoid': 'parasites/tachinid-parasitoid.webp',
  // fig-wasp
  'fig-nematode': 'parasites/fig-nematode.webp',
  'parasitoid-wasp': 'parasites/parasitoid-wasp.webp',
  'fungal-infection': 'parasites/fungal-infection.webp',
  // common-octopus
  'dicyemid-parasite': 'parasites/dicyemid-parasite.webp',
  'aggregata-coccidian': 'parasites/aggregata-coccidian.webp',
  'vibrio-infection': 'parasites/vibrio-infection.webp',
  // honeybee-worker
  'varroa-mite': 'parasites/varroa-mite.webp',
  'nosema-ceranae': 'parasites/nosema-ceranae.webp',
  'deformed-wing-virus': 'parasites/deformed-wing-virus.webp',
  // arctic-tern
  'avian-malaria': 'parasites/avian-malaria.webp',
  'feather-lice': 'parasites/feather-lice.webp',
  'cestode-tapeworm': 'parasites/cestode-tapeworm.webp',
  'avian-cholera': 'parasites/avian-cholera.webp',
  // poison-dart-frog
  'chytrid-fungus': 'parasites/chytrid-fungus.webp',
  'frog-nematode': 'parasites/frog-nematode.webp',
  'myxosporidian': 'parasites/myxosporidian.webp',
  // chicken
  'chicken-mite': 'parasites/chicken-mite.webp',
  'scaly-leg-mite': 'parasites/scaly-leg-mite.webp',
  // pig
  'pig-louse': 'parasites/pig-louse.webp',
  'swine-roundworm': 'parasites/swine-roundworm.webp',
};
```

### 4.3 Injury icons

Purpose: identifies the injury on its card in "Health Complications" (decorative, `alt=""`). Fifty-nine keys. `leg-fracture` is defined twice (the shared registry, used by the deer and the wolf, and the elephant's own) and `beak-damage` twice (octopus and tern); each key gets one icon.

File: `public/images/injuries/{injuryId}.webp`, 256 x 256, transparent, 30 KB. Prompt: style block (accent: none) + icon format block with "No inset." + subject. Attach the icon anchor. Injury icons have no inset, like the mockup's fractured leg bone.

How to draw them: draw the mark on the body part (a patch of hair, hide, scales, feathers, a fin, a wing, a bone) and, where it makes the icon readable, the thing that caused it, small and to one side (a strand of barbed wire, a tine tip, a thorn). Line only: no red, no blood. Every injury card already names the body part in text.

Status column: Shown = the species can receive it and the Health Complications panel shows it. Unused = nothing in the game adds it yet. In simulation mode the deer can only receive `antler-wound` and `leg-fracture` (Data note 6), so those two come first; `antler-wound` stands in for bites, frostbite and burns there, so it is drawn as a generic puncture-and-tear without an antler.

| Key (id) | Name | Species | Status | Tier | Subject (paste after the icon format block) |
|---|---|---|---|---|---|
| `antler-wound` | Antler Wound | white-tailed-deer | Shown | 1 | A patch of short deer hair with two deep punctures and a short torn edge. |
| `leg-fracture` | Leg Fracture | white-tailed-deer (also african-elephant) | Shown | 1 | A long leg bone drawn whole, with a jagged crack across the middle of the shaft. |
| `barbed-wire-wound` | Barbed Wire Wound | white-tailed-deer | Unused | 1 | A strand of barbed wire above two shallow parallel scratches in a patch of hair. |
| `arrow-wound` | Arrow Wound | white-tailed-deer | Unused | 1 | A long, straight, shallow cut across a patch of hair, with the outline of a broadhead arrow point beside it. |
| `antler-break` | Broken Antler Tine | white-tailed-deer | Unused | 1 | A deer antler with its brow tine snapped off, leaving a jagged stump; the broken piece lies apart. |
| `rut-puncture-wound` | Antler Puncture Wound | white-tailed-deer | Unused | 1 | The tip of an antler tine beside a single deep, narrow puncture in a patch of hair. |
| `rut-eye-injury` | Eye Injury | white-tailed-deer | Unused | 1 | A deer's eye in close-up with a scratch across the surface and the lids half closed. |
| `rut-laceration` | Rut Laceration | white-tailed-deer | Unused | 1 | Three long, shallow, parallel scrapes across a patch of hair. |
| `doe-foreleg-strike` | Foreleg Strike Bruise | white-tailed-deer | Unused | 1 | A cloven hoof striking down, with short impact lines over a rounded swelling in a patch of hair. |
| `coyote-bite` | Coyote Bite | white-tailed-deer | Unused | 1 | An arc of four canine-tooth punctures in a patch of hair. |
| `elk-kick` | Elk Kick | gray-wolf | Shown | 2 | A rib cage outline with an elk hoof print over it and short impact lines. |
| `trap-wound` | Trap Wound | gray-wolf | Shown | 2 | A steel leg-hold trap with closed jaws and a paw-shaped gap where a foot pulled free. |
| `dominance-bite` | Dominance Bite | gray-wolf | Shown | 2 | A wolf muzzle in profile with a split along the lip line. |
| `rival-bite` | Rival Bite | gray-wolf | Shown | 2 | Two small puncture marks in a patch of fur. |
| `tusk-wound` | Tusk Wound | african-elephant | Shown | 2 | The tip of a tusk beside a shallow gash in wrinkled elephant hide. |
| `thorn-wound` | Thorn Wound | african-elephant | Shown | 2 | The round, cracked sole pad of an elephant foot with a long acacia thorn driven into it. |
| `scrape-wound` | Scrape Wound | african-elephant | Shown | 2 | A patch of wrinkled elephant hide with a rough, scraped area. |
| `snare-laceration` | Snare Laceration | african-elephant | Shown | 2 | A wire snare loop pulled tight around an elephant's ankle. |
| `gunshot-wound` | Gunshot Wound | african-elephant | Unused | 3 | A shallow furrow torn through wrinkled elephant hide. |
| `tusk-gore-wound` | Tusk Gore Wound | african-elephant | Shown | 2 | A long, shallow furrow gouged through wrinkled hide, with the tip of a tusk at its end. |
| `tusk-break` | Broken Tusk | african-elephant | Shown | 2 | An elephant tusk with its tip snapped off at an angle; the broken wedge lies beside it. |
| `torn-ear` | Torn Ear | african-elephant | Shown | 2 | An elephant ear outline with a ragged notch torn from its edge. |
| `scale-damage` | Scale Damage | chinook-salmon | Shown | 2 | A patch of overlapping fish scales with a bare area where scales are missing. |
| `bear-claw-wound` | Bear Claw Wound | chinook-salmon | Unused | 3 | Four curved, parallel claw rakes across a patch of fish scales. |
| `spawning-jaw-wound` | Spawning Jaw Wound | chinook-salmon | Shown | 2 | A male salmon's hooked lower jaw (kype) in profile with a crack at the tip. |
| `spawning-fin-tear` | Spawning Fin Tear | chinook-salmon | Shown | 2 | A dorsal fin with its membrane torn into ragged strips between the rays. |
| `spawning-flank-laceration` | Spawning Flank Laceration | chinook-salmon | Shown | 2 | A fish flank with a row of shallow tooth rakes and missing scales. |
| `seal-bite` | Seal Bite | polar-bear | Shown | 2 | Two small, deep punctures on a broad, furred paw. |
| `thin-ice-fall` | Thin Ice Fall | polar-bear | Unused | 3 | A jagged hole in thin ice with cracks radiating from it and one bear paw at its edge. |
| `rival-bear-wound` | Rival Bear Wound | polar-bear | Unused | 3 | Three parallel claw scratches through thick fur. |
| `bear-claw-rake` | Bear Claw Rake | polar-bear | Shown | 2 | A polar bear forepaw with claws extended beside four parallel scratches in fur. |
| `bear-bite-wound` | Bear Bite Wound | polar-bear | Shown | 2 | A pair of canine-tooth punctures ringed by short bruise lines in thick fur. |
| `boat-strike` | Boat Strike | green-sea-turtle | Shown | 2 | A sea turtle shell seen from above with a straight propeller gash cutting across several scutes. |
| `shark-bite` | Shark Bite | green-sea-turtle | Shown | 2 | A sea turtle flipper with a crescent-shaped bite missing from its trailing edge. |
| `flipper-wound` | Flipper Wound | green-sea-turtle | Shown | 2 | A sea turtle flipper with a small bite mark on its leading edge. |
| `fishing-line-entanglement` | Fishing Line Entanglement | green-sea-turtle | Shown | 2 | A sea turtle flipper wrapped tightly in several loops of thin fishing line. |
| `wing-tear` | Wing Tear | monarch-butterfly | Unused | 3 | A monarch forewing outline with its veins drawn and a small tear in the edge. |
| `bird-attack-damage` | Bird Attack Damage | monarch-butterfly | Shown | 2 | A monarch hindwing with a V-shaped, beak-sized notch missing from its edge. |
| `wing-loss` | Wing Loss | fig-wasp | Shown | 2 | A small, clear insect wing, crumpled and partly torn. |
| `antenna-damage` | Antenna Damage | fig-wasp | Shown | 2 | A fig wasp's head with one antenna snapped short. |
| `mandible-damage` | Mandible Damage | fig-wasp | Unused | 3 | A pair of insect mandibles, one with a chipped tooth. |
| `arm-loss` | Arm Loss | common-octopus | Shown | 2 | An octopus arm with its tip missing and a small, rounded regrowth bud at the end. |
| `arm-damage` | Arm Damage | common-octopus | Shown | 2 | An octopus arm with a ragged, torn tip and missing suckers. |
| `beak-damage` | Beak Damage | common-octopus (also arctic-tern) | Unused | 3 | A plain two-part beak (upper and lower jaw) in profile with a small chip missing from the upper tip, drawn simply enough that it could be a bird's bill or an octopus beak. |
| `mantle-puncture` | Mantle Puncture | common-octopus | Unused | 3 | An octopus mantle (the rounded body sac) with a small puncture. |
| `wing-damage` | Wing Damage | honeybee-worker | Unused | 3 | A honeybee forewing outline with its veins drawn and a small tear in the membrane. |
| `leg-loss` | Leg Damage | honeybee-worker | Unused | 3 | A honeybee leg with damaged claws at the foot. |
| `sting-apparatus-injury` | Sting Apparatus Damage | honeybee-worker | Shown | 2 | A honeybee sting with its barbed lancets and an emptied venom sac. |
| `wing-strain` | Wing Strain | arctic-tern | Unused | 3 | An outstretched tern wing with a small zigzag strain mark at the shoulder. |
| `talon-strike` | Talon Strike | arctic-tern | Unused | 3 | A bird of prey's talons above a patch of feathers with a small break in the skin. |
| `wing-strike` | Wing Strike Bruise | arctic-tern | Shown | 2 | A tern wing with short impact lines across the bend of the wing. |
| `leg-damage` | Leg Damage | poison-dart-frog | Unused | 3 | A frog hind leg in profile with a swelling at the knee. |
| `vocal-sac-strain` | Vocal Sac Strain | poison-dart-frog | Shown | 2 | A frog's throat with an over-inflated vocal sac and short strain lines. |
| `skin-abrasion` | Skin Abrasion | poison-dart-frog | Unused | 3 | A patch of smooth, finely granular frog skin with a scraped area. |
| `eye-injury` | Eye Injury | poison-dart-frog | Unused | 3 | A frog's bulging eye with a scratch across its surface. |
| `pecking-wound` | Pecking Wound | chicken | Unused | 3 | A bare patch on a chicken's back with a single peck mark. |
| `fox-bite` | Fox Bite | chicken | Unused | 3 | Two canine-tooth punctures in a patch of feathers. |
| `tusk-scrape` | Tusk Scrape | pig | Unused | 3 | A short pig tusk beside a long, shallow scrape on pig skin. |
| `snout-abrasion` | Snout Abrasion | pig | Unused | 3 | A pig's snout seen front-on with a raw, scraped area. |

Lines for `src/data/artManifest.ts` (add only the lines whose file exists):

```ts
export const INJURY_ICONS: Partial<Record<string, string>> = {
  // white-tailed-deer
  'antler-wound': 'injuries/antler-wound.webp',
  'leg-fracture': 'injuries/leg-fracture.webp',
  'barbed-wire-wound': 'injuries/barbed-wire-wound.webp',
  'arrow-wound': 'injuries/arrow-wound.webp',
  'antler-break': 'injuries/antler-break.webp',
  'rut-puncture-wound': 'injuries/rut-puncture-wound.webp',
  'rut-eye-injury': 'injuries/rut-eye-injury.webp',
  'rut-laceration': 'injuries/rut-laceration.webp',
  'doe-foreleg-strike': 'injuries/doe-foreleg-strike.webp',
  'coyote-bite': 'injuries/coyote-bite.webp',
  // gray-wolf
  'elk-kick': 'injuries/elk-kick.webp',
  'trap-wound': 'injuries/trap-wound.webp',
  'dominance-bite': 'injuries/dominance-bite.webp',
  'rival-bite': 'injuries/rival-bite.webp',
  // african-elephant
  'tusk-wound': 'injuries/tusk-wound.webp',
  'thorn-wound': 'injuries/thorn-wound.webp',
  'scrape-wound': 'injuries/scrape-wound.webp',
  'snare-laceration': 'injuries/snare-laceration.webp',
  'gunshot-wound': 'injuries/gunshot-wound.webp',
  'tusk-gore-wound': 'injuries/tusk-gore-wound.webp',
  'tusk-break': 'injuries/tusk-break.webp',
  'torn-ear': 'injuries/torn-ear.webp',
  // chinook-salmon
  'scale-damage': 'injuries/scale-damage.webp',
  'bear-claw-wound': 'injuries/bear-claw-wound.webp',
  'spawning-jaw-wound': 'injuries/spawning-jaw-wound.webp',
  'spawning-fin-tear': 'injuries/spawning-fin-tear.webp',
  'spawning-flank-laceration': 'injuries/spawning-flank-laceration.webp',
  // polar-bear
  'seal-bite': 'injuries/seal-bite.webp',
  'thin-ice-fall': 'injuries/thin-ice-fall.webp',
  'rival-bear-wound': 'injuries/rival-bear-wound.webp',
  'bear-claw-rake': 'injuries/bear-claw-rake.webp',
  'bear-bite-wound': 'injuries/bear-bite-wound.webp',
  // green-sea-turtle
  'boat-strike': 'injuries/boat-strike.webp',
  'shark-bite': 'injuries/shark-bite.webp',
  'flipper-wound': 'injuries/flipper-wound.webp',
  'fishing-line-entanglement': 'injuries/fishing-line-entanglement.webp',
  // monarch-butterfly
  'wing-tear': 'injuries/wing-tear.webp',
  'bird-attack-damage': 'injuries/bird-attack-damage.webp',
  // fig-wasp
  'wing-loss': 'injuries/wing-loss.webp',
  'antenna-damage': 'injuries/antenna-damage.webp',
  'mandible-damage': 'injuries/mandible-damage.webp',
  // common-octopus
  'arm-loss': 'injuries/arm-loss.webp',
  'arm-damage': 'injuries/arm-damage.webp',
  'beak-damage': 'injuries/beak-damage.webp',
  'mantle-puncture': 'injuries/mantle-puncture.webp',
  // honeybee-worker
  'wing-damage': 'injuries/wing-damage.webp',
  'leg-loss': 'injuries/leg-loss.webp',
  'sting-apparatus-injury': 'injuries/sting-apparatus-injury.webp',
  // arctic-tern
  'wing-strain': 'injuries/wing-strain.webp',
  'talon-strike': 'injuries/talon-strike.webp',
  'wing-strike': 'injuries/wing-strike.webp',
  // poison-dart-frog
  'leg-damage': 'injuries/leg-damage.webp',
  'vocal-sac-strain': 'injuries/vocal-sac-strain.webp',
  'skin-abrasion': 'injuries/skin-abrasion.webp',
  'eye-injury': 'injuries/eye-injury.webp',
  // chicken
  'pecking-wound': 'injuries/pecking-wound.webp',
  'fox-bite': 'injuries/fox-bite.webp',
  // pig
  'tusk-scrape': 'injuries/tusk-scrape.webp',
  'snout-abrasion': 'injuries/snout-abrasion.webp',
};
```

### 4.4 Body-condition silhouettes

Purpose: shows the animal's fat reserves at a glance next to the stats panel's "Body condition: Emaciated / Thin / Good / Well fed / Fat" text (scores 1 to 5). Decorative, `alt=""`, because the word is always shown.

Only species with a metabolism configuration report a body condition score, and today that is only the white-tailed deer (Data note 7). So the deer's five silhouettes are Tier 1 and the other species' are Tier 3, useful only once they get a metabolism config.

File: `public/images/body-condition/{speciesId}/bcs-{score}.webp`, 360 x 240, transparent, 20 KB. Fill: flat warm mid-grey `#8C8273` with a dark outline `#3A342C`. The grey keeps at least 3:1 contrast on both the light theme background (`#fafaf8`, 3.6:1) and the dark panel (`#222226`, 4.2:1), so silhouettes read in both themes without a backing.

Fallback: `bodyConditionArt()` shows the nearest score that has a picture, checking the lower score first on a tie. With only scores 1, 3 and 5, a Thin animal (2) shows the Emaciated picture and a Well-fed animal (4) shows the Good picture.

The deer, as an edit chain:

1. Make `bcs-3` (the silhouette anchor, 2.8).
2. For each other score, attach `bcs-3` and prompt: "Edit the attached image. Keep the same deer, pose, outline style, grey fill, size and position exactly, and the white background. Change only its body condition to: [cue]."
3. Export each with the silhouette command.

| Score | Label | File | Cue for the edit prompt |
|---|---|---|---|
| 1 | Emaciated | `body-condition/white-tailed-deer/bcs-1.webp` | emaciated: the spine is a sharp ridge along the whole back; every rib and the shoulder blade show; hip bones jut out; the flank is deeply hollow in front of the hip; the rump is sunken between the hip bones; thin neck; head held low. |
| 2 | Thin | `body-condition/white-tailed-deer/bcs-2.webp` | thin: the spine shows as a faint ridge; the last few ribs and the hip bones are visible; a slight hollow in the flank; the rump is flat. |
| 3 | Good | `body-condition/white-tailed-deer/bcs-3.webp` | (the anchor) good: smooth back; ribs not visible; hip bones only gentle rounded bumps; flank flat; rump gently rounded. |
| 4 | Well fed | `body-condition/white-tailed-deer/bcs-4.webp` | well fed: broad, level back; hips rounded over with no bones visible; full, round rump; full neck and brisket; deep belly. |
| 5 | Fat | `body-condition/white-tailed-deer/bcs-5.webp` | fat: flat, wide back; bulging round rump; fat filling the hollow in front of the hip; thick neck; heavy, low belly; no bony landmarks visible anywhere. |

A score of 5 needs a doe of about 184 lb on the game's weight scale and is rare in play; score 2 (late winter) and 4 (late autumn) are the ones a deer passes through every year.

Lines for `src/data/artManifest.ts`:

```ts
export const BODY_CONDITION_ART: Partial<Record<string, Partial<Record<BodyConditionScore, string>>>> = {
  'white-tailed-deer': {
    1: 'body-condition/white-tailed-deer/bcs-1.webp',
    2: 'body-condition/white-tailed-deer/bcs-2.webp',
    3: 'body-condition/white-tailed-deer/bcs-3.webp',
    4: 'body-condition/white-tailed-deer/bcs-4.webp',
    5: 'body-condition/white-tailed-deer/bcs-5.webp',
  },
};
```

Other species (Tier 3, blocked until the species reports a score). Make 1, 3 and 5 first, then 2 and 4 if wanted. Same format block; the subject is "An adult [species] in [score] body condition:" followed by the cue. Add them to `BODY_CONDITION_ART` the same way, keyed by species id. The fig wasp lives about 48 hours as an adult, so a body condition picture would mean nothing; it is left out.

| Key (id) | Pose (side view, facing left) | 1 Emaciated | 3 Good | 5 Fat |
|---|---|---|---|---|
| `gray-wolf` | standing, tail level | spine, ribs and hip bones show, belly tucked up hard, thin neck | smooth back, slight waist, ribs not visible | thick neck, rounded back and belly, no waist |
| `african-elephant` | standing | deep hollows at the temples, spine ridge and pelvis show, ribs visible, sunken cheeks | rounded temples, smooth back, pelvis just visible | full, rounded temples and back, pelvis hidden |
| `chinook-salmon` | swimming level | thin, "snaky" body, sunken belly, head large for the body | deep, firm, torpedo body | very deep, thick body behind the head |
| `polar-bear` | walking | spine, shoulder blades and hips show, long thin neck | smooth, moderately rounded back and rump | very round rump and belly, thick neck, broad back |
| `green-sea-turtle` | swimming | sunken soft tissue at the neck and shoulders, concave plastron | full neck, flat plastron | plump neck and limbs, slightly rounded plastron |
| `monarch-butterfly` | perched, wings closed, body visible | thin, shrivelled abdomen | slender, firm abdomen | plump, rounded abdomen (pre-migration fat) |
| `common-octopus` | resting on a rock | deflated, sunken mantle, thin arms | full, rounded mantle | large, plump mantle, thick arms |
| `honeybee-worker` | standing | thin, narrow abdomen | normal banded abdomen | plump, rounded abdomen (winter bee) |
| `arctic-tern` | standing | sharp keel, thin breast, hollow belly | smooth, full breast | rounded breast and belly |
| `poison-dart-frog` | sitting | hip bones, spine and thin legs show, sunken sides | smooth, rounded body | very round body, no landmarks |
| `chicken` | standing | sharp keel, thin breast, narrow body | full breast, upright stance | massive breast, legs splayed under the weight |
| `pig` | standing | spine, hips and ribs show | smooth back, hips covered | very round, heavy back fat, no landmarks |

### 4.5 Event illustrations

Purpose: the picture beside the event text on the event card, as in the mockup. It is decorative (`alt=""`); the text carries the meaning.

File: `public/images/events/{category}/{speciesId}/{slug}.webp`, 800 x 600, opaque full-bleed scene, 150 KB (aim 60 to 110). Today the card shows it in a 120 x 90 box with `object-fit: cover` (`src/styles/events.module.css`), so the format block keeps the subject in the middle two thirds. If the card later uses a square or portrait box, the same files still work.

Prompt: style block (species accent) + event format block + subject. Attach the event anchor (`ref-event.png`); for a new species, first make its top Tier 2 picture and use it as that species' anchor alongside the deer one.

#### 4.5.1 How a picture is chosen

For each generated event:

1. If the event definition has its own `image`, that is used.
2. Otherwise `pickIllustration()` (`src/engine/IllustrationPicker.ts`) walks the event's `tags` in order; the first tag with a non-empty list in `TAG_ILLUSTRATIONS` wins.
3. Otherwise it uses the event category's list in `ILLUSTRATION_POOLS`.
4. If several pictures are listed, one is chosen at random.

Two consequences shape this plan:

- Both lists are shared by all fourteen species. A deer picture in `ILLUSTRATION_POOLS.foraging` would also appear beside a honeybee's foraging event. 4.5.2 fixes this.
- Order matters. A picture registered under a common tag such as `predator` or `human` would win before any later, more specific tag on the same event. So pictures are registered only under the distinctive tags named in the tables, and never under these: `foraging`, `food`, `social`, `predator`, `danger`, `human`, `environmental`, `seasonal`, `weather` (except for the elephant, see its table), `mating`, `reproduction`, `psychological`, `health`, `migration`, `milestone`, `parasite`, `stress`, `trauma`.

The white-tailed deer runs in simulation mode: most of its foraging, predator, migration, social and body-pressure events come from simulation templates, which carry only their template's tags (for example `['foraging', 'food']`) and none of the situation's (no `wolf`, no `winter`). Those events can only be matched by category, so the deer's category pictures are deliberately general, and its simulated seasonal events (insects, antler velvet, winter yard, rut) get no picture, because no single picture suits every season (Data note 3).

#### 4.5.2 Before registering pool pictures: make the picker species-aware

This is a small code change for the developer, outside the art work, and it should land before any category pool or shared tag gets a picture. Paths already contain the species (`events/{category}/{speciesId}/...`), so the picker only needs to ignore other species' files and skip tags that have nothing for this species. A sketch:

```ts
// src/engine/IllustrationPicker.ts (sketch)
export function pickIllustration(event: GameEvent, speciesId: string): string | undefined {
  // Paths look like 'events/{category}/{speciesId}/{file}.webp'
  const mine = (pool: string[] = []) => pool.filter((p) => p.split('/')[2] === speciesId);
  // Choose by event id rather than the game RNG, so adding art never changes a seeded game
  const choose = (pool: string[]) =>
    pool[[...event.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % pool.length];
  for (const tag of event.tags) {
    const pool = mine(TAG_ILLUSTRATIONS[tag]);
    if (pool.length > 0) return choose(pool);
  }
  const pool = mine(ILLUSTRATION_POOLS[event.category]);
  return pool.length > 0 ? choose(pool) : undefined;
}
```

The two call sites pass the species id: `resolveEvent()` in `src/engine/EventGenerator.ts` (`ctx.config.id`) and the turn pipeline in `src/engine/TurnPipeline.ts` (`state.speciesBundle.config.id`). Choosing by event id also means a recurring event keeps its picture, while simulated events (whose ids include the turn) vary.

Until that change lands, register only the entries the tables do not mark with a dagger (†): `image:` lines on events, and tags used by one species only. Leave `ILLUSTRATION_POOLS` empty.

#### 4.5.3 How to register a picture

The Register column in each table uses three forms. Paths are relative to `public/images/`.

- pool `foraging`: append the path to that category's array in `ILLUSTRATION_POOLS` in `src/data/illustrations.ts`.
- tag `shelter`: add the path to `TAG_ILLUSTRATIONS` under that key, creating the key if it is missing (quote keys that contain a hyphen).
- image on `seasonal-summer-storm`: add an `image:` line to that event's object in the file named under the table. Use this for events whose tags cannot single them out. The event card treats it exactly like a picked picture, so it takes the same relative path, provided the card resolves the path with `artUrl()` when it renders (if paths are instead resolved inside the picker, write `image: artUrl('events/...')`).

† marks a pool, or a tag that several species use: register it only after the species-aware picker from 4.5.2 is in place.

Several species can share a tag key (`hunting` has deer, wolf and polar bear pictures): keep one key with all their paths in its array; the species filter sorts them out.

Worked example, the deer's Tier 1 set in `src/data/illustrations.ts`:

```ts
export const ILLUSTRATION_POOLS: Record<EventCategory, string[]> = {
  foraging: ['events/foraging/white-tailed-deer/browse.webp'],
  predator: ['events/predator/white-tailed-deer/alarm.webp'],
  seasonal: [],
  social: ['events/social/white-tailed-deer/browse-standoff.webp'],
  environmental: ['events/environmental/white-tailed-deer/woods-edge.webp'],
  health: [],
  psychological: [],
  migration: ['events/migration/white-tailed-deer/snow-trail.webp'],
  reproduction: [],
  milestone: [],
  impairment: [],
  physiology: ['events/physiology/white-tailed-deer/hard-winter.webp'],
};

export const TAG_ILLUSTRATIONS: Record<string, string[]> = {
  'herd': ['events/social/white-tailed-deer/does-together.webp'],
  'hunting': ['events/predator/white-tailed-deer/hunting-season.webp'],
  'shelter': ['events/environmental/white-tailed-deer/fallen-tree-bed.webp'],
  'cross-species': ['events/environmental/white-tailed-deer/wolves-heard.webp'],
  'wolf': ['events/environmental/white-tailed-deer/wolves-heard.webp'],
  'travel': ['events/migration/white-tailed-deer/snow-trail.webp'],
  'narrative': ['events/milestone/white-tailed-deer/release.webp'],
};
```

and, inside the `passive-spring-thaw` event in `src/data/events/index.ts`:

```ts
    image: 'events/environmental/white-tailed-deer/spring-thaw.webp',
```

Of these, `shelter`, `cross-species`, `wolf`, `travel`, `narrative` and the spring-thaw `image:` line are safe before the picker change; the pools, `herd` and `hunting` are not.

#### 4.5.4 Per-species lists

Columns: File (the path under `public/images/`); Register (4.5.3); Covers (the events that will show it once every row of that species is registered; earlier, an event without its own row borrows its category picture where one exists); Per 100 turns (how often the picture would appear, measured over 20 to 40 headless games per species with the same harness as `scripts/simulate-all-species.ts`, cautious automatic choices; above 100 means it appears more than once per turn on average; 0 means the bots never reached that stage of life); Tier; Subject.

Rows are in priority order. "Covers" lists event ids; "sim ..." entries are the deer's simulation events.

##### White-tailed deer

Accent: deep spruce green; no saturated reds or oranges (2.2). Tier 1 is the eleven most frequent pictures plus `release`, which opens every rehabilitation game (the start screen's default deer backstory). With Tier 1, 72 percent of the deer's event cards get a picture, and 85 percent with all rows (the rest are storyline events and the simulated seasonal events, which stay text-only). The frequencies come from wild-born games, so `release` shows none.

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/environmental/white-tailed-deer/woods-edge.webp` | pool `environmental` † | `human-camera-trap`, `human-conservation-ranger`, `human-fence-encounter`, `human-habitat-fragmentation`, `human-light-pollution`, `human-noise-pollution`, `human-researcher-return-fled`, `human-researcher-return-tagged`, `human-road-crossing`, `human-road-crossing-winter`, sim hazards (falls, blizzard, vehicles, fire, flood, barbed wire, ice, mud) | 51 | 1 | Where the woods meet human ground: a wire fence with a barbed top strand along the tree line; beyond it a gravel road shoulder, a line of wooden poles and the stumps of a cleared field. A doe stands just inside the trees, head up, ears toward the open ground. No people, no vehicles. |
| `events/social/white-tailed-deer/browse-standoff.webp` | pool `social` † | sim social (alarm, rivals, hierarchy, dispersal), `social-territorial-dispute` | 27 | 1 | Two antlerless white-tailed deer at a patch of young browse under overhanging branches. The nearer one stands tall, ears pinned flat back, one foreleg raised to stamp; the other holds its head low with ears sideways, about to give way. |
| `events/foraging/white-tailed-deer/browse.webp` | pool `foraging` † | sim foraging (browse, orchard, cornfield, mushrooms, toxic plants) | 22 | 1 | A white-tailed doe browsing in northern mixed forest: head low, lips closed on the tip of a maple sapling, ears turned in two directions, tail down. Leaf litter, aspen and birch trunks, one dark spruce behind. |
| `events/predator/white-tailed-deer/hunting-season.webp` | tag `hunting` † | `deer-bow-season`, `deer-hunting-season` | 18 | 1 | Late-autumn oak woods. Between the trunks, two motionless human shapes, one on a tree stand, one standing, faces turned away; their vests drawn as a dull ochre-olive, the way a deer sees that colour, not bright orange. In the foreground a deer stands frozen, head raised. No weapons shown. |
| `events/migration/white-tailed-deer/snow-trail.webp` | tag `travel`; pool `migration` † | `migration-spring-return`, `seasonal-migration-decision`, sim migration (yard scouting, travel hazards, spring return) | 15 | 1 | Early-winter dusk. A line of white-tailed deer walks single file on a packed trail through shin-deep snow toward a dark stand of northern white cedar; the trail crosses a plowed two-lane road and the lead deer waits at the snowbank, head up. Two small pale points of distant headlights. |
| `events/social/white-tailed-deer/does-together.webp` | tag `herd` † | `passive-herd-encounter` | 12 | 1 | Four white-tailed does grazing, loosely spaced, at the edge of a small forest meadow; three heads down, one head up with ears turned toward the trees. |
| `events/predator/white-tailed-deer/alarm.webp` | pool `predator` † | `deer-bobcat-stalk`, sim predators (wolf, coyote, cougar, hunter) | 12 | 1 | A white-tailed deer at the edge of a clearing in full alarm: head high, ears cupped forward, weight on the haunches, white tail raised and flared. Whatever it has sensed is outside the picture. |
| `events/environmental/white-tailed-deer/fallen-tree-bed.webp` | tag `shelter` | `deer-fallen-tree-shelter` | 12 | 1 | A white-tailed deer lying folded in deep dry leaves under a big fallen trunk on a slope, the upturned root plate beside it, legs tucked under, jaw working, ears turned outward. Grey light, still air. |
| `events/physiology/white-tailed-deer/hard-winter.webp` | pool `physiology` † | sim body pressure (starvation, cold, immune, injury) | 8 | 1 | Late winter in a cedar yard browsed bare up to a level browse line. A thin doe stretches up to strip bark and twigs; hip bones and ribs show under a dull, rough coat. Trampled snow, bitten stems. |
| `events/environmental/white-tailed-deer/wolves-heard.webp` | tag `cross-species`; tag `wolf` | `chain-wolf-territory-marked`, `cross-deer-hears-wolves` | 6 | 1 | Night in a snowy spruce forest under a pale moon. A white-tailed deer stands rigid on a packed trail, both ears turned toward a far ridge, nostrils wide, one forefoot lifted. No wolves visible. |
| `events/environmental/white-tailed-deer/spring-thaw.webp` | image on `passive-spring-thaw` | `passive-spring-thaw` | 5 | 1 | Early spring snowmelt: rivulets over dark wet earth between patches of old snow, first green shoots through dead leaves. A white-tailed deer in a ragged moulting coat noses the shoots. |
| `events/milestone/white-tailed-deer/release.webp` | tag `narrative` | sim rehabilitation release, first night and first forage | turns 1 to 3 of a rehabilitation game | 1 | A young white-tailed deer at the edge of a forest, head low and ears spread wide; behind it in the clearing, an empty wooden transport crate with its door open. No people visible. |
| `events/health/white-tailed-deer/field-edge-drift.webp` | tag `pollution` † | `human-pesticide-drift` | 7 | 2 | The edge of a crop field in summer: browse leaves at the forest edge curled and yellowed, a faint haze drifting from the rows. A white-tailed deer stands with its nose close to the wilted leaves, not eating. |
| `events/reproduction/white-tailed-deer/doe-and-fawn.webp` | pool `reproduction` †; tag `fawn` | `age-fawn-first-steps`, `age-fawn-mother-lesson`, `deer-birth-site-defense`, `reproduction-fawn-independence`, `reproduction-pregnancy-midpoint`, sim reproduction (fawn birth, fawn defence, rut display) | 6 | 2 | Early-summer bracken. A white-tailed doe stands over a spotted fawn curled flat in the ferns; the doe's head is up and ears forward, the fawn motionless with its head down. |
| `events/seasonal/white-tailed-deer/summer-storm.webp` | image on `seasonal-summer-storm` | `seasonal-summer-storm` | 5 | 2 | A summer storm in the northern forest: birches bent sideways with leaves flipped pale, rain in grey sheets, a split birch trunk. A white-tailed deer presses its flank against a big boulder, head low. |
| `events/psychological/white-tailed-deer/clover-meadow.webp` | tag `peaceful` | `passive-peaceful-grazing` | 4 | 2 | A sunlit clover meadow in summer. A white-tailed doe grazes with head down, tail still, ears loose; insects are tiny marks in the warm air. |
| `events/reproduction/white-tailed-deer/rut-rub.webp` | image on `seasonal-rut-onset-male`; image on `seasonal-rut-onset`; image on `reproduction-doe-mating` | `reproduction-doe-mating`, `seasonal-rut-onset`, `seasonal-rut-onset-male` | 4 | 2 | November woods. A white-tailed buck with a swollen neck and polished antlers rubs a sapling, its bark stripped pale; at his feet a fresh scrape of bare earth under an overhanging branch. |
| `events/psychological/white-tailed-deer/startle.webp` | pool `psychological` † | `passive-ptsd-wolf-chase`, `passive-startle-response` | 3 | 2 | A white-tailed deer caught mid-startle in the forest: legs braced wide, head whipped round toward a snapped branch behind it, tail half raised. |
| `events/seasonal/white-tailed-deer/first-frost.webp` | image on `seasonal-first-frost` | `seasonal-first-frost` | 2 | 2 | Dawn after the first hard frost: every grass blade sheathed in white crystals, low sun on the treetops. A white-tailed deer stands in the frosted meadow, breath steaming. |
| `events/health/white-tailed-deer/itch.webp` | pool `health` † | `age-elderly-slowing-down`, `chain-injury-adaptation`, sim health (wounds, fever, parasites) | 2 | 2 | A white-tailed deer scratching behind its ear with a hind hoof, neck twisted, coat rough; a few swollen ticks cling to the edge of the ear. |
| `events/health/white-tailed-deer/first-antlers.webp` | tag `antlers` | `age-yearling-first-antlers` | 1 | 2 | A yearling white-tailed buck in spring with two short velvet-covered spikes, rubbing his forehead against a willow twig. |
| `events/milestone/white-tailed-deer/home-range.webp` | tag `home-range` | `deer-home-range-known` | 1 | 3 | From a low knoll, a white-tailed deer, seen from behind and small in the frame, looks over its home ground: a cedar swamp, a creek bend, a ridge of oaks and a faint deer trail. |

Event `image:` lines go in `src/data/events/index.ts`.

##### Gray wolf

Accent: deep spruce green. With Tier 2, 87 percent of the wolf's event cards get a picture; 95 percent with all rows. The hunt picture is shown for every hunt (deer, hare, elk, moose), so the prey stays out of frame.

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/foraging/gray-wolf/hunt-run.webp` | tag `hunting` † | `wolf-deer-chase`, `wolf-elk-ambush`, `wolf-failed-hunt-snow`, `wolf-moose-confrontation`, `wolf-pack-takedown`, `wolf-rabbit-hunt`, `wolf-surplus-kill` | 81 | 2 | A gray wolf running flat out through snowy birch forest, ears forward, tail streaming, all four feet off the ground, snow kicked up behind. The prey is ahead, outside the picture. |
| `events/social/gray-wolf/pack.webp` | tag `pack` | `wolf-courtship-howl`, `wolf-dominance-challenge`, `wolf-hierarchy-challenge`, `wolf-pack-howl`, `wolf-pack-reunion`, `wolf-pup-teaching`, `wolf-rival-pack-fight` | 56 | 2 | A gray wolf pack of five in open snowy woods: two adults greeting muzzle to muzzle, one howling with head raised, a half-grown pup crouched low with tail wagging, one lying in the snow. |
| `events/social/gray-wolf/scent-mark.webp` | tag `territory` † | `wolf-stranger-encounter`, `wolf-territory-patrol` | 24 | 2 | A gray wolf at a trail junction lifting a hind leg to mark a stump, snow scratched up by its hind feet nearby. |
| `events/foraging/gray-wolf/carcass-ravens.webp` | tag `scavenging` | `wolf-scavenge-kill` | 18 | 2 | An old deer carcass in trampled snow, mostly ribs and hide; a gray wolf feeding and three ravens waiting a few steps away. At most a faint rust stain in the snow. |
| `events/predator/gray-wolf/standoff.webp` | pool `predator` † | `wolf-bear-encounter`, `wolf-livestock-raid` | 18 | 2 | A gray wolf standing its ground at the edge of a clearing, hackles raised along its back, head low, ears forward, mouth closed. The threat is outside the picture. |
| `events/environmental/gray-wolf/highway.webp` | image on `wolf-highway-crossing` | `wolf-highway-crossing` | 11 | 2 | Night. A gray wolf at the plowed shoulder of a two-lane highway through spruce forest, a reflector post and a ridge of dirty snow beside it, two pale headlights far down the road. |
| `events/environmental/gray-wolf/deep-snow.webp` | tag `winter`; image on `wolf-deep-freeze` | `wolf-deep-freeze`, `wolf-deep-snow`, `wolf-frozen-lake`, `wolf-winter-starvation` | 7 | 2 | A gray wolf plowing chest-deep through fresh snow along the shore of a frozen lake, frost on its muzzle, wind-scoured grey ice beyond. |
| `events/foraging/gray-wolf/pack-stalk.webp` | pool `foraging` † | `wolf-coordinated-elk-hunt`, `wolf-coordinated-moose-hunt`, `wolf-lone-hunt-penalty` | 8 | 3 | Three gray wolves strung out across a frozen lake, heads low, trotting toward a group of elk at the far tree line. |
| `events/predator/gray-wolf/trap.webp` | tag `trap` | `wolf-human-trapper` | 8 | 3 | A steel foothold trap half hidden under leaves on a game trail, jaws open and set; a gray wolf's nose close to it, sniffing. |
| `events/social/gray-wolf/dominance.webp` | pool `social` † | `wolf-breeding-suppression`, `wolf-dispersal-decision`, `wolf-dispersal-pressure`, `wolf-dispersal-rival-territory`, `wolf-new-alpha-pup-threat` | 4 | 3 | Two gray wolves: one standing tall with tail raised and ears up, the other crouched low with ears flat and tail tucked, licking toward the first wolf's muzzle. |
| `events/environmental/gray-wolf/smoke.webp` | tag `fire` † | `wolf-forest-fire` | 4 | 3 | A gray wolf running through smoky northern forest, the air orange-brown, a low line of fire glowing between the trunks behind it. |
| `events/seasonal/gray-wolf/leaving.webp` | tag `dispersal` †; image on `wolf-dispersal-settlement`; image on `wolf-dispersal-journey-danger` | `wolf-autumn-dispersal`, `wolf-dispersal-journey-danger`, `wolf-dispersal-settlement` | 3 | 3 | A young gray wolf alone on a gravel logging road at the edge of unfamiliar country, looking back over its shoulder; open hills ahead. |
| `events/reproduction/gray-wolf/den.webp` | tag `den` | `wolf-denning-prep`, `wolf-spring-denning` | 2 | 3 | A she-wolf lying at the mouth of a den dug into a sandy bank under spruce roots, fresh earth fanned out below the entrance. |
| `events/reproduction/gray-wolf/pups.webp` | tag `pup` | `wolf-pup-independence`, `wolf-pup-survival`, `wolf-summer-pup-rearing` | 1 | 3 | An adult gray wolf lying in a summer meadow while three woolly pups tumble near it; one chews a stick. |

Event `image:` lines go in `src/data/species/gray-wolf/events.ts`.

##### African elephant

Accent: dry-grass ochre. Tier 2 covers 75 percent of event cards; all rows, 96 percent. Here the `weather` tag is safe to use for the elephant's storm picture, because once the picker is species-aware only elephant events can reach it.

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/foraging/african-elephant/acacia.webp` | pool `foraging` † | `elephant-acacia-browsing`, `elephant-bark-stripping`, `elephant-crop-raiding`, `elephant-marula-fruit` | 44 | 2 | An African savanna elephant cow pulling a thorny acacia branch down with her trunk and stripping the leaves into her mouth; dry grass around her feet. |
| `events/social/african-elephant/family.webp` | pool `social` †; image on `elephant-calf-independence` | `elephant-adolescent-test`, `elephant-bull-greeting`, `elephant-calf-independence`, `elephant-calf-learning`, `elephant-elder-memory`, `elephant-greeting-herd`, `elephant-matriarch-guidance`, `elephant-new-matriarch`, `elephant-orphan-adoption`, `elephant-orphan-bond`, `elephant-play-behavior`, `elephant-teaching-young` | 40 | 2 | Two African elephant cows greeting, one placing the tip of her trunk at the other's mouth, ears half raised; a small calf stands between the legs of one of them. |
| `events/foraging/african-elephant/waterhole.webp` | tag `water` | `elephant-crocodile-waterhole`, `elephant-digging-water`, `elephant-dry-water-search`, `elephant-muddy-waterhole`, `elephant-river-crossing`, `elephant-wet-mud-bath` | 36 | 2 | A shrinking, muddy waterhole in the dry season: one elephant drinks, curling water into its mouth with its trunk; another digs at the cracked edge with a forefoot as water seeps into the hole. |
| `events/predator/african-elephant/lions.webp` | pool `predator` † | `elephant-cooperative-lion-defense`, `elephant-hyena-pack`, `elephant-lion-ambush`, `elephant-musth-male-calf-threat`, `elephant-predator-pride-learning` | 24 | 2 | A family of African elephants in a tight defensive ring, adults facing outward with ears spread and heads high, calves pressed in the middle. The threat is outside the picture, in the long grass. |
| `events/predator/african-elephant/poachers.webp` | tag `poaching` | `elephant-matriarch-killed`, `elephant-poacher-ambush`, `elephant-poacher-encounter` | 19 | 2 | Evening at the edge of the bush: tyre tracks and boot prints pressed into the dust beside a game trail, a discarded tin can; an elephant with its trunk raised high, smelling the air. No people visible. |
| `events/predator/african-elephant/snare.webp` | image on `elephant-snare-trap`; image on `elephant-snare-trauma` | `elephant-snare-trap`, `elephant-snare-trauma` | 10 | 2 | A loop of braided wire snare tied to a sapling and hanging across an elephant trail at ankle height, nearly invisible in the dry grass; huge round footprints lead toward it. |
| `events/environmental/african-elephant/dust-bath.webp` | image on `elephant-dust-bath` | `elephant-dust-bath` | 10 | 2 | An African elephant throwing a trunkful of red dust over its back, the dust drifting in low afternoon sun. |
| `events/migration/african-elephant/march.webp` | pool `migration` † | `elephant-long-march`, `elephant-lost-watering-hole`, `elephant-territory-boundary` | 17 | 3 | A herd of African elephants walking single file across an open plain toward distant hills, the matriarch leading, calves close behind adults. |
| `events/environmental/african-elephant/storm-front.webp` | tag `weather` † | `elephant-thunderstorm`, `elephant-wet-season` | 16 | 3 | A dark wall of storm cloud over the savanna, the first heavy drops darkening the dust; elephants standing with ears spread toward the cool wind. |
| `events/foraging/african-elephant/salt-lick.webp` | tag `mineral` | `elephant-salt-lick`, `elephant-termite-mound` | 14 | 3 | An African elephant kneeling at a salt lick, loosening mineral earth with a tusk and gathering it with its trunk; a termite mound nearby. |
| `events/environmental/african-elephant/drought.webp` | tag `drought` | `elephant-drought`, `elephant-drought-crisis` | 10 | 3 | Cracked dry mud where a river was, dead trees with bare branches, heat haze; a thin African elephant with prominent hips and shoulder blades. |
| `events/environmental/african-elephant/burn.webp` | tag `fire` †; image on `elephant-brush-fire` | `elephant-brush-fire`, `elephant-grass-fire-aftermath` | 9 | 3 | Burned savanna: black ground and ash, thin smoke still rising, the first bright green shoots; elephants walking through the ash. |
| `events/social/african-elephant/listening.webp` | tag `communication` | `elephant-infrasound-call` | 9 | 3 | An African elephant matriarch standing perfectly still, ears spread wide, one forefoot lifted slightly and trunk tip resting on the ground, listening through her feet. |
| `events/social/african-elephant/bones.webp` | image on `elephant-herd-mourning`; image on `elephant-mourning-fallen` | `elephant-herd-mourning`, `elephant-mourning-fallen` | 8 | 3 | Elephants gathered around sun-bleached elephant bones in the grass, touching a skull and jawbone gently with the tips of their trunks and their feet. |
| `events/predator/african-elephant/crop-boundary.webp` | image on `elephant-human-conflict` | `elephant-human-conflict` | 8 | 3 | Night at the edge of farmland: a thorn-branch fence with tin cans hung on a wire, maize stalks beyond, small torch lights far off; an elephant at the fence, ears out. |
| `events/seasonal/african-elephant/dry-season.webp` | image on `elephant-dry-season` | `elephant-dry-season` | 8 | 3 | Dry season: a sand riverbed with no water, short grey grass, leafless trees, heat haze; elephants walking along the riverbed in dust. |
| `events/reproduction/african-elephant/musth.webp` | pool `reproduction` †; image on `elephant-rival-musth-challenge` | `elephant-mating-acceptance`, `elephant-musth-competition`, `elephant-musth-onset`, `elephant-rival-musth-challenge` | 6 | 3 | An African bull elephant in musth: dark streaks running down from the swollen gland between eye and ear, head held high, ears raised, walking with a stiff, swinging gait. |
| `events/health/african-elephant/thorn.webp` | pool `health` † | `elephant-thorn-foot` | 6 | 3 | An African elephant lifting one forefoot to show the round, cracked sole pad with a long acacia thorn driven into it. |

Event `image:` lines go in `src/data/species/african-elephant/events.ts`.

##### Chinook salmon

Accent: cold slate teal. Tier 2 covers 82 percent; all rows, 94 percent. The bots rarely lived to the spawning run, but every salmon that does ends with the river, the redd and the spent fish, so those rows matter more than their numbers suggest.

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/foraging/chinook-salmon/bait-ball.webp` | pool `foraging` † | `salmon-baitfish-school`, `salmon-current-ride`, `salmon-deep-dive`, `salmon-deep-dive-hunt`, `salmon-jellyfish-encounter`, `salmon-krill-feast`, `salmon-plankton-bloom`, `salmon-squid-hunt` | 136 | 2 | Open blue-green Pacific water: a chinook salmon slashing into a tight, glittering ball of herring, scales and bubbles scattering, faint shafts of light from above. |
| `events/predator/chinook-salmon/attack-from-above.webp` | pool `predator` † | `salmon-bear-gauntlet`, `salmon-bear-shallows`, `salmon-eagle-attack`, `salmon-orca-pod`, `salmon-osprey-strike`, `salmon-sea-lion-chase`, `salmon-seabird-attack`, `salmon-seal-attack`, `salmon-tern-threat-estuary` | 46 | 2 | A school of chinook salmon scattering in a silver burst as a dark shape breaks the surface above them in a cloud of bubbles; the attacker is only a shadow. |
| `events/environmental/chinook-salmon/murky-water.webp` | pool `environmental` † | `salmon-hatchery-runoff`, `salmon-jellyfish-bloom`, `salmon-pollution-plume`, `salmon-thermal-barrier`, `salmon-thermal-refuge`, `salmon-warm-water-stress` | 34 | 2 | Coastal water turning murky: a brownish plume spreading from a river mouth, drifting moon jellyfish, a chinook salmon turning away along the clearer edge. |
| `events/health/chinook-salmon/ocean-growth.webp` | pool `health` † | `salmon-ocean-growth-spurt`, `salmon-smolt-transformation`, `salmon-spawning-readiness`, `salmon-temperature-shock`, `salmon-water-temperature` | 20 | 3 | A large chinook salmon cruising through cold open ocean in side view, body deep and thick, silver flanks catching the light. |
| `events/predator/chinook-salmon/net.webp` | image on `salmon-fishing-net`; image on `salmon-net-scar` | `salmon-fishing-net`, `salmon-net-scar` | 10 | 3 | A wall of fine green gillnet mesh hanging in the water; a chinook salmon has turned away just in front of it, body bent in a sharp curve. |
| `events/predator/chinook-salmon/lamprey.webp` | image on `salmon-lamprey-attach` | `salmon-lamprey-attach` | 9 | 3 | A Pacific lamprey fixed to the flank of a chinook salmon by its round sucking mouth, its eel-like body trailing behind. |
| `events/migration/chinook-salmon/falls.webp` | pool `migration` † | `salmon-gravel-bar-stranding`, `salmon-log-jam`, `salmon-migration-exhaustion`, `salmon-migration-trigger`, `salmon-other-salmon-dying`, `salmon-shallow-gravel-bar`, `salmon-upstream-rapids`, `salmon-warm-tributary`, `salmon-waterfall-cascade`, `salmon-waterfall-leap` | 6 | 3 | A chinook salmon leaping a waterfall step in a rocky river, body arched above white water, other salmon holding in the pool below. |
| `events/health/chinook-salmon/sea-lice.webp` | image on `salmon-sea-lice` | `salmon-sea-lice` | 4 | 3 | Close view of a chinook salmon's head and shoulder with several small sea lice clinging to the skin, one trailing long egg strings. |
| `events/reproduction/chinook-salmon/redd.webp` | pool `reproduction` † | `salmon-egg-laying`, `salmon-finding-redd`, `salmon-nest-site-selection`, `salmon-redd-defense`, `salmon-redd-fight`, `salmon-rival-redd-confrontation`, `salmon-rival-spawning-site`, `salmon-spawning-event` | 1 | 3 | A shallow, clear gravel stream: a female chinook on her side beating her tail to dig a nest hollow in the gravel, a dark hook-jawed male holding close beside her, both in olive and dark red spawning colours. |
| `events/migration/chinook-salmon/dam.webp` | image on `salmon-dam-passage`; image on `salmon-dam-obstruction` | `salmon-dam-obstruction`, `salmon-dam-passage` | <1 | 3 | A concrete dam face with white water pouring from a spillway and a stepped fish ladder at one side; a salmon in the churning pool below. |
| `events/health/chinook-salmon/spent.webp` | tag `spawning` | `salmon-post-spawn-death` | 0 | 3 | After spawning: a chinook salmon resting near the bottom of a clear gravel stream, skin pale and blotched, fins frayed white, fallen alder leaves around it. |

Event `image:` lines go in `src/data/species/chinook-salmon/events.ts`.

##### Polar bear

Accent: glacial ice blue. Tier 2 covers 87 percent; all rows, 94 percent.

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/environmental/polar-bear/ice-edge.webp` | pool `environmental` † | `pb-dispersal-territory-claim`, `pb-early-ice-melt`, `pb-extended-fast`, `pb-ice-breakup`, `pb-ice-breakup-swim`, `pb-late-ice-formation`, `pb-reduced-hunting-window`, `pb-sea-ice-formation`, `pb-summer-heat-stress`, `pb-thin-ice-danger` | 64 | 2 | The edge of broken sea ice: flat ice pans separated by leads of dark open water, a polar bear standing at the edge looking across. |
| `events/foraging/polar-bear/breathing-hole.webp` | tag `hunting` † | `pb-beluga-hunt`, `pb-failed-hunt-thin-ice`, `pb-seal-breathing-hole`, `pb-seal-haul-out-raid` | 51 | 2 | A polar bear standing motionless on snow-covered sea ice beside a small round seal breathing hole, head lowered, waiting. |
| `events/foraging/polar-bear/summer-shore.webp` | pool `foraging` † | `pb-arctic-tern-colony-raid`, `pb-garbage-dump`, `pb-kelp-foraging`, `pb-whale-carcass` | 36 | 2 | A thin polar bear on a rocky summer shoreline of Hudson Bay, pulling strands of kelp from the tide line; bare tundra behind. |
| `events/social/polar-bear/scent-trail.webp` | pool `social` † | `pb-territorial-marking` | 21 | 2 | A polar bear rubbing its neck and shoulder against a snow ridge, its big paw prints leading away across the ice. |
| `events/social/polar-bear/sparring.webp` | tag `conflict` | `pb-breeding-fight`, `pb-rival-confrontation` | 17 | 2 | Two male polar bears standing upright on their hind legs, pushing against each other with forepaws on shoulders, jaws open, snow kicked up around them. |
| `events/predator/polar-bear/snowmobile.webp` | pool `predator` † | `pb-subsistence-hunter` | 12 | 2 | A polar bear standing on its hind legs, nose raised to the wind; snowmobile tracks cross the snow in the foreground and a small dark human figure stands far off on the ice. |
| `events/environmental/polar-bear/swimming.webp` | tag `swimming`; image on `pb-dispersal-long-swim` | `pb-dispersal-long-swim`, `pb-swimming-between-floes` | 13 | 3 | A polar bear swimming between ice floes, only its head and the top of its back above dark water, a long wake behind. |
| `events/seasonal/polar-bear/den.webp` | tag `denning`; tag `parenting`; image on `pb-male-infanticide-encounter`; image on `pb-mother-separation` | `pb-cub-independence`, `pb-cub-teaching-hunt`, `pb-den-competition`, `pb-den-construction`, `pb-denning-birth`, `pb-male-infanticide-encounter`, `pb-mother-cub-teaching`, `pb-mother-separation`, `pb-spring-emergence`, `pb-winter-denning` | 7 | 3 | A snow den dug into a drift on a slope: a mother polar bear emerging from the entrance with two small cubs behind her. |
| `events/environmental/polar-bear/polar-night.webp` | image on `pb-polar-night` | `pb-polar-night` | 7 | 3 | Midwinter darkness on the sea ice: a polar bear walking under stars and a faint green aurora, the ice grey-blue in the dim light. |
| `events/seasonal/polar-bear/land-fast.webp` | tag `fasting` | `pb-summer-land-fasting` | 6 | 3 | Summer tundra: a polar bear lying flat on a ridge among fireweed and lichen, flanks hollow, barely moving. |
| `events/seasonal/polar-bear/freeze-up.webp` | pool `seasonal` † | `pb-autumn-freeze-up` | 6 | 3 | Late autumn on the Hudson Bay shore: slush ice forming along the water's edge, polar bears waiting on the rocks, looking out to sea. |
| `events/environmental/polar-bear/midnight-sun.webp` | image on `pb-midnight-sun` | `pb-midnight-sun` | 5 | 3 | Summer midnight on melting sea ice: the low sun just above the horizon, long shadows and meltwater pools, a polar bear walking. |
| `events/reproduction/polar-bear/courtship.webp` | pool `reproduction` † | `pb-courtship-on-ice`, `pb-mating-sow` | 5 | 3 | Spring sea ice: a male polar bear following a female at a short distance, nose low to her tracks. |

Event `image:` lines go in `src/data/species/polar-bear/events.ts`.

##### Green sea turtle

Accent: shallow-water turquoise. Tier 2 covers 75 percent; all rows, 95 percent.

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/foraging/green-sea-turtle/reef-grazing.webp` | pool `foraging` † | `turtle-algae-reef-grazing`, `turtle-coral-reef-grazing`, `turtle-deep-dive-feeding`, `turtle-fish-seagrass-competition` | 81 | 2 | An adult green sea turtle grazing algae from a coral reef ledge with its serrated beak, small reef fish nearby, sunlight rippling over the reef. |
| `events/predator/green-sea-turtle/trawl-net.webp` | tag `fishing`; image on `turtle-trawl-bycatch`; image on `turtle-longline-hook` | `turtle-fishing-net-entanglement`, `turtle-longline-hook`, `turtle-trawl-bycatch` | 36 | 2 | A green sea turtle caught against the mesh of a trawl net in murky water, one front flipper tangled, the net's mouth curving away into the gloom. |
| `events/foraging/green-sea-turtle/seagrass.webp` | tag `seagrass` | `turtle-seagrass-meadow-feast` | 30 | 2 | An adult green sea turtle grazing a turtle-grass meadow in shallow sunlit water, cropping blades with its beak, a puff of sand rising. |
| `events/foraging/green-sea-turtle/plastic-and-jellies.webp` | tag `plastic` | `turtle-jellyfish-plastic-confusion`, `turtle-plastic-ingestion` | 19 | 2 | Blue water with drifting moon jellyfish and, among them, a pale torn plastic bag of the same size and shape; a green sea turtle approaches it with its mouth just opening. |
| `events/environmental/green-sea-turtle/boat-channel.webp` | tag `boat`; image on `turtle-boat-channel` | `turtle-boat-channel`, `turtle-boat-strike-event` | 18 | 2 | Seen from below: the hull and churning propeller wash of a boat passing overhead in a channel, a green sea turtle diving away beneath it. |
| `events/foraging/green-sea-turtle/silted-bed.webp` | tag `degradation` | `turtle-degraded-seagrass-bed` | 18 | 3 | A degraded seagrass bed: sparse, silt-covered blades and bare sand in turbid water, a green sea turtle searching with its head low. |
| `events/health/green-sea-turtle/leeches.webp` | pool `health` † | `turtle-contaminated-seagrass-grazing`, `turtle-fibropapilloma-exposure`, `turtle-seagrass-fluke-exposure`, `turtle-shallow-water-leeches` | 16 | 3 | A green sea turtle resting under a rocky ledge, small dark leeches attached to the soft skin of its neck and the base of a flipper. |
| `events/environmental/green-sea-turtle/bleached-reef.webp` | tag `climate` | `turtle-coral-bleaching`, `turtle-water-temperature-shift` | 10 | 3 | A bleached coral reef, the coral gone white, warm hazy water, a green sea turtle swimming above it. |
| `events/reproduction/green-sea-turtle/mating-pair.webp` | pool `reproduction` †; image on `turtle-mating-aggregation` | `turtle-mating-aggregation`, `turtle-mating-encounter` | 8 | 3 | A pair of green sea turtles mating at the surface, the male on top gripping the female's shell with the claws of his flippers; other turtles' heads at the surface nearby. |
| `events/social/green-sea-turtle/remoras.webp` | tag `symbiosis` | `turtle-remora-companions` | 7 | 3 | A green sea turtle swimming with two remoras clinging to the underside of its shell. |
| `events/predator/green-sea-turtle/hatchling-run.webp` | tag `hatchling`; image on `turtle-hatchling-emergence`; image on `turtle-ghost-crab-hatchling` | `turtle-bird-attack-hatchling`, `turtle-ghost-crab-hatchling`, `turtle-hatchling-emergence` | 6 | 3 | Dusk on a sand beach: green turtle hatchlings scrambling from the nest toward the sea, a ghost crab at its burrow, a frigatebird overhead. |
| `events/predator/green-sea-turtle/shark.webp` | tag `shark` | `turtle-bull-shark-encounter`, `turtle-tiger-shark-encounter` | 5 | 3 | Deep blue water: the dark shape of a tiger shark rising from below toward a green sea turtle swimming near the surface. |
| `events/reproduction/green-sea-turtle/nesting.webp` | tag `nesting` | `turtle-beach-development`, `turtle-egg-laying`, `turtle-light-pollution`, `turtle-natal-beach-return`, `turtle-nest-competition`, `turtle-nest-digging`, `turtle-nesting-beach-gathering` | 0 | 3 | Night on a Caribbean nesting beach: a female green sea turtle digging her body pit with her front flippers, sand flying, dune grass behind, a pale moon. |

Event `image:` lines go in `src/data/species/green-sea-turtle/events.ts`.

##### Monarch butterfly

Accent: goldenrod yellow (the monarch's own orange stays at full strength). Tier 2 covers 77 percent; all rows, 88 percent.

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/foraging/monarch-butterfly/nectar.webp` | pool `foraging` † | `monarch-goldenrod-fuel`, `monarch-nectar-meadow` | 53 | 2 | A monarch butterfly feeding on a purple blazing-star spike in a summer meadow, proboscis uncoiled into the florets, wings half open. |
| `events/predator/monarch-butterfly/pursuit.webp` | pool `predator` † | `monarch-dragonfly-pursuit`, `monarch-praying-mantis`, `monarch-robber-fly` | 37 | 2 | A monarch butterfly flying low and fast over meadow grass with a dragonfly close behind it. |
| `events/foraging/monarch-butterfly/milkweed.webp` | tag `milkweed` | `monarch-milkweed-patch`, `monarch-milkweed-search` | 32 | 2 | A female monarch on a common milkweed plant, curling her abdomen under a leaf to lay a single pale egg. |
| `events/foraging/monarch-butterfly/spray-drift.webp` | tag `pesticide` | `monarch-pesticide-drift`, `monarch-pesticide-milkweed` | 29 | 2 | The edge of a crop field: a faint mist drifting from spraying over the rows onto roadside milkweed, droplets on the leaves, a monarch resting on one. |
| `events/predator/monarch-butterfly/bird.webp` | tag `bird` † | `monarch-bird-attack` | 29 | 2 | A monarch butterfly escaping a songbird's snapping beak, a V-shaped notch missing from its hindwing, a few loose scales in the air. |
| `events/predator/monarch-butterfly/orb-web.webp` | tag `spider` † | `monarch-spider-web` | 28 | 2 | A monarch caught by one wing in an orb web strung between milkweed stems, a large yellow-and-black garden spider approaching along the threads. |
| `events/environmental/monarch-butterfly/mowed-verge.webp` | tag `habitat-loss` | `monarch-degraded-habitat`, `monarch-habitat-destruction` | 23 | 3 | A freshly mowed roadside verge: milkweed cut to short stalks, bare soil, a monarch fluttering low over the stubble. |
| `events/environmental/monarch-butterfly/cold-snap.webp` | pool `environmental` †; tag `cold` | `monarch-chrysalis-cold`, `monarch-cold-snap` | 6 | 3 | A monarch clinging to a dry goldenrod stem at dawn, frost on its wings. |
| `events/social/monarch-butterfly/oyamel-cluster.webp` | tag `overwintering` | `monarch-logging-overwintering`, `monarch-mouse-attack`, `monarch-overwintering-cluster`, `monarch-oyamel-arrival` | 6 | 3 | Oyamel fir branches in a Mexican mountain forest bending under clusters of thousands of monarchs with wings closed, packed tight. |
| `events/reproduction/monarch-butterfly/pairing.webp` | pool `reproduction` † | `monarch-mating-encounter` | 5 | 3 | A mating pair of monarchs joined end to end on a milkweed leaf, the male's small black scent spots visible on his hindwing veins. |
| `events/migration/monarch-butterfly/tailwind.webp` | pool `migration` † | `monarch-gulf-states-crossing`, `monarch-magnetic-navigation`, `monarch-tailwind-bonus` | 3 | 3 | Monarchs drifting high and far apart over the Texas coastal plain on a strong tailwind, live oaks and grassland far below. |
| `events/health/monarch-butterfly/chrysalis.webp` | tag `chrysalis`; tag `caterpillar` | `monarch-ant-attack-caterpillar`, `monarch-chrysalis-attachment`, `monarch-chrysalis-parasitoid`, `monarch-tachinid-fly`, `monarch-wasp-encounter` | 0 | 3 | A jade-green monarch chrysalis with a row of gold dots hanging under a milkweed leaf; beside it a caterpillar hanging in a J, about to pupate. |

##### Fig pollinator wasp

Accent: ripe-fig rose. Most scenes are at insect scale inside a fig. The headless harness ended every fig wasp game on its first turn (Data note 15), so there are no frequencies; the rows follow the wasp's life in order: gall, emergence, mating, exit, flight, entry, pollination, death.

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/foraging/fig-wasp/gall-larva.webp` | image on `figwasp-gall-feeding`; image on `figwasp-gall-development`; image on `figwasp-pupation-begins`; image on `figwasp-nematode-in-gall`; image on `figwasp-parasitoid-fly` | `figwasp-gall-development`, `figwasp-gall-feeding`, `figwasp-nematode-in-gall`, `figwasp-parasitoid-fly`, `figwasp-pupation-begins` | n/a | 2 | Cut-away view inside a ripening fig at insect scale: the inner wall lined with rows of tiny rounded galls; one gall opened to show a pale, curled wasp larva inside. |
| `events/health/fig-wasp/emergence.webp` | tag `emergence` | `figwasp-female-emergence`, `figwasp-male-emergence` | n/a | 2 | Inside the dark cavity of a ripe fig at insect scale: a winged female fig wasp chewing out of her gall through a small round hole, two pale wingless males with big jaws moving between the galls. |
| `events/environmental/fig-wasp/fig-tree.webp` | pool `environmental` † | `figwasp-fig-ripening`, `figwasp-hurricane-damage` | n/a | 3 | A Florida strangler fig wrapping a cabbage palm in a tropical hammock, its branches studded with small figs, storm clouds building. |
| `events/migration/fig-wasp/exit-tunnel.webp` | tag `tunnel` | `figwasp-exit-through-tunnel`, `figwasp-male-tunnel-chewing` | n/a | 3 | The fig wall seen from inside: wingless males chewing an exit tunnel through the flesh, a winged female dusted with pollen waiting at the opening, daylight beyond. |
| `events/migration/fig-wasp/ostiole.webp` | tag `ostiole`; tag `wrong-host` | `figwasp-ostiole-entry`, `figwasp-wrong-fig-species` | n/a | 3 | A female fig wasp forcing her way head first into the tight, scale-lined opening at the top of a fig, her wings torn off and left behind on the fig's skin. |
| `events/foraging/fig-wasp/pollination.webp` | tag `pollination`; image on `figwasp-egg-laying` | `figwasp-egg-laying`, `figwasp-female-pollen-collection`, `figwasp-pollination` | n/a | 3 | Inside a receptive fig at insect scale: a female fig wasp among the tiny flowers, pushing pollen from the pockets on her chest onto the stigmas while her ovipositor probes down a flower style. |
| `events/foraging/fig-wasp/on-the-wind.webp` | tag `scent`; tag `wind` | `figwasp-scent-detection`, `figwasp-wind-dispersal` | n/a | 3 | Above a Florida hammock canopy: a tiny fig wasp carried on warm rising air toward a distant fig tree heavy with small green figs. |
| `events/predator/fig-wasp/ant-mandibles.webp` | pool `predator` † | `figwasp-ant-gauntlet`, `figwasp-bird-predation`, `figwasp-non-pollinator-rival`, `figwasp-spider-web-flight` | n/a | 3 | On the outside of a fig: an ant seizing a fig wasp in its mandibles as she tries to take off. |
| `events/health/fig-wasp/spent-female.webp` | tag `death` † | `figwasp-female-death-in-fig`, `figwasp-male-death-in-fig` | n/a | 3 | Inside the fig: a female fig wasp lying still among the flowers after laying her eggs, wings gone, legs folded. |
| `events/reproduction/fig-wasp/males-in-cavity.webp` | pool `reproduction` †; pool `social` † | `figwasp-female-mated-in-gall`, `figwasp-male-combat`, `figwasp-male-mating`, `figwasp-neighboring-gall` | n/a | 3 | Inside the fig cavity: a wingless male fig wasp pressing the tip of his abdomen into a gall to mate with the female still inside, while two other males grapple with their jaws nearby. |

Event `image:` lines go in `src/data/species/fig-wasp/events.ts`.

##### Common octopus

Accent: Mediterranean cobalt blue. The octopus's events carry no tags that set them apart, so its pictures are category pictures or `image:` lines. Tier 2 covers 78 percent; all rows, 85 percent.

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/foraging/common-octopus/crab-hunt.webp` | pool `foraging` † | `octopus-crab-hunt`, `octopus-first-hunt`, `octopus-fish-ambush`, `octopus-mussel-feast`, `octopus-night-hunt`, `octopus-rock-tool` | 95 | 2 | Night on a Mediterranean rocky reef: a common octopus spreading its arms and web over a crevice with a shore crab pinned beneath, moonlight through the water. |
| `events/predator/common-octopus/ink-escape.webp` | pool `predator` † | `octopus-conger-eel`, `octopus-dolphin-hunt`, `octopus-ink-pseudomorph`, `octopus-moray-encounter` | 58 | 2 | A common octopus jetting away backward, arms streaming, body pale, a dark cloud of ink blooming where it was; a moray eel's head emerging from a crack in the rocks. |
| `events/environmental/common-octopus/camouflage.webp` | pool `environmental` † | `octopus-chromatophore-mastery`, `octopus-exploration`, `octopus-moray-den-contest`, `octopus-planktonic-drift`, `octopus-reef-settlement`, `octopus-storm-surge`, `octopus-warm-water`, `octopus-warm-water-bloom` | 57 | 2 | A common octopus flattened against an algae-covered rock, skin raised into small bumps and spikes and coloured to match the rock so closely that only the eye stands out. |
| `events/environmental/common-octopus/den-shell.webp` | image on `octopus-den-construction`; image on `octopus-coconut-shell` | `octopus-coconut-shell`, `octopus-den-construction` | 13 | 3 | A common octopus carrying half a coconut shell under its arms across the sandy seafloor; nearby, a den mouth ringed with stones and shells. |
| `events/predator/common-octopus/trap-net.webp` | image on `octopus-fishing-net` | `octopus-fishing-net` | 10 | 3 | Net mesh draped across a reef, a common octopus's arm reaching through a gap in it. |
| `events/health/common-octopus/senescence.webp` | pool `health` † | `octopus-arm-autonomy`, `octopus-female-death`, `octopus-male-death`, `octopus-male-senescence`, `octopus-vibrio-exposure` | 10 | 3 | An old common octopus in an open den, skin pale and blotched with sores, arms limp and curling, eyes clouded. |
| `events/social/common-octopus/arm-wrestle.webp` | pool `social` † | `octopus-male-contest`, `octopus-rival-encounter` | 7 | 3 | Two male common octopuses grappling with their arms on a rocky reef, skin dark and mottled. |
| `events/reproduction/common-octopus/mating-reach.webp` | pool `reproduction` † | `octopus-female-mating`, `octopus-mating-display` | 4 | 3 | A male common octopus at the mouth of a female's den, reaching one long arm toward her while keeping his body at a distance; both mottled and pale. |
| `events/reproduction/common-octopus/brooding.webp` | image on `octopus-brooding-den`; image on `octopus-eggs-hatching`; image on `octopus-female-brooding-vigil`; image on `octopus-den-competition` | `octopus-brooding-den`, `octopus-den-competition`, `octopus-eggs-hatching`, `octopus-female-brooding-vigil` | 2 | 3 | A female common octopus in a rocky den tending long strings of tiny white eggs hanging from the ceiling, touching them with her suckers. |

Event `image:` lines go in `src/data/species/common-octopus/events.ts`.

##### Honeybee worker

Accent: honey amber. Summer workers in the game never reach the age for their first flight (Data note 14), so in-hive pictures come first and outdoor ones are Tier 3. Tier 2 covers 94 percent.

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/foraging/honeybee-worker/brood-comb.webp` | pool `foraging` † | `bee-brood-feeding`, `bee-cell-cleaning` | 125 | 2 | Inside the hive on brood comb: a young worker head first inside an empty hexagonal cell, cleaning it, and a second worker leaning into a neighbouring cell to feed a curled white larva; capped cells around them. |
| `events/health/honeybee-worker/varroa-grooming.webp` | pool `health` † | `bee-aging-forager`, `bee-nosema-infection`, `bee-varroa-grooming`, `bee-varroa-mite` | 19 | 2 | A worker honeybee on comb, combing over her thorax with her legs; a reddish-brown oval varroa mite clings between the plates of her abdomen. |
| `events/social/honeybee-worker/queen-retinue.webp` | pool `social` † | `bee-queen-attendance`, `bee-swarm-decision`, `bee-waggle-dance` | 15 | 2 | The queen honeybee, longer than her workers, walking across comb; a ring of workers faces her, touching her with antennae and tongues. |
| `events/environmental/honeybee-worker/wax-chain.webp` | pool `environmental` † | `bee-comb-building`, `bee-first-flight`, `bee-scouting-mission` | 3 | 3 | Worker honeybees hanging in a chain from a wooden frame, linked leg to leg, building fresh white comb below them. |
| `events/seasonal/honeybee-worker/winter-cluster.webp` | pool `seasonal` † | `bee-winter-cluster` | 0 | 3 | A winter cluster of honeybees packed tightly on the comb inside the hive, the outer bees with heads turned inward. |
| `events/predator/honeybee-worker/entrance-guard.webp` | pool `predator` † | `bee-bear-attack`, `bee-bird-predation`, `bee-hive-defense`, `bee-robbing-raid` | 0 | 3 | The hive entrance: guard bees facing outward with mandibles open as a wasp hovers close. |
| `events/foraging/honeybee-worker/nectar-flower.webp` | image on `bee-nectar-foraging`; image on `bee-pollen-collection` | `bee-nectar-foraging`, `bee-pollen-collection` | 0 | 3 | A forager honeybee on a purple coneflower in tallgrass prairie, tongue in the florets, full orange pollen baskets on her hind legs. |
| `events/health/honeybee-worker/fallen-forager.webp` | image on `bee-death-foraging`; image on `bee-pesticide-exposure` | `bee-death-foraging`, `bee-pesticide-exposure` | 0 | 3 | A worker honeybee lying on her back on a leaf, legs curled, wings frayed at the edges. |

Event `image:` lines go in `src/data/species/honeybee-worker/events.ts`.

##### Arctic tern

Accent: North Atlantic grey-blue. Tier 2 covers 82 percent; all rows, 95 percent.

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/foraging/arctic-tern/plunge-dive.webp` | pool `foraging` † | `tern-colony-feeding`, `tern-colony-foraging-info`, `tern-fishing-boat`, `tern-ice-edge-feeding`, `tern-krill-swarm`, `tern-plunge-dive`, `tern-salmon-smolt-forage`, `tern-tidal-pool-foraging` | 109 | 2 | An arctic tern plunging into choppy grey water, wings folded back, just before it hits the surface; a small silver fish below. |
| `events/predator/arctic-tern/falcon-stoop.webp` | pool `predator` † | `tern-gull-predation`, `tern-peregrine-encounter`, `tern-polar-bear-colony-raid`, `tern-raptor-migration-attack` | 31 | 2 | An arctic tern twisting sharply in flight as a peregrine falcon stoops from above with wings half closed. |
| `events/environmental/arctic-tern/lean-ice.webp` | pool `environmental` † | `tern-aurora-borealis`, `tern-mid-atlantic-storm`, `tern-midnight-sun`, `tern-ocean-storm-death`, `tern-starvation-lean-period` | 29 | 2 | An arctic tern sitting hunched on a small drifting ice floe under a pale grey sky, feathers ruffled by the wind. |
| `events/predator/arctic-tern/skua-chase.webp` | tag `skua` | `tern-skua-ambush` | 19 | 2 | A dark great skua chasing an arctic tern low over the sea; the tern, a small fish in its bill, twists away. |
| `events/environmental/arctic-tern/oil-sheen.webp` | tag `pollution` † | `tern-oil-slick` | 11 | 2 | An arctic tern standing at the water's edge where a rainbow oil sheen marks the surface, its white belly feathers matted and darkened. |
| `events/reproduction/arctic-tern/colony.webp` | tag `colony` | `tern-colony-nest-fight`, `tern-nest-scrape`, `tern-skua-attack` | 17 | 3 | A dense arctic tern colony on a gravel spit: birds sitting on shallow scrapes, others hovering and calling, speckled eggs in an empty scrape. |
| `events/migration/arctic-tern/southbound.webp` | pool `migration` † | `tern-arrival-south`, `tern-departure-north`, `tern-departure-south`, `tern-rest-on-water`, `tern-wind-pattern` | 11 | 3 | Arctic terns streaming south in a loose line over long Atlantic swells, far from land. |
| `events/social/arctic-tern/display.webp` | pool `social` † | `tern-flock-navigation`, `tern-territorial-display` | 7 | 3 | Two arctic terns on the ground facing each other in aggressive display: bills pointed up, wings drooped, tails raised. |
| `events/predator/arctic-tern/fox-in-colony.webp` | tag `fox` | `tern-fox-nest-raid` | 6 | 3 | An arctic fox trotting through a tern colony while terns dive at its head. |
| `events/reproduction/arctic-tern/fish-gift.webp` | pool `reproduction` † | `tern-chick-feeding`, `tern-courtship-fish`, `tern-mating-encounter` | 3 | 3 | A male arctic tern landing beside a female on the colony shingle, a small silver fish held in his bill as an offering. |

##### Strawberry poison dart frog

Accent: rainforest emerald (the frog's red stays at full strength). No distinctive tags, so category pictures plus `image:` lines. Tier 2 covers 94 percent.

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/foraging/poison-dart-frog/ant-strike.webp` | pool `foraging` † | `frog-ant-foraging`, `frog-fruit-fly-feast`, `frog-mite-hunt`, `frog-mother-feeds-egg` | 95 | 2 | A strawberry poison frog on wet leaf litter, seen at frog height, tongue flicking out at a tiny ant on the edge of a leaf. |
| `events/predator/poison-dart-frog/snake.webp` | pool `predator` † | `frog-bird-attack`, `frog-crab-encounter`, `frog-snake-encounter`, `frog-spider-attack` | 61 | 2 | A strawberry poison frog frozen on a buttress root while the head of a slender cat-eyed snake rises from the leaf litter, tongue out, testing the air. |
| `events/social/poison-dart-frog/calling-male.webp` | pool `social` † | `frog-nightfall-chorus`, `frog-territory-calling` | 29 | 2 | A male strawberry poison frog calling from the top of a mossy log at dusk, his throat sac inflated. |
| `events/environmental/poison-dart-frog/trunk-climb.webp` | pool `environmental` † | `frog-bromeliad-pool-life`, `frog-canopy-exploration`, `frog-rain-event` | 21 | 2 | A strawberry poison frog climbing a rain-wet tree trunk toward a bromeliad higher up, water droplets on the bark. |
| `events/social/poison-dart-frog/wrestling.webp` | image on `frog-wrestling-match` | `frog-wrestling-match` | 8 | 3 | Two male strawberry poison frogs wrestling on a leaf, upright and clasping each other belly to belly. |
| `events/environmental/poison-dart-frog/dry-leaf.webp` | image on `frog-desiccation-crisis`; image on `frog-dry-spell` | `frog-desiccation-crisis`, `frog-dry-spell` | 7 | 3 | A dry-season forest floor of curled brown leaves; a strawberry poison frog pressed into the damp fold of a leaf, its skin dull. |
| `events/reproduction/poison-dart-frog/tadpole-ride.webp` | pool `reproduction` † | `frog-courtship-display`, `frog-egg-feeding`, `frog-tadpole-transport` | 3 | 3 | A female strawberry poison frog climbing a trunk with a tadpole on her back, heading for the water held in a bromeliad's leaf base. |

Event `image:` lines go in `src/data/species/poison-dart-frog/events.ts`.

##### Chicken

Accent: industrial safety yellow; flat fluorescent light (2.4). Registered by tag and `image:` only, so culling and slaughter stay text-only. Tier 2 covers 92 percent. `hatchery-belt` is shown on the first turn of every chicken game.

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/foraging/chicken/feeder-line.webp` | tag `feeding` † | `chicken-industrial-feeding` | 37 | 2 | Inside a broiler shed at chicken height: white broilers crowded shoulder to shoulder around round pan feeders on a long feeder line, the litter floor hidden by birds, flat fluorescent light. |
| `events/psychological/chicken/no-perch.webp` | image on `chicken-frustrated-perching` | `chicken-frustrated-perching` | 16 | 2 | A white broiler stretching its neck up toward the feeder line as if to hop onto it, wings half lifted, other birds all around; nothing to perch on anywhere. |
| `events/psychological/chicken/dustbathing-litter.webp` | image on `chicken-frustrated-dustbathing` | `chicken-frustrated-dustbathing` | 15 | 2 | A white broiler crouched in dark, caked, damp litter, making the motions of a dust bath with one wing spread; no loose dust, only matted shavings. |
| `events/environmental/chicken/ammonia-haze.webp` | image on `chicken-ammonia-burn` | `chicken-ammonia-burn` | 13 | 2 | Close to the floor of a broiler shed: dark, wet, caked litter and a faint haze in the air; a bird with its eyes half closed and reddened at the rims. |
| `events/health/chicken/heavy-sitting.webp` | tag `growth` † | `chicken-lameness`, `chicken-rapid-growth-strain` | 9 | 2 | A heavy white broiler sitting on the litter with its legs splayed out to the sides and its breast resting on the floor, other birds standing around it. |
| `events/environmental/chicken/hatchery-belt.webp` | tag `hatchery` | `chicken-hatchery` | <1 | 2 | In a hatchery, seen at chick height: newly hatched yellow chicks carried along a moving conveyor belt, more tumbling onto it from a chute; stainless steel and bright light. |
| `events/social/chicken/pecked-back.webp` | image on `chicken-feather-pecking` | `chicken-feather-pecking` | 6 | 3 | A white broiler with a bare, pecked patch on its back where feathers are missing, another bird's beak reaching toward it. No blood. |
| `events/health/chicken/trimmed-beak.webp` | tag `pain` † | `chicken-beak-trimming` | 0 | 3 | Close view of a hen's head showing the blunt, squared-off tip of a trimmed beak. |

Event `image:` lines go in `src/data/species/farm-animals/chicken/events.ts`.

##### Pig

Accent: industrial safety yellow. Registered by tag and `image:` only, so slaughter and insemination stay text-only. Tier 2 covers 96 percent. `bar-biting`, `gestation-crate` and `empty-creep` concern sows (the industrial-sow backstory).

| File (under `public/images/`) | Register | Covers | Per 100 turns | Tier | Subject (paste after the event format block) |
|---|---|---|---|---|---|
| `events/foraging/pig/feeder.webp` | tag `feeding` † | `pig-feed-competition`, `pig-growth-promoters`, `pig-industrial-feeding` | 60 | 2 | Grower pigs packed around a steel feeder on a slatted concrete floor, heads down and shoulders pressing, yellow tags in their ears. |
| `events/psychological/pig/bar-biting.webp` | image on `pig-bar-biting` | `pig-bar-biting` | 20 | 2 | A sow in a stall with her mouth closed around a steel bar, chewing it over and over, bars close on either side of her. |
| `events/psychological/pig/rooting-concrete.webp` | tag `instinct` † | `pig-frustrated-nesting`, `pig-frustrated-rooting` | 17 | 2 | A pig pressing its snout against bare slatted concrete, rooting at nothing, the slats worn smooth. |
| `events/health/pig/dusty-air.webp` | image on `pig-respiratory-distress` | `pig-respiratory-distress` | 3 | 3 | Inside a crowded pen, dust hanging in the light from the fans; a pig standing with its head low and flanks heaving. |
| `events/health/pig/docked-tails.webp` | tag `pain` † | `pig-tail-docking` | <1 | 3 | Piglets in a pen seen from behind and slightly above, their tails docked to short stumps, small notches in their ears. |
| `events/environmental/pig/gestation-crate.webp` | tag `confinement` | `pig-gestation-crate` | 0 | 3 | A sow lying in a gestation crate, steel bars close on both sides, the crate barely longer than her body. |
| `events/social/pig/empty-creep.webp` | image on `pig-piglet-removal` | `pig-piglet-removal` | 0 | 3 | A farrowing crate: the sow lying behind the bars and, beside her, the piglet area under the warming lamp, empty. |

Event `image:` lines go in `src/data/species/farm-animals/pig/events.ts`.

### 4.6 Optional: biome headers

There is no slot for these yet. If the UI gains one (for example a `REGION_HEADERS: Partial<Record<string, string>>` map in `src/data/artManifest.ts`, keyed by region id, shown at the top of the map or journal), this is the set. Tier 3, optional. File `public/images/biomes/{regionId}.webp`, 1280 x 560, 120 KB. Prompt: style block with the region's accent + header format block + subject. A lighter alternative is a seamless, very pale paper texture with a faint wash of the accent colour, used as a panel background.

| Key (region id) | Subject |
|---|---|
| `northern-minnesota` | Mixed aspen, birch and black spruce forest in early autumn, a cedar swamp in a hollow, a ridge of oaks beyond. |
| `minnesota-winter-yard` | A dense stand of northern white cedar and spruce in deep snow, packed trails between the trunks, the lower branches browsed to a level line. |
| `east-african-savanna` | Flat-topped acacias on dry grassland, a sand riverbed, distant blue hills. |
| `pacific-northwest-ocean` | Open grey-green North Pacific swell under low cloud, a line of kelp at the surface. |
| `columbia-river` | A broad, fast river between basalt cliffs. |
| `spawning-stream` | A clear, shallow gravel stream under alders and cedars. |
| `caribbean-sea` | Turquoise shallows over seagrass and coral heads, seen half above and half below the waterline. |
| `nesting-beach-caribbean` | A night beach with sea oats on the dune and a pale moon over the water. |
| `great-lakes-milkweed` | A summer meadow of common milkweed and goldenrod by a lakeshore. |
| `texas-gulf-coast-stopover` | Coastal prairie with islands of live oak under a wide autumn sky. |
| `oyamel-fir-forest-mexico` | A steep mountain slope of tall oyamel firs in clear winter light. |
| `western-hudson-bay` | Flat sea ice meeting a low tundra shore, pressure ridges, a strip of open water. |
| `florida-fig-hammock` | A tropical hardwood hammock with a strangler fig wrapped around a cabbage palm. |
| `mediterranean-reef` | A rocky Mediterranean reef with seagrass meadows, seen underwater, light shafts from above. |
| `midwest-prairie-apiary` | Tallgrass prairie with coneflowers, a row of plain white hive boxes at the far edge. |
| `arctic-breeding-colony` | A low gravel spit and lichen tundra beside grey Arctic water. |
| `atlantic-flyway` | Open North Atlantic, long swells, a distant squall. |
| `antarctic-pack-ice-edge` | The edge of the pack ice: brash ice, dark water, a low sun. |
| `costa-rican-rainforest` | Lowland rainforest floor with buttress roots, leaf litter and bromeliads on the trunks. |
| `farmstead` | The inside of a long industrial animal shed at floor level: rows of feeder lines, fans and fluorescent tubes, empty of animals. |

---

## 5. Priority tiers

| Tier | Assets | Count |
|---|---|---|
| 1 | Species portraits, all 14 species | 14 |
| 1 | Deer parasite icons | 9 |
| 1 | Deer injury icons | 10 |
| 1 | Deer body-condition silhouettes, scores 1 to 5 | 5 |
| 1 | Deer event illustrations | 12 |
| | **Tier 1 total** | **50** |
| 2 | Parasite icons for other species, that the game can add | 22 |
| 2 | Injury icons for other species, that the game can add | 30 |
| 2 | Event illustrations: deer 9, other species 60 | 69 |
| | **Tier 2 total** | **121** |
| 3 | Parasite icons that nothing adds yet | 18 |
| 3 | Injury icons that nothing adds yet | 19 |
| 3 | Event illustrations, the long tail | 81 |
| 3 | Body condition for 12 other species, scores 1, 3 and 5 (shown only once a species reports a score) | 36 |
| | **Tier 3 total** | **154** |
| Optional | Body condition scores 2 and 4 for those 12 species | 24 |
| Optional | Biome headers for 20 regions (needs a UI slot) | 20 |

Planned: 325 files, plus 44 optional.

Event illustrations per species:

| Species | Tier 1 | Tier 2 | Tier 3 | Total |
|---|---|---|---|---|
| `white-tailed-deer` | 12 | 9 | 1 | 22 |
| `gray-wolf` | 0 | 7 | 7 | 14 |
| `african-elephant` | 0 | 7 | 11 | 18 |
| `chinook-salmon` | 0 | 3 | 8 | 11 |
| `polar-bear` | 0 | 6 | 7 | 13 |
| `green-sea-turtle` | 0 | 5 | 8 | 13 |
| `monarch-butterfly` | 0 | 6 | 6 | 12 |
| `fig-wasp` | 0 | 2 | 8 | 10 |
| `common-octopus` | 0 | 3 | 6 | 9 |
| `honeybee-worker` | 0 | 3 | 5 | 8 |
| `arctic-tern` | 0 | 5 | 5 | 10 |
| `poison-dart-frog` | 0 | 4 | 3 | 7 |
| `chicken` | 0 | 6 | 2 | 8 |
| `pig` | 0 | 3 | 4 | 7 |
| **All** | **12** | **69** | **81** | **162** |

Tier 1 ships first: it makes the start screen and a full deer game look finished. Within Tier 1, go by how often a player sees each picture: the anchors (2.8), the other portraits, the deer events in table order, the deer silhouettes, then the deer icons in the order of their Status column (Shown, Hidden, then Unused).

Tier 2 brings every other species' most frequent scenes and every icon the game can actually produce (the parasite icons appear only once the panel fix in Data note 5 lands). Do the species-aware picker change (4.5.2) before registering Tier 2 pool pictures.

Tier 3 is the long tail: rarer events, icons for parasites and injuries the game does not add yet, and body condition for species that do not report it yet.

---

## 6. How to add a file

### 6.1 Steps

1. Generate: copy the style block, the slot's format block and the row's subject; attach the anchor. Pick the best candidate and fix it with edits.
2. Save the master PNG at full size, named like the target, for example `art-src/events/foraging/white-tailed-deer/browse.png`.
3. Export with the slot's command from 3.3, writing to `public/images/...`.
4. Check the file: `magick identify public/images/events/foraging/white-tailed-deer/browse.webp` (ImageMagick 6: `identify ...`) shows the exact size, and `ls -l` shows it is under budget.
5. Register: add its line to `src/data/artManifest.ts` (portraits, icons, silhouettes), to `src/data/illustrations.ts`, or as an `image:` line on the event (4.5.3).
6. Run the checks in 6.2.
7. Look at it in the game (6.3).
8. Before committing, run `npm run build`; commit the WebP files and their registration lines together. Do not commit the masters.

### 6.2 Checks

Every path named in the manifest, the pools or an event `image:` line must exist. Run from the repository root (an example path quoted in a code comment, such as the one in the `SPECIES_PORTRAITS` comment, is reported until that file exists):

```sh
grep -rhoE "'(species|parasites|injuries|body-condition|events|biomes)/[^']+\.webp'" src/data \
  | tr -d "'" | sort -u \
  | while read -r p; do [ -f "public/images/$p" ] || echo "missing: public/images/$p"; done
```

The manifest's keys are plain strings, so a misspelled id compiles and silently shows nothing. This checks every key against the game data:

```sh
npx tsx -e "
(async () => {
  const m = await import('./src/data/artManifest.ts');
  const s = await import('./src/data/species/index.ts');
  const ids = s.getAllSpeciesIds();
  const all = s.getAllSpeciesBundles();
  const parasites = new Set(all.flatMap((b) => Object.keys(b.parasites)));
  const injuries = new Set(all.flatMap((b) => Object.keys(b.injuries)));
  const bad = [
    ...Object.keys(m.SPECIES_PORTRAITS).filter((k) => !ids.includes(k)),
    ...Object.keys(m.BODY_CONDITION_ART).filter((k) => !ids.includes(k)),
    ...Object.keys(m.PARASITE_ICONS).filter((k) => !parasites.has(k)),
    ...Object.keys(m.INJURY_ICONS).filter((k) => !injuries.has(k)),
  ];
  console.log(bad.length ? 'Unknown ids: ' + bad.join(', ') : 'All art manifest ids match the game data.');
})();
"
```

To list files over budget: `find public/images/events -name '*.webp' -size +150k` (use `+60k` for `species`, `+30k` for `parasites` and `injuries`, `+20k` for `body-condition`).

### 6.3 Where to look

Run `npm run dev` and open the URL Vite prints (it ends in `/wild-reckoning/`).

| Slot | Where it appears |
|---|---|
| Species portrait | The start screen's species cards (use the Farm Animal Mode button for the chicken and pig), then the stats panel after Begin. |
| Parasite icon | "Parasitic Infections" in the health panel, once the animal has that parasite. A deer can pick up meningeal worm or liver fluke outside winter, most often in summer near water, so it may take many turns; other species need the panel fix (Data note 5). The Scenarios screen has `colony-collapse` (starts with `varroa-mite`) and `toxic-paradise` (starts with `chytrid-fungus`) for later checks. |
| Injury icon | "Health Complications" in the health panel. A deer gets `antler-wound` or `leg-fracture` from predator chases, falls and rut fights; the `upstream-injured` scenario starts a salmon with `spawning-jaw-wound`. |
| Body condition | Next to "Body condition" in the stats panel of a deer game. The score changes with the seasons; a long game passes through 2, 3 and 4. |
| Event illustration | Beside the event text. Play turns until an event the row covers appears; the frequency column says how long that usually takes. |

Check each picture in both themes (the Dark Mode button) and at the size it is actually shown.

---

## 7. Accessibility and performance

Accessibility:

- Every picture in this plan repeats information that is already on screen as text (the species name, the parasite or injury name, the body condition word, the event text), so each is decorative: `alt=""`. The event card already does this. If a picture is ever shown without its text (for example a portrait on its own), give it a short alt such as the species name.
- Nothing depends on colour alone: the icon inset's frame colour repeats what the organ drawing shows, and severity is a word on the card.
- Icons are dark ink on a transparent background, which disappears on the dark theme (`#222226`). Show them on a small paper-coloured tile in both themes, like the mockup's framed squares: background `#F5F1E8`, a 1 px border in `var(--color-border)`, 2 to 4 px padding, and `object-fit: contain` (today's `.cardIcon` uses `cover`, which crops). Silhouettes need no tile (4.4). Portraits and event pictures carry their own paper.
- No text inside images, so nothing needs translating and nothing fails contrast.
- Content: no gore anywhere, and farm killing stays text-only (2.4).

Performance:

- Give every `<img>` `loading="lazy"`, `decoding="async"` and explicit `width` and `height` (the display size), so pictures never shift the layout and off-screen ones are not fetched.
- Budgets per file are in 3.2. Maximum totals: Tier 1 about 3.1 MB, Tier 2 about 11.6 MB, Tier 3 about 13.7 MB, optional extras about 2.8 MB, about 31 MB in all; at the aim sizes, about 18 MB in all. A player only downloads the pictures their own game shows: a whole deer game can show one portrait, at most 19 icons, the 5 silhouettes and 22 event pictures, at most about 4 MB in total and a few hundred KB on any one screen.
- The service worker (`src/sw.ts`) does not precache files, so adding art does not add to the first load.
- File names are not content-hashed (files in `public/` are copied as they are), and GitHub Pages caches for a short time, so after replacing a picture under the same name, hard-refresh to see the new one.

---

## 8. Data notes

Inconsistencies found while planning, noted rather than guessed around. None blocks the art itself; 1, 2, 5 and 16 affect how it is wired.

1. Shared illustration pools. `ILLUSTRATION_POOLS` and `TAG_ILLUSTRATIONS` have no species dimension and `pickIllustration()` is not told the species, so any pool picture appears for every species' events of that category or tag. Fix in 4.5.2 before registering pools.
2. Picking uses the game RNG. `pickIllustration()` calls `rng.pick()` on the seeded game RNG whenever a pool is non-empty, so registering the first pictures changes every later random draw in a seeded game (the tests in `src/api/__tests__` and `src/engine/__tests__` start deer games from fixed seeds). The sketch in 4.5.2 chooses by event id instead.
3. Simulation events carry template tags only. Deer simulation events are tagged with their template's tags: foraging `foraging, food`; predator `predator, danger` (plus `human` for hunters); hazard `danger, environmental`; social `social`; reproduction `mating`; health `health`; seasonal `seasonal`; migration `migration, travel`; impairment `health, impairment`; physiology `danger`; rehabilitation `milestone, narrative`. The situation configs' own tags (for example `winter`, `water`) are not passed on, and predator profiles add no species tag, so a wolf pack and a cougar ambush get the same picture.
4. Storyline events never get a picture: `TurnPipeline` appends them after the picker has run.
5. The parasite panel reads the shared registry. `ParasiticInfections` looks definitions up in `src/data/parasites/index.ts` (the five shared deer parasites) instead of the species bundle, so no card, and so no icon, is shown for any other parasite, including the deer's own `winter-tick` and `deer-tick`, which the simulation does add.
6. What the deer can actually get in simulation mode. Parasites: `liver-fluke`, `winter-tick` and `meningeal-worm` (sim parasite exposure) and `deer-tick` (sim insect harassment). Injuries: only `antler-wound` and `leg-fracture`, because `convertHarmToLegacy()` maps laceration, contusion, puncture, burn, frostbite and hemorrhage to `antler-wound` and fracture, sprain and dislocation to `leg-fracture`, and the rut loss injury is `antler-wound`. The other deer parasites and injuries are added only by legacy events marked `simulated: true` (skipped in simulation mode) or by nothing.
7. Body condition only exists for species with a `metabolismId`, which today is only `white-tailed-deer`; `BODY_CONDITION_ART` entries for other species will not display.
8. `beak-damage` is defined by both `common-octopus` and `arctic-tern`, for two very different beaks, and `INJURY_ICONS` is keyed by id alone. The plan draws a generic beak; renaming one id (for example the tern's to `bill-damage`) would allow two specific icons. `leg-fracture` also has two definitions (shared and elephant); one generic bone icon fits both.
9. The gray wolf's bundle spreads in the five shared deer parasites and `antler-wound` and `leg-fracture`; no wolf event adds any of them. `sarcoptic-mange` (wolf) and `mange-mites` (polar bear) are the same organism.
10. Defined but never added by anything (Tier 3 icons): parasites `gi-roundworm`, `lone-star-tick`, `nasal-bot-fly`, `chronic-wasting-disease`, `epizootic-hemorrhagic-disease` (deer, in simulation mode), `sarcoptic-mange`, `canine-distemper`, `rabies`, `parvovirus`, `trypanosomiasis`, `ich-white-spot`, `bacterial-kidney-disease`, `mange-mites`, `morbillivirus`, `barnacle-overload`, `oe-protozoan`, `fungal-infection`, `dicyemid-parasite`, `aggregata-coccidian`, `deformed-wing-virus`, `avian-cholera`, `cestode-tapeworm`, `myxosporidian`; injuries `barbed-wire-wound`, `arrow-wound`, `antler-break`, `rut-puncture-wound`, `rut-eye-injury`, `rut-laceration`, `doe-foreleg-strike`, `coyote-bite` (deer, in simulation mode), `gunshot-wound`, `bear-claw-wound`, `thin-ice-fall`, `rival-bear-wound`, `wing-tear`, `mandible-damage`, `beak-damage`, `mantle-puncture`, `wing-damage`, `leg-loss`, `wing-strain`, `talon-strike`, `eye-injury`, `leg-damage`, `skin-abrasion`, `pecking-wound`, `fox-bite`, `tusk-scrape`, `snout-abrasion`.
11. Region `parasitePrevalence` is not read anywhere. It names `lung-fluke`, which no file defines (no icon is planned for it), and lists `gi-roundworm` for `east-african-savanna` and `farmstead`, whose species do not define it.
12. Undefined regions. `salmon-tern-threat-estuary` and `tern-salmon-smolt-forage` require region `pacific-northwest-river`, which is not in `REGION_DEFINITIONS`, so they can never fire (no picture is planned for them alone). `src/data/ecosystem.ts` and `src/data/ambientText.ts` also name regions that are not defined (`amboseli-basin`, `appalachian-forest`, `arctic-sea-ice`, `atlantic-coast`, `caribbean-reef`, `great-lakes-forest`, `hawaiian-reef`, `hudson-bay-coast`, `northern-forest`).
13. The `farmstead` region is named "The Old Farmstead" and lists fox, coyote, hawk and raccoon as predators, but both farm species describe their setting as an intensive confinement facility; this plan illustrates the facility. (The chicken's `fox-bite` is never added.)
14. Honeybee flight. `bee-first-flight` requires an age of 3 to 4 (months), but species with day-long turns age one month per 28 game days, so in 30 headless summer-brood games no worker ever flew, and the flight-gated events (nectar and pollen foraging, waggle dance, scouting, pesticide exposure, dying while foraging) never fired. If 3 to 4 weeks was meant, the outdoor bee pictures should move up a tier.
15. Fig wasp games in the headless `GameAPI` harness (seeds 7000 to 7029) all ended on their first turn, so the fig wasp's priorities follow its life cycle rather than measured frequency; worth checking in the browser.
16. The event card currently renders `<img src={image}>` as it comes. With paths relative to `public/images/`, the card has to resolve them with `artUrl()`; `image:` lines on events arrive in the same field and need the same treatment.
