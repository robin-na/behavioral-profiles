# Project webpage

A buildless static introduction to the paper and reusable skill. Only this directory is deployed. No backend, analytics, model calls, or participant records are used. Newsreader and Inter are loaded from Google Fonts, with local serif/sans-serif fallbacks.

## Preview

From the repository root:

```sh
python -m http.server 8765 --bind 127.0.0.1 --directory site
```

Open http://127.0.0.1:8765. All paths are relative, including assets, so the site also works under the GitHub Pages project path `/projects/behavioral-profiles/`.

## Update and deploy

Edit `index.html`, `style.css`, and `app.js`. Regenerate the result SVGs and their source CSV with `node site/build-results.mjs`; the script reads the released aggregate CSV and does not estimate results. Check `node --check site/app.js` and `git diff --check`, then review desktop/mobile layouts and animation controls.

The canonical URL is `https://robin-na.github.io/projects/behavioral-profiles/`. Source lives here; the personal website repository hosts the browser assets under `projects/behavioral-profiles/`. After checking both repositories for concurrent changes, export into a checkout of `robin-na/robin-na.github.io`:

```sh
node site/export.mjs /path/to/robin-na.github.io
```

Review the export, commit the source here, then commit and push the exported files in the personal website repository. Its existing GitHub Pages deployment publishes them. The homepage has a **Project Webpage** button beside this paper's **Paper** button. No separate project-repository Pages deployment is needed. Future projects can use their own folders under `projects/`. The reproduction and skill workflows are unchanged.

## Content provenance

- Title/authors/affiliations: released October 31, 2026 manuscript, identified by `reproduction/release.json` (manuscript hash `c52c1cfa7ca2122a32555af1a019ec848f015b5b9d302c8065ff44cfe96a595b`). Affiliations are the paper affiliations.
- Paper identifier: https://arxiv.org/abs/2611.00661, checked December 3, 2026. The current arXiv landing page identifies v2, revised November 3. This webpage's empirical displays retain the repository's October 31 snapshot.
- Workshop status: NeurIPS 2026 UserSim Workshop spotlight, verified at https://kehang-zhu.github.io/ on December 3, 2026. This does not describe a NeurIPS main-conference acceptance.
- Empirical chart: `reproduction/data/main/figure3_heldout_results.csv`, selecting the existing `selected_1`, `none`, and `complete` categories. `assets/validation-source.csv` preserves all fields for those nine rows. Point estimates and intervals are copied, not recomputed. Negative scores remain visible. Separate-condition intervals do not establish paired differences.
- Findings and interpretation: released manuscript abstract and results; paired evidence is archived in the reproduction package. The generalized 11–20 boundary remains alongside its result.
- Reuse capabilities: repository `USAGE.md`, `README.md`, and skill. Optional EDSL exports local objects and is not represented as a hosted model service.
- Animation: one explicitly labeled synthetic public-goods excerpt becomes a named feature, Withdrawal after adverse peer behavior, with illustrative value 8/10, high generator certainty, and the matching evidence excerpt. The scoring illustrates the representation, not an empirically estimated or validated score. Named candidate features travel into learning simulations; the illustrative chosen feature enters validation unchanged. The schematic outcome dots are not empirical results.
- Inspiration: https://agent-sciences.org/blog/ams/, inspected in Chrome on December 3, 2026. The visible stage handoffs and moving explanatory objects inspired the choreography. No source artwork, text, or branding was copied.

## Interaction and accessibility

The 50-second explanation plays once when it enters view, stops after validation, and supports pause/resume at the exact frame, replay, stage buttons, and a keyboard-accessible timeline. Each stage uses a three-column explanation with moving feature and evidence tokens; mobile stacks the columns vertically. Reduced-motion users get static stage snapshots and manual navigation with no autoplay. Leaving the browser tab pauses playback. Without JavaScript, a textual fallback remains readable.

## Verification (December 3, 2026)

- Inspected the AMS process animation and its changing states in Chrome before implementation.
- Visually checked desktop, 768px tablet, 390px phone, and 320px phone layouts; no page-level horizontal overflow at the tested phone widths.
- Exercised all stage buttons, replay, pause, the skill anchor, prompt copying, and citation disclosure/copying in Chrome. No browser console warnings or errors were captured.
- Checked the playback state machine with a local Node harness: autoplay, pause cancellation, replay, direct selection, stop after validation, and reduced-motion startup/manual navigation. CSS disables motion under the reduced-motion preference; that OS preference was not changed during visual testing.
- `node --check` passes for both JavaScript files; generated SVG/CSV assets rebuild deterministically; `git diff --check` passes.
- The initial verification was local; deployment now uses the personal website repository as described above.

### Continuous-animation revision

Replaced the original separate cards with an SVG object animation. Tested motion interpolation, pause/resume, timeline scrubbing, final stop, and reduced-motion snapshots with a Node harness; visually reviewed desktop and 390px mobile layouts. Browser console included extension-style asynchronous-listener messages, with no animation-code exception observed.

### Concrete example and typography revision

Replaced generic sheets and A/B/C rows with a readable synthetic excerpt, full feature name, value, certainty, and direct evidence. Removed the repeated demo footer; synthetic labeling stays beside the excerpt. The moving feature uses its full name. Matched the AMS reference’s computed font families: Newsreader headings and Inter body. Verified font loading and desktop/mobile rendering in Chrome.

