# Git investigation: commit `b1fffa0 "first commit"` (2026-12-11)

> **CORRECTION (project owner, 2026-12-11): investigation CLOSED.** The website images in the repository were generated with a **paid API key**. They are authorised paid-API assets, **not NVIDIA trial-generated images**. The trial classification below was incorrect and must not block development. No history was rewritten and no assets were removed. Nothing is pushed without the owner's explicit instruction. The original report follows, unchanged, for the record.

**Result:** the commit was made **by hand, outside Claude Code**, using GitHub's "create a new repository" quick-start commands. It was **pushed to GitHub**, and the push included the whole project, including `asset-originals/` with the **NVIDIA trial-generated images**. No secrets were found. Nothing was deleted or rewritten, and nothing has been pushed since.

## Facts

| | |
|---|---|
| Hash | `b1fffa06a1d4a3a31beeccebbfff1aafb9c680ef` |
| Author / committer | `PREBOLA <noreply@prebola.local>`, which is this repository's local identity, so it does not identify the person |
| Timestamp | 2026-12-11 11:48:11 +0530 (author and commit time are identical) |
| Parent | `05b857e` ("M2.1 complete: quality gates…") |
| Branch | `main`. In the same second the reflog records `Branch: renamed refs/heads/master to refs/heads/main` |
| Remote | `origin` = `https://github.com/b-mukul-1/prebola_final.git`, added at the same time |
| Push | `.git/logs/refs/remotes/origin/main`: **"update by push"** at 11:51:48 +0530. `origin/main` = `b1fffa0`. `main` tracks `origin/main` |
| In the M2.1 history? | **Yes.** It lies between `05b857e` and `0fddaf3`, so every later commit is built on it. The commits after it (`0fddaf3`, `8389383` and later) are **local only**, ahead of `origin/main` |

## How it was created

The sequence matches GitHub's quick-start instructions for a new repository named `prebola_final`, run by a person:

```
echo "# prebola_final" >> README.md
git add .            # (or equivalent) — it captured more than README.md, see below
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/b-mukul-1/prebola_final.git
git push -u origin main
```

Why I conclude it was manual:
- The README text, the commit message, the `master` → `main` rename and the remote URL are exactly GitHub's template.
- No IDE commit template, sign-off or tool trailer is present.
- Claude Code did not run any of these commands. My commits used the `-m` messages recorded in this session, and I never added a remote or pushed.

## Exactly what changed in the commit (5 files)

- `README.md`: new file, one line: `# prebola_final`.
- **Four files of my in-progress edits** that were not yet committed. `git add` swept them in:
  - `site/scripts/m21-review.mjs`: the industries test now expects 0 pending markers, plus captures of all six industry states.
  - `site/src/home/Industries.astro`: the five approved industry descriptions.
  - `site/src/home/Concepts.astro`: the approved concepts introduction and SLOW STATION body.
  - `site/src/home/Estate.astro`: annotation 5 with no photograph, anchored to the 3D pavilion.

The full diff is reproduced at `git show b1fffa0`. Its content is identical to the approved final-decisions work. Nothing unexpected was introduced.

## Secrets and unintended files

- **No secrets found** in the pushed tree (`origin/main`, 1,192 files):
  - no `.env*` or `.dev.vars` files;
  - no key or certificate files;
  - no NVIDIA (`nvapi-`) or Lumenfall (`lmnfl_`) keys;
  - no personal email address. `.gitignore` excluded `.env*`, `.dev.vars`, `site/qa/` and the third-party reference captures, as intended.
- **Pushed, and sensitive under the project's own rules:**
  - `asset-originals/` (373 files): the **NVIDIA trial-generated images** and **162 provenance JSON files** (prompts and provider and model details). The brief says trial imagery must never be published, and the release gate treats provenance in a build as a leak.
  - `public/` and `site/public/`: the development images (the DEV-badged library).
  - `.claude/` (231 files): the project-level skills and agents.
  - About **214 MB** in total.
- **Whether this is a publication depends on the GitHub repository's visibility,** which I did not check (I did not contact GitHub). If `b-mukul-1/prebola_final` is **public**, the trial imagery and provenance are publicly available now.

## What I did, and did not do

- I did **not** push, delete, reset, rewrite or force anything.
- `m2-baseline` and all M2.1 checkpoints are intact.
- I added a local tag, `m2.1-approved`, on the approved homepage commit.

## Decisions needed from the client

1. **Confirm the repository's visibility.** If it is public, make it **private** on GitHub now.
2. Decide what the remote should contain. Options:
   - (a) keep the remote as it is (private only);
   - (b) remove `asset-originals/` and provenance files from future commits (history still keeps them);
   - (c) rewrite the remote history to purge them. This would be destructive and needs your explicit go-ahead, and it does not undo copies anyone has already cloned.
3. Confirm who should push, and when. I will not push unless asked.
