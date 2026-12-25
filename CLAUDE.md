# Working notes

How this site stays in step with its Figma file. Read this before changing anything.

## Where things are

- Live site: https://jtamiace.github.io/portfolio/ (GitHub Pages, from the root of `main`, no build step)
- Staging: https://jtamiace.github.io/portfolio/staging/ (the `staging/` folder. It only exists after "stage", so a 404 means nothing is staged.)
- Figma file key: `n4NqTxbBjNxY8A9xIatiZz`

| Final frame (page "Final") | Node | Page on the site |
| --- | --- | --- |
| Home / System | `270:6806` | `index.html` |
| Content creation / System | `270:7356` | `work/global-libraries/index.html` |
| Studio / System | `270:9398` | `work/kolibri-studio/index.html` |

- "Test area" is a section on the same page. New ideas and explorations go there.
- The logo is the "Logo" component on the Design system page, with the two favicons beside it. On the site it's an inline SVG in each nav.
- Favicon: `images/favicon.svg` switches colors with the browser's light or dark mode. `favicon.png` and `apple-touch-icon.png` are for browsers that can't use it.
- "Design system" is its own page. Its styles and variables have the same names as the tokens in `css/site.css`.

## Rules

1. The final frames decide layout, copy, color and images. The code decides animation, links, alt text and how pages adapt to phones.
2. A hidden layer in Figma is not on the site. Don't publish it, and don't delete it.
3. Test area is for exploring. Nothing in it reaches the live site unless Jess stages it and publishes, or asks for it to go into a final frame.
4. Don't edit the final frames unless Jess asks, or a publish calls for it (see "stage").
5. Every push to `main` that touches the live files goes live. Only do that on "sync" or "publish".
6. Staging is public. If Jess wants something kept private, send her a zip instead.

## Commands

Run `python3 tools/stamp.py` before every push that changes a page, stylesheet, script or image. Without it, browsers can show a new page with an old saved stylesheet.

After every push, run `python3 tools/wait_for_live.py`. It stops as soon as GitHub has published the commit, usually in 30 to 60 seconds. Don't wait a fixed number of minutes. When opening the page to check it, add something new to the address (like `?b=2`) so the browser doesn't show a saved copy.

Match the checking to the change. A word or color change needs one look at the page. A new layout or animation needs all the screen sizes: `python3 tools/check.py` covers every page, `--hero` adds the home animation, and `--staging` checks the staged copy. It reports problems and saves screenshots to look at.

If Jess asks for a site change without saying "sync" or "stage", ask which one before doing any work. One short question is enough.

### "sync": final frames to the live site, right away

No staging and no approval step.

1. Run `tools/figma_snapshot.js` with the Figma connector's `use_figma`, saving the result to a file. `python3 tools/figma_diff.py <file>` then lists what changed since the last sync, and `--save` keeps the new one as the snapshot (use it in step 5). Also run `git log` for changes made to the code since then.
2. Save a named version in Figma.
3. Update the live files. Re-export only the images that changed (WebP, at 1x and `-2x`).
4. Run `python3 tools/stamp.py`, then check the pages at 1440, 820 and 390 wide.
5. Update the snapshot and the log below in the same commit, and push.
6. Check the live site, then tell Jess what changed. Point out detached styles and colors that aren't variables.

If something looks like a mistake (placeholder text, a missing section, a broken layout), publish the rest, leave that part as it was on the site, and ask.

If `staging/` exists, make the same changes there too and set `staging/.base` to the new commit, so a later publish doesn't undo them.

### "stage": try something before it goes live

Use it for changes in the final frames, an idea from Test area, or anything Jess describes.

1. `python3 tools/staging.py start` copies the live site into `staging/`, with a "Staging" label and `noindex` on every page. If `staging/` already exists, keep working in it.
2. Make the changes inside `staging/`, not in the live files. After adding a new page, run `python3 tools/staging.py label`.
3. Run `python3 tools/stamp.py`, commit, push, check that the staging link shows them, and send Jess the link with a list of what changed.

Then she says one of these:

