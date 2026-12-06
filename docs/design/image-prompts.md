# Image prompts: "Clearance" (train-window journey)

## How to generate (important for consistency)
1. Generate **#1 (Midday)** first, and regenerate until the carriage and window look right.
2. Generate #2–#5 by **editing #1** ("same image, keep the carriage, window frame and seats identical, only change the time of day / sky to …"). Use Nano Banana (Gemini), GPT Image edit, or Midjourney `--cref`/`--sref` with image #1. **The frame must line up exactly between versions**: the site will cross-fade between them based on how hard an app is.
3. Size: the largest **16:9** your tool offers (ideally 2560×1440 or more). Separate **9:16** mobile versions only where marked.
4. Name the files as listed below and send them here. PNG or high-quality JPG.

**Style suffix (append to every prompt):**
> cinematic, photorealistic with a subtle painterly softness, gentle film grain, soft natural light, calm and optimistic mood, high detail, no people, no text, no logos, no watermark

**Negative (if your tool supports it):** text, letters, signage, logos, people, hands, cluttered reflections, fisheye distortion, HDR oversaturation

---

### 1. `window-midday.png`: hero and "Instant" apps
Interior of a vintage passenger train carriage, viewed straight on, symmetrical composition. One large rounded-rectangle window fills the center 60% of the frame, with thick riveted metal frames in warm brushed steel and dark olive-teal painted panels; smaller windows partly visible at the left and right edges. Warm rust-red velvet seat backs just visible in the bottom left and right corners. Through the window: a wide green meadow, a distant range of snow-capped mountains, a bright clear blue sky with soft white cumulus clouds. The glass is perfectly clean with no reflections, leaving the center of the window calm and uncluttered for text overlay.

### 2. `window-golden.png`: "Moderate" apps
Edit of #1: identical carriage and framing. Late-afternoon golden hour: warm amber sunlight, long soft shadows on the meadow, peach and honey-colored clouds, mountains glowing softly.

### 3. `window-dusk.png`: "Hard" or review-gated apps
Edit of #1: identical carriage and framing. Dusk: violet-to-pink gradient sky, lavender fields, a thin crescent moon, mountains in cool purple silhouette, a first faint star.

### 4. `window-overcast.png`: "Gated" (business or partner-only) apps
Edit of #1: identical carriage and framing. Heavy grey-blue overcast with towering storm clouds in the distance, a soft beam of light breaking through onto the meadow, muted desaturated greens. Moody but hopeful, not dark.

### 5. `window-night.png`: dark mode and "agent investigating" state
Edit of #1: identical carriage and framing. Clear night: deep navy sky full of stars and a faint milky way, moonlit mountains, the meadow in soft blue moonlight. Faint warm interior lamp glow on the steel frame.

### 6. `sky-midday.png`, `sky-golden.png`, `sky-dusk.png`, `sky-night.png`: background plates (21:9 if possible)
The same sky and landscape as #1, #2, #3 and #5 but with **no train, no frame**: just a wide panoramic view of sky, mountains and meadow, horizon in the lower third, lots of open sky. (Used behind app cards and the guide page header.)

### 7. `hills-foreground.png`: section divider
Close-up of a rolling hill of lush green grass with tiny pink-lavender wildflower tips, seen from low level, soft and slightly stylized (like a premium 3D-rendered grass field). The grass occupies the bottom 40% of the image; the top 60% is plain clear light-blue sky (#cfe3f7) with no clouds. Horizontal 3:1 ratio.

### 8. `station-dawn.png`: empty states, 404 and "no guide yet"
An empty vintage railway platform at dawn, a long iron-and-glass canopy, soft mist, pale peach-blue sky, rails leading into the distance, centered vanishing point, lots of quiet negative space at the top.

### 9. `window-midday-mobile.png` (9:16): mobile hero
Same as #1 but vertical: one tall rounded-rectangle train window filling most of the frame, a slice of red velvet seat at the bottom.

---
Optional (only if time allows):
- `departure-board-texture.png`: close-up of a blank black split-flap departures board, the flaps empty (no characters), warm station light. We render the letters in code.
