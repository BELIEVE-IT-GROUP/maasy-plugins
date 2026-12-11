# unslop in the Believable plugin for Claude Code

unslop was created by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)).
Source: https://github.com/heydamir/unslop, folder `skills/unslop`, copied at commit `3e8d27c` (2026-12-11).
License: Creative Commons Attribution 4.0 International (CC BY 4.0), full text in `LICENSE` next to this file.
https://heydamir.design/unslop

Believable redistributes this skill with the credit above, as the license asks. CC BY 4.0 also asks to say what changed.
This copy is adapted for the Claude Code plugin. The changes against the original:

- `SKILL.md`: new `description` that says when to use unslop, hallmark or impeccable; a new "In Believable" section;
  step 1 looks at the screen with whatever browser or screenshot tool Claude Code has, or asks the user for a screenshot, instead of Playwright;
  the Visuals pass asks for approval on model and price and points to the `fal-modelos` skill; the Story video section and the "Record" step are removed.
- `references/tokens.md`: the accent line takes the brand from `design.md` and never picks violet, indigo or purple from the world.
- `references/refs.md` and `references/refs/`: only `unslop-hero-after.webp` and `unslop-dashboard-after.webp` are kept (about 300 KB);
  the other three images (1.0 MB) are left out and the table says so.
- Not copied: `scripts/` (`snapshot.mjs`, `story.mjs`, they need Playwright and ffmpeg, which are never installed in a user's project),
  `agents/openai.yaml` (metadata for another tool), and the repo's `examples/` and `test/`.
- The rest of `references/` (`signs.md`, `rtl.md`, `cjk.md`, `effects.md`, `visuals.md`) is unchanged.