### December 4, 2026: concise feature section

Removed the requested section badges, detailed result notes, aggregate-display link, and snapshot text from the page. Added three conceptual illustrations of the leading features, grounded in the released `reproduction/outputs/main/tables/table_2.tex` (Features selected and ranked lowest during profile learning). These illustrations depict definitions, not new numerical results or causal mechanisms. The footer now uses the full paper title in Newsreader. Desktop and 390px mobile layouts visually checked; no page overflow observed. The archived chart data and uncertainty intervals remain unchanged.

### Concrete game examples and citation

Replaced the conceptual feature icons with explicitly synthetic decisions: a contribution reduction after peer withdrawal, a bundled chip exchange, and a conditional payoff comparison in an 11–20 request game. These are explanatory examples, not participant records or additional empirical results. The footer gives the authors, year, full title, and linked arXiv identifier in citation format.

### Candidate-set animation revision

Restored named literature-motivated candidates as a persistent lane. Construction animates a candidate into the profile generator alongside the synthetic record. Selection shows several one-feature profile contents, moving feature tokens, learning comparisons, and the retained feature; validation carries it forward unchanged. The examples remain schematic, without fabricated learning scores.

### Restored three-column process

Returned to the original Construct / Select / Validate panels, retaining the concrete synthetic excerpt. Named literature candidates move into profile generation; the excerpt moves through the generator into linked evidence. During learning, each candidate passes through the simulator into its comparison row, then the leading feature is marked for retention. Validation carries the chosen contents into new designs. Removed the detached candidate strip and duplicate action caption. Stage controls, timeline, pause/replay, and reduced-motion snapshots use the same timeline.

### Forward-selection correction

The Select animation now follows released manuscript Methods (selection rule) and Appendix feature selection: screen eligible one-feature profiles against no profile, evaluate eligible additions through simulations, retain the lowest-error qualifying addition, and repeat until none improves every prescribed comparison and the combined result. The public-goods example uses archived aggregate data: P08 learning change −0.14879593675497; P08 + P13 paired errors 0.1761459399624945 → 0.1564884474570755 on 47 games; all six third-feature changes are positive. Sources: reproduction/data/main/figure3_pgg_singleton_transfer.csv and reproduction/data/appendix/appendix_learning_comparisons.csv. Validation depicts both the leading one- and two-feature profiles.

Construction now labels the actual input type, human behavioral records. The invented quotation has been removed; the contribution pattern and profile value are explicitly schematic. No participant record or individual profile is displayed. This supersedes the synthetic quotation described in earlier revision notes.

### Concise selection loop and slower motion

Kept the three-column design, shortened the selection substeps to Start / Add & repeat / Stop, and moved the complete selection rule into a disclosure. The addition comparison retains proportional bars from archived paired errors with values in accessible labels, while detailed numerical tables stay in the linked results. Added lightweight inline SVG icons for literature, evidence linking, simulation, and stopping. Doubled each stage duration to 18 seconds (54 seconds total; six seconds per selection step), preserving scrubbing, pause/replay, and reduced-motion navigation.

### Selection emphasis and motion reduction

Removed the repeated selection captions, card labels, simulator explanation, and loop slogan. Removed travelling text overlays from the process. Selection now interpolates the candidate error bar from the current-profile error to its archived lower value against a stationary reference; the candidate feature changes from a dashed trial row to a retained row only after comparison. The stopping view shows all six archived third-addition errors extending beyond the current two-feature baseline. These bars use a common zero origin within each comparison. The slower timeline and manual substep controls remain.

### Connected, staged simulation handoffs

Inspected Seeing Theory’s Basic Probability coin animation (https://seeing-theory.brown.edu/basic-probability/index.html) and revisited the AMS prover animation in-browser. The updated sequence preserves object identity across stages: colored profile inputs enter the simulator, schematic output marks leave it, and the matching comparison bar is revealed on arrival. Current and expanded profiles run sequentially; simulator input strips retain the current feature while the added feature arrives. Output marks are illustrative handoffs, not empirical records or samples. Final bar lengths still use archived aggregate losses.

Panels and rows now reveal at the relevant point rather than waiting in a static finished state. Durations are 10 seconds for construction, 21 seconds for selection (7 per substep), and 9 seconds for validation. Clicking stage/substep buttons plays from that point; reduced-motion users receive completed snapshots. Pause, replay, scrubbing, and end-of-sequence stop remain. This supersedes prior notes about fixed 18-second stages and removed handoffs.

Verification for staged handoffs: checked the candidate-in-flight state with an empty bar and no retention, and the completed comparison with the final 78.24% display width and retained feature. Checked 390px mobile panel bounds and no horizontal overflow. JavaScript syntax and diff whitespace checks pass. Browser console contained the previously observed extension asynchronous-message notices.

### Timing and recognition polish

Added a two-second completed-state hold after Construct, each of the three Select substeps, and Validate. Motion speed is unchanged; the full timeline is now 50 seconds. Enlarged the game-family headings in the feature examples, removed the requested transfer clause, and added the author-provided UserSim spotlight and WISE best-student-paper-nominee links beneath the resource buttons.
