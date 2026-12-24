# PartProof · The second-life bench
A local-first compatibility checkpoint for school makerspaces. **A spare that looks right is not automatically a spare that fits.**

Open `index.html` in a browser. No sign-in, builds, API keys, dependencies, uploads, analytics or real inventory integrations. The four app files can also be hosted unchanged on any static host. Open dev tools and disable networking: the demo still works when opened directly from disk. The schematic is original inline SVG.

## Try it in 30 seconds
1. Switch to Bench dial to see the salvaged D-shaft part. Inspect all four matching rows. The illustrative decision is €1.50 reuse vs €7.50 buying new, with a 13 g salvaged part returned to use if installed.
2. Select R-06. It has the same 6 mm bore, but the round profile fails. A named constraint, not a similarity score, changes the verdict.
3. Select U-06. The profile matches but the insertion depth was not recorded. The system asks for measurement, withholds the impact estimate and records the unknown in the bench receipt.
4. Record depth 13.5 mm with the Depth gauge method. The app rechecks the spare and identifies that measurement as self-reported. Delete the record to return to the unknown state. Save the receipt. Try enclosure feet and cart casters to see the same decision logic used on two other compatibility constraints.

All the readings, inventory, sources and prices shown are **synthetic fixture data**. Source labels describe the hypothetical measurement method, not field validation or a manufacturer guarantee. Compare scope: cost is illustrative unit part cost with a common fixture labor allowance, not a quote, and retained mass is not measured waste avoided, avoided production waste or CO₂. This does not instruct users to open or repair a powered device. A staff member must verify the condition, dimensions and suitability of any real part.

## Verification
Run `node --test test.cjs`. Eight tests cover the handle and the three status paths for all three cases, withholding impact estimates for ambiguous or incompatible parts, truthful receipt generation, failure dominating uncertainty, and unrecorded sources never counting as evidence.

## Contest
Built for **GenHacks, Healthcare & Environmental track**. Directed by Juan David Rabuteau. ChatGPT contributed substantially to the project code, interface and tests; no generative AI service runs inside the app. The official submission calls for a public source link and a video of up to three minutes on YouTube or Vimeo with embedding enabled. See [GenHacks requirements](https://genhacks-open.devpost.com/) and [rules](https://genhacks-open.devpost.com/rules).

## New in V2: Drawer handle
The app opens on the **Drawer handle** case. A missing measurement blocks both candidates. Enter a centre-to-centre measurement and choose **Check measurement**, or choose **Try 96 mm sample** for a clearly labelled simulation. The table compares illustrative 96 mm and 128 mm variants based on common spacings documented by [IKEA](https://www.ikea.com/ch/en/cat/kitchen-knobs-handles-16298/). No physical input was supplied for this demo; the handle mode does not store a user's reading after the tab is closed. **Download handle receipt** records the source and mismatch. The other three cases remain selectable. A matching spacing is not an installation guarantee.

## V3 development milestone

The drawer checks three independently meaningful dimensions: centre spacing with an explicit uncertainty interval, screw thread with a recorded source, and panel thickness. A sample is labelled simulated. Real entries are self-reported, not physical verification. Synthetic acceptance bands are deliberately not manufacturer specifications. A mismatch dominates a missing or overlapping measurement; an overlapping boundary requests a more precise measurement. Editing invalidates the displayed result and disables receipt export until recalculation. Conditional cost and mass figures are illustrative and never claim verified waste avoidance. The original three bench cases and local evidence recording remain available.

Run `node --test test.cjs` (13 tests). The accompanying browser QA verifies desktop/mobile-emulated workflows, stale result invalidation, proof export, and local provenance persistence.

## V4 development milestone
The new **Manufacturer references · Häfele Vogue** mode is separate from the unchanged V3 fixture demonstration. It uses three real nominal reference facts checked on 23 December 2026: 155.00.040 (96 mm M4), 155.00.041 (128 mm M4), and 102.12.083 (128 mm #8-32). [Manufacturer source](https://www.hafele.com/us/en/product/pull-vogue/P-00853579/). The source documents the thread exception; physical compatibility remains unverified. A shortlist means only nominal spacing inside the self-reported uncertainty interval plus the same reported thread; a nominal discrepancy is not a measured tolerance rejection. No manufacturer's tolerance, panel thickness, fit, availability, environmental saving or cost is inferred. The simulation remains explicitly marked even after an edited rerun; reset is necessary before entering self-reported measurements. All changes invalidate the committed evidence. A plain-text documentary receipt is saved locally. The earlier V3 video demonstrated only the fixture workflow.

Run `node --test test.cjs` (19 tests, including six newly added documentary regression tests). Both entries continue to work offline.

## V4.1 release candidate
The same simulation provenance guard now extends to the original drawer-handle fixture mode. Editing and rechecking an illustrative example retains its simulated origin; reset clears all fields and enables independently entered self-reported readings. No fixtures, acceptance bands, calculations, source facts or verdict logic were changed.

## Branch feature/photo-measure: spacing from a photo
No caliper? Open **Measure the spacing from a photo** in the drawer-handle case. Lay a bank or student card (ISO/IEC 7810 ID-1, 85.6 mm long edge) flat beside the handle and photograph it straight on. Mark both ends of the card edge, then both screw-hole centres; arrow keys nudge the last mark. The reading carries an uncertainty from click precision plus 1.5 % for the card not lying exactly in the handle plane, and is recorded as `Photo, card scale`. In practice that is enough to rule out a 128 mm look-alike, but too coarse to confirm a 1 mm acceptance band, so the bench keeps asking for a caliper before it supports a fit. The photo never leaves the browser. **Try simulated photo** draws a labelled stand-in. `node --test test.cjs` now runs 22 tests.