- **"publish"**: run `python3 tools/staging.py publish`. It copies staging over the live site, removes the label and deletes `staging/`. If the change isn't in the final frames yet, save a named version in Figma and update them to match. Update the snapshot and the log, push it all as one commit, and check the live site.
- **"discard"**: run `python3 tools/staging.py discard`, commit and push. The live site and the final frames stay as they are.

Publishing stops if the live files changed after staging was made, so nothing gets overwritten.

## Snapshot

The snapshot (`notes/figma-snapshot.txt`) lists each visible layer with its Figma ID, style, color, size and text, plus the position of anything outside auto layout. Product images are one line each, with a code after `content=` that changes when something inside the image does. It can miss a border, corner or shadow change, so look at the image if Jess mentions one.

## Known differences

- The hero animates on the site: the cursor drags "impactful solutions" into place, "for complex domains" types in as a mix of code symbols and letters from 14 scripts (Devanagari, Arabic, Greek, Khmer, Ethiopic, Thai, Bengali, Korean, Tamil, Cyrillic, Gujarati, Hebrew, Georgian, Burmese), exactly as wide as the finished words, and is typed over with them, then the blue word goes through the list once (impactful, nuanced, scalable, robust) and stops on "impactful". Figma shows one still moment, with the alignment guide on. On the site the guide fades out. With reduced motion on, a calmer version plays instead: the last two lines fade in without the mix, and the word fades through the list once and stops on "impactful". Jess chose this split. Add `?motion=calm` or `?motion=full` to the address to see either one.
- The hero fills the window up to its Figma height (897 at 1440 wide). On taller screens Kolibri shows below it, and on shorter ones the facts and the Work link move up to stay in view.
- In the case studies, each feature's description holds in the middle of the window while its images scroll, until the next feature pushes it off (and the reverse on the way up). `js/center.js` measures the descriptions for this. This is off below 900px wide or 660px tall. Figma shows it at the top of its section.
- Links within a page ease to their target (`js/scroll.js`). With reduced motion on, the page fades out and back in there instead. The Work link at the bottom of the hero goes to the Kolibri statement, and the one in the nav goes to the projects.
- Links that leave the site open in a new tab.
- There are no phone frames in Figma. Below 900px wide, the Kolibri logo sits above its statement instead of beside it.
- Features alternate between a light background (paper, mockups on tile) and a darker one (stage, mockups on line/rule), light first. On the site the darker one has the class `shade`. Mockup backgrounds are part of the exported picture, so if features are added or reordered, re-export the ones that switch. The image border is CSS on the site.
- The next section at the end of each case study is a list (`.cases`), one row per case study. The final frames hold a hidden placeholder row for the third. When it's ready: fill it in and show it in both frames, add its row to every case study page, and change the label from "Next" to "More case studies".
- The product images are exported from Figma as pictures. The process diagram in the Studio case study is built in HTML.

## Sync log

