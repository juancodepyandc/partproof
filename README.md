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
