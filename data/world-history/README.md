# World-history seed data

`seed.json` is the first draft dataset for the global-history comparison page.

## Required fields

- `id`: stable machine ID, e.g. `wh-qin-221`.
- `period`: one of `qin`, `han`, `tang`, `ming`, `qing`; extend with `prehistory`, `song`, `yuan`, `roc`, `prc` when adding entries.
- `year` / `yearLabel`: signed year and human-readable label.
- `china.titleZh/titleEn`, `china.summaryZh/summaryEn`: concise event summaries.
- `world.titleZh/titleEn`, `world.summaryZh/summaryEn`: contemporary global context.
- `comparison.zh/en`: analytical comparison, not a ranking of civilizations.
- `sources[]`: title, URL, license, access date, and use type.
- `copyrightStatus`: source and original-text status.
- `translationStatus`: `machine_translated_pending_native_review` until a native reviewer signs off.
- `historianReviewStatus`: `pending`, `in_review`, `approved`, or `disputed`.
- `contentStatus`: `draft`, `ready_for_review`, `approved`, or `published`.

## Rules

1. Do not copy long modern translations, images, maps, or proprietary dataset rows.
2. Ancient Chinese texts may be linked to Wikisource when the source text is public domain; verify the exact edition and URL before publication.
3. Wikipedia and similar reference pages may be used as factual references under their licenses, but do not copy article prose into the site.
4. Every published entry must have a source URL, license/status, translation status, and historian review status.
5. Disputed dates, boundaries, names, and causal claims must be marked as disputed rather than presented as settled facts.
6. The current seven entries are seed examples, not a complete world chronology.
