# PartProof · Looks right. Does it fit?

**Check whether a spare part really fits before you buy it, or before you throw a salvaged one away.**

Two drawer handles can look identical online and still be 32 mm apart at the screw holes. The wrong order costs money and delivery time. Worse, it often ends with a repairable drawer, knob or caster being replaced instead of fixed. PartProof is a small repair bench for school makerspaces, repair cafés and home repairers. It makes the fit decision explicit. You measure what matters, compare candidates, and keep a record of why a part was accepted or rejected.

**Live demo:** https://juancodepyandc.github.io/partproof/ · **Video:** on the [Devpost page](https://devpost.com/software/partproof)

## Try it in 30 seconds
1. Open the demo. It starts on **Drawer handle · Screw spacing**.
2. Choose **Try simulated repair**. Three spares are checked against 96 mm spacing, M4 thread and 19 mm panel thickness. One is supported. The 128 mm look-alike and the M5 variant are rejected, each with the exact reason.
3. Change any value. The verdict is withdrawn until you run the checks again. A stale result never stays on screen.
4. Choose **Manufacturer references · Häfele Vogue**. Your reading is screened against three real catalogue references (96 mm M4, 128 mm M4, 128 mm #8-32).
5. No caliper? Open **Measure the spacing from a photo** and choose **Try simulated photo**. Mark three corners of the card and the two screw holes. The card sets the scale and its shape catches a tilted photo.
6. Open the knob, rubber-foot or caster cases. The same evidence logic runs on other kinds of constraint.

## How it decides
- **A mismatch beats similarity.** One failed dimension rejects a part, however close it looks.
- **Unknown is not a match.** A missing measurement, or one without a recorded method, asks for evidence instead of guessing.
- **Uncertainty is explicit.** A reading is an interval (value ± uncertainty). It passes only if the whole interval sits inside the acceptance band. If it overlaps the boundary, the app asks for a more precise measurement.
- **Receipts are honest.** The downloadable receipt records each reading, its source, and whether it was simulated or entered by you.
- **Costs and mass are illustrative.** They appear only when every check passes, and are never presented as verified CO₂ or waste savings.

## Measuring from a photo
Lay any card in the standard bank-card size (ISO/IEC 7810 ID-1, 85.6 × 53.98 mm) flat beside the handle and photograph it straight on. Mark three corners of the card, then both screw-hole centres. A loupe helps place each mark, and the arrow keys nudge the last one.

- **The card is the ruler.** Its long edge gives the scale.
- **The third corner is a check.** If the corner is not square or the card's proportions are off, the photo was taken at an angle, and PartProof refuses it instead of guessing. A reading too uncertain to be useful (more than ±5 mm, for example a long span measured from far away) is refused too.
- **The uncertainty is honest.** Click precision and card distortion widen the interval, usually to about ±2 mm. A randomised test (2,000 simulated photos with rotation, tilt, depth error and click noise) checks that the true spacing stays inside the stated interval at least 95 % of the time.
- **It narrows, it does not confirm.** ±2 mm is enough to rule out a 128 mm look-alike, or to shortlist Häfele references, but not to confirm a 1 mm acceptance band. The bench still asks for a caliper before it supports a fit.
- **The photo stays on your device.** It is read in the browser and never uploaded.

## Build
Plain HTML, CSS and JavaScript. There are no dependencies, no account, no backend and no tracking. The rules live in `engine.js` and are deterministic. `ui.js` renders them. The app works offline when opened from disk, and nothing you type leaves the browser.

```sh
node --test test.cjs   # 25 tests: verdict paths, uncertainty, provenance, receipts, photo scale
```

## Limits
The fixture cases (bands, prices, masses) are synthetic examples. The Häfele mode uses only nominal spacing and thread facts from the [manufacturer page](https://www.hafele.com/us/en/product/pull-vogue/P-00853579/), checked on 23 December 2026. It does not use tolerances, stock or prices. PartProof screens a part; it does not certify physical fit. Check the condition, screw length and clearance before installing.

## Contest and tools
Built for GenHacks 2026, Healthcare & Environmental track, by Juan David Rabuteau. As the rules ask, the tools used are listed: ChatGPT and Claude helped write code, interface and tests, and ElevenLabs voiced the demo video. No AI runs inside the app; every decision comes from the explicit rules above.
