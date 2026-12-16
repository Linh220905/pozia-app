# Pozia — Mannequin Style Guide (Visual Reference Note)

## 1. Core Transformation Rule
When converting any Pinterest pose photo into a Pozia mannequin preview:
- **Entire subject is monochromatic mannequin material:** NOT just the skin/face — **the hair, all clothing, shoes, and all worn/held accessories** (handbag, phone, watch, sunglasses, cup, water bottle, scarf) must ALL be transformed into the exact same **matte warm-ivory / stone-grey porcelain mannequin material** (smooth, faceless head, sculpted folds).
- **Real-world background stays natural:** Only the surrounding environment (cafe lights, sunset sky, rocky cliffs, mirror room interior, street) keeps its natural realistic colors and lighting.
- **No UI clutter:** No text overlays, no heart icons, no play buttons. 3:4 portrait framing.

## 2. User Style Reference Images
- Cafe & close-up style: `/home/linh/.gemini/antigravity/brain/10c877e9-5c4c-4790-b324-81f2b636ede0/.user_uploaded/media_1797388858481_0d881176.jpg`
- Full-body / Couple / Accessories monochrome mannequin style: `/home/linh/.gemini/antigravity/brain/10c877e9-5c4c-4790-b324-81f2b636ede0/.user_uploaded/media_1797389792141_95d7dd10.jpg`

## 3. Prompt Template
> "Generate an image transforming the person(s) in the second reference photo into a smooth, faceless, monochrome matte stone-ivory/warm-grey mannequin matching the exact style of the first reference image. **Crucial: convert the skin, sculpted hair, ALL clothing, and ALL accessories (bags, phone, watches, glasses, cups) into the same uniform matte warm-grey/ivory mannequin material**, while keeping the realistic natural background, lighting, exact body posture, head angle, and hand placement of the second reference photo. 3:4 portrait, no text, no UI icons."

## 4. Current Asset Status (`assets/poses/`)
### Generated & Linked in `src/data/poses.ts`
- `assets/poses/cafe-seated-lean.jpg`
- `assets/poses/cafe-window-gaze.jpg`
- `assets/poses/mirror-phone-high.jpg` *(note: regenerate later if full monochrome grey-ivory clothing/phone consistency is needed)*

### Downloaded Pinterest References Ready in `/tmp/pinterest_refs/`
- `cafe-seated-lean.jpg`
- `cafe-window-gaze.jpg`
- `cafe-cup-sip.jpg`
- `mirror-hip-tilt.jpg`
- `mirror-phone-high.jpg`
- `solo-wall-lean.jpg`
- `solo-angle-45.jpg`
- `solo-walk-stride.jpg`
- `travel-steps-sit.jpg`
- `travel-look-back.jpg`
- `couple-side-embrace.jpg`
- `couple-forehead-touch.jpg`

## 5. Segmentation Lessons Learned (From 84-Pose Audit)
When generating mannequin poses intended for **Camera Overlay segmentation**, avoid the 3 common occlusion pitfalls:
1. **Foreground Props Blocking Body (Cups, Wine Glasses, Laptops, Flowers):**
   - *Issue:* Coffee cups, wine glasses, laptops, or tall flowers sitting in front of arms/legs leave holes or attach clutter to the cutout.
   - *Rule:* For overlay-ready assets, instruct Muse to **remove foreground tables, cups, laptops, and foliage**, and cleanly reconstruct the full hands/forearms/legs.
2. **Touching Furniture / Railings / Nets (Chairs, Pillars, Tennis Nets, Balustrades):**
   - *Issue:* Dark iron chair frames or stone pillars touching the mannequin's back/hip confuse foreground/background masks.
   - *Rule:* Generate the overlay version on a **pure solid `#000000` studio background** (if seated, either keep a minimal clean stool/chair silhouette or keep the seated posture cleanly isolated without background clutter).
3. **Low-Light Shadows vs. Dark-Filter Thresholding:**
   - *Issue:* Moody indoor shots can have shadows (`V < 48`) clipped by aggressive dark-furniture HSV filters.
   - *Rule:* Generating the overlay layer on a `#000000` studio background makes background removal trivial and 100% artifact-free without needing aggressive HSV clipping.