- 2026-12-21: First sync point. Filler hidden in Home / System, and column lines added to its hero to match the site.
- 2026-12-21: No Figma changes. Hero animation now plays for everyone.
- 2026-12-21: Published from staging. Calmer hero for people with reduced motion on, full animation for everyone else. No Figma changes.
- 2026-12-21: Published from staging. The hero word stops on the second "impactful" instead of looping. No Figma changes.
- 2026-12-22: Sync. All three articles now show in Writing, with years, most recent first. External links open in a new tab.
- 2026-12-22: Sync. Learner count is 13M+ and Studio is 2019 to 2020 on every page. Links to styles, scripts and images are now stamped.
- 2026-12-22: Sync. Feature descriptions in both case studies stay fixed while their images scroll. No Figma changes.
- 2026-12-22: Sync. "Work" link at the bottom of the hero (from Test area version A), hero height capped so Kolibri shows on large screens, Studio copy edits, and reading time removed from both case studies.
- 2026-12-22: Sync. Choosing priorities copy edit in Studio.
- 2026-12-22: Sync. Font audit: every text weight and size checked against Figma. macOS font smoothing set to match Figma, "Problem" labels set to Regular, status tags given their 5% letter spacing.
- 2026-12-22: Sync. Links within a page ease to their target, and the hero Work link goes to the Kolibri statement. No Figma changes.
- 2026-12-22: Sync. The hero word starts changing in half the time after the headline lands (about 1.7s, was 3.5s). The pace between words is the same. No Figma changes.
- 2026-12-22: Sync. Logo (2F from Test area) in every nav: alone on Home, with the name on case studies. X marks removed from the Studio process diagram.
- 2026-12-22: Sync. Logo is 28px wide. Kolibri section on Home replaced with the version from Test area ("Home with logo 6A"): large logo beside the statement.
- 2026-12-22: Sync. Logo is now the circle version (Jess's adjusted "Case study, Lighter circle logo"), 34px, without the name on case studies. Favicons added for light and dark mode.
- 2026-12-22: Sync. Logo and favicons are now the lowercase "ja" in a rounded square (Jess's adjusted "logo 10 in a square"), 30px with 5px corners.
- 2026-12-22: Sync. 32px more space above the home headline, so the hero is 897 tall. On short windows that extra space shrinks to keep the Work link in view.
- 2026-12-22: Published from staging. New home hero layout: first two lines aligned left, last two on the middle column. The cursor drags in only "impactful solutions", and "for complex domains" types in as code first. "Reliable", "coherent" and "grounded" removed from the word list. Home / System updated to match.
- 2026-12-22: Sync. "For complex domains" now types in as letters from 14 scripts instead of code symbols. Drawn in the visitor's own fonts, so they look a little different on each device. No Figma changes.
- 2026-12-22: Published from staging. The last hero line types in as a mix of code symbols and script letters, measured to match the width of "for complex domains". No Figma changes.
- 2026-12-22: Sync. Free response questions (Content creation): learner view replaces the reports mockup and sits second, new description, "Passed on" note removed. The reports mockup is hidden in Figma. Home: hero facts reordered (experience, expertise, location), "difficult constraints" in About. Snapping case studies on Home were tried on staging and discarded (code is in commit 386e12e).
- 2026-12-22: Published from staging. Features in both case studies have alternating full-width backgrounds, 64px between text and images, 944px images with a line/rule border, and descriptions that hold in the middle of the window. Both final frames updated to match. Copy edits from the final frames: "D2C" removed from Home expertise, and two lines in Studio (Context, and the first Starting insight card).
- 2026-12-22: Sync. "For complex domains" animates 50% faster: 1.3s from the first symbol to the finished words (was 1.95s). The blue word starts changing that much sooner too. No Figma changes.
- 2026-12-22: Sync. Darker features corrected: stage behind the section, line/rule behind the mockups (they were swapped). Final frames updated to match.
- 2026-12-22: Sync. Studio case study: "V2 Draft" from Test area replaces At a glance and Starting insight in the final frame and on the site. The evidence tiles are now a table of workarounds (class `pairs`), which stacks below 900px. Copy edits from the final frame: Choosing priorities (one "Priority" line, now above the diagram), both design goals, and Reflections.
- 2026-12-22: Sync. Studio case study: new "The problem" section (Problem A from Test area) between At a glance and Starting insight, with two tiles side by side (class `tiles two`). Copy edits from the final frame: 4 stakeholders on the team line, and spotty connections in the workarounds table.
- 2026-12-22: Sync. Studio case study renamed "Focusing a curriculum tool on the right job", with a new subtitle, on its page and on Home. Its What I did and Impact text on Home now match the case study. New Starting insight header. The "Next" link in Content creation still has the old title in Figma and on the site (asked Jess).
- 2026-12-22: Sync. Studio Impact text rewritten (the team agreeing on who Studio was for, then the workflow), and "Proposed research" removed from What I did, on Home and in the case study. Starting insight header now begins "User workarounds".
- 2026-12-22: Sync. "Impact" is now "Outcome" on Home and in Studio. Content creation: new What I did and Outcome text, the same on Home and in the case study. Studio Outcome reworded ("who we were designing for").
- 2026-12-24: Sync. The "Next" thumbnails are now the hero image of the case study they link to, uncropped (420 x 222). They were an old Coach screenshot, which is hidden in Figma. If a hero changes, remake `images/next-*.webp` from it.
- 2026-12-24: Sync. The next section is now a list (option B from Test area) with only a line above each row. Its titles match the case study pages, with year and role below. One row for now, since the third case study is still a placeholder.
