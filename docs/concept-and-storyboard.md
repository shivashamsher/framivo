# Framivo website: concept and storyboard

For approval before any building starts. 24 December 2026.

## 1. What the two sites show

This was a quick pass: page load and one scroll on both sites at about 1024px wide, a look at 390px, plus the full page copy. I have not yet used every control or listened to the audio. I'll do that before building the hero.

### ColeClips: what works

- **Proof carries it.** Eight named creators with subscriber counts, then testimonials that sound like real people.
- **Low-risk offer.** First draft in 24-72 hours, unlimited revisions, a 15-minute call.
- **Contact never leaves.** The button and sound toggle stay in the header, on phones too.

### Where Framivo can beat it

- **The process strip only holds text cards.** It talks about editing without showing any. Framivo can perform an edit.
- **It feels like a template.** Centred heading, card grid, repeat. The work sits in embedded players.
- **It sells turnaround.** Framivo can sell judgement: what gets cut, and why people keep watching.

### Problems on the current Framivo site

| Finding | Why it matters |
|---|---|
| The hero was still black 2s after loading at desktop size and 4s at phone size in my test browser | Visitors from Instagram may leave before seeing the headline. Please check it on your own phone |
| The 16 project videos total about 455 MB, and the largest is 47 MB | Far too heavy for mobile data |
| Broken characters (`â€”`) appear in 6 places, including the browser tab title | It looks careless on a studio site |
| The "Numbers That Speak" title, its four labels and parts of the small print match ColeClips | A client who sees both will doubt the figures |

## 2. Content inventory

| Category | Projects (from file names; client names needed) |
|---|---|
| Ads (5) | AMAO, Estakd, Jinee3, Marketing Agency, Travel Agency |
| Creatives (2) | Launching on 19, The Sign 2 |
| Fast-paced edits, HYROX (3) | Sunil, Aditi, Mumbai |
| IRL videos (1) | Public Videos |
| Talking head (5) | C0052, Forecast, Typography, Coach Videos, Interior Designer |

Five of these are hidden behind "Show more" today. Also available: a 31 MB video that appears to be the showreel (`mockup.mp4`), the header and footer logos, five services with full copy, five reasons, four process steps and five FAQs.

IRL has only one video, so that filter will look thin unless you have more.

## 3. The concept: "The visitor is in the edit"

I'd keep your idea and add one rule that runs the whole site:

> **A violet playhead crosses the page. Whatever it has passed is finished. Whatever it hasn't is still raw.**

- **Raw** frames are loose, tilted, uncropped, flat in colour and uncaptioned.
- **Finished** frames are cropped to 9:16, graded, captioned and locked in line.
- **Scrolling moves the playhead**, so every visitor performs the edit.
- **Navigation is the timeline.** A slim bar at the bottom shows each section as a clip. Click one to jump there. The consult button sits at its end, always in reach.

This makes the before and after clear without explanation, and gives violet a single meaning: *this is where the edit is happening*.

## 4. Storyboard

One set of frames travels through every scene, as one continuous shot.

| # | Scene | What you see | What the visitor does | On a phone |
|---|---|---|---|---|
| 1 | **Hero** | Headline and both buttons, readable at once. Behind them, about 12 raw clips hang at different depths in a dark room | Pointer shifts the depth. Scrolling draws the playhead across, and each clip it touches crops, grades and snaps into one 9:16 frame | 5 clips, moved by touch and scroll |
| 2 | **Showreel** | Match cut: that frame fills the screen and becomes the reel | Play, pause, scrub, sound on. Sound starts off | Reel fits the width, with large controls |
| 3 | **Work** | The reel splits into 16 frames on a long curved wall | Drag, throw, filter; frames physically regroup. One click brings a project forward with sound. Grid view is one tap away | Swipe one frame at a time; grid view beside it |
| 4 | **Services** | All frames leave except one, which stays centre | It changes per service: captions and cuts stack up, an AI world builds, a posting calendar fills, ad versions compete, a brand system aligns | Same frame pinned above the text |
| 5 | **Raw / Framivo cut** | Bright section. One clip on a real timeline with four layers | Drag the playhead, or switch cuts, captions, colour and sound on and off | Four large toggles and a thumb-sized playhead |
| 6 | **Why Framivo** | No 3D. Five reasons in huge type, one per beat | Just reads. This is the held shot | Same, stacked |
| 7 | **Process** | The camera flies low along an editing timeline: loose clips, then ordered, cut, and published | Scrolls through Discover, Strategise, Create, Grow | Vertical timeline, simpler camera |
| 8 | **Numbers** | One quiet line. Hidden until you confirm figures. Working title: "What we can prove" | Reads | Same |
| 9 | **FAQ** | Bright section, plain accordion | Opens answers by click or keyboard | Same |
| 10 | **Contact** | Every frame returns and locks into one wall around "Do it once. Do it right." The playhead stops at the end | Sends a four-field form | Form first, a smaller wall behind |

**No WebGL or reduced motion:** the same story with still frames, a simple wipe from raw to finished, and the grid view by default.

## 5. Visual direction

- **Colour:** near-black `#09090B`, warm white `#F8F7F4`, ink `#111114`. Scenes 5 and 9 turn bright to change the pace.
- **Violet `#5546FF`:** only for the playhead, active states and main buttons. On near-black its contrast is about 3.5:1, which suits large type but fails for small text, so small labels stay warm white.
- **Type:** very large condensed display against small DM Mono timecodes, with Manrope for reading. If PP Formula isn't licensed, I recommend **Sofia Sans Extra Condensed**. It's free and has an italic for "engineer".
- **Motion:** hard cuts between scenes, match cuts through the frame, fast moves followed by holds. Scrolling is never locked.
- **Details:** the loader is a timecode that never blocks the headline. The cursor becomes a blade over clips and a hand over the gallery. The 404 page reads "Media offline".

## 6. Performance plan

- The headline is plain HTML and appears first; 3D loads after it.
- 3D frames use short silent loops, with a target under 400 KB each. The full video loads only when opened.
- At most 4 videos decode at once on desktop and 2 on phones. All others show a still image.

## 7. What I need from you

None of these block the hero.

1. **Numbers:** your real figures for creators, videos, growth and retention. They stay off the site until you confirm them.
2. **Font:** do you have a web licence for PP Formula Condensed?
3. **Projects:** your strongest three to five, the client names, and any results or testimonials you can share.
4. **Raw and final pair:** one clip before and after editing, for scene 5.
5. **Form:** where should enquiries go?
6. **LinkedIn:** the correct link. The current one looks malformed.

I'll use "we" throughout, in place of "I blend", unless you say otherwise. The raw look in the hero will be an effect applied to your finished clips, because I don't have the original footage.
