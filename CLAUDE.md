# Working notes

How this site stays in step with its Figma file. Read this before changing anything.

## Where things are

- Live site: https://jtamiace.github.io/portfolio/ (GitHub Pages, from the root of `main`, no build step)
- Figma file key: `n4NqTxbBjNxY8A9xIatiZz`

| Final frame (page "Final") | Node | Page on the site |
| --- | --- | --- |
| Home / System | `270:6806` | `index.html` |
| Content creation / System | `270:7356` | `work/global-libraries/index.html` |
| Studio / System | `270:9398` | `work/kolibri-studio/index.html` |

- "Test area" is a section on the same page. New ideas and explorations go there.
- "Design system" is its own page. Its styles and variables have the same names as the tokens in `css/site.css`.

## Rules

1. The final frames decide layout, copy, color and images. The code decides animation, links, alt text and how pages adapt to phones.
2. A hidden layer in Figma is not on the site. Don't publish it, and don't delete it.
3. Nothing in Test area reaches the site. When Jess picks an idea, move it into the final frame first, then update the site.
4. Don't edit the final frames unless Jess asks.
5. Every push to `main` goes live. Show Jess a preview of visible changes and wait for her OK before pushing.

## Syncing

When Jess says "sync":

1. Read the final frames and compare them with `notes/figma-snapshot.txt`, which records Figma at the last sync. Also run `git log` for changes made to the code since then.
2. List what changed. Point out detached styles, colors that aren't variables, and anything that looks accidental.
3. After her OK, save a named version in Figma, update the code, and re-export only the images that changed (WebP, at 1x and `-2x`).
4. Check the pages at 1440, 820 and 390 wide.
5. Preview, get her OK, update `notes/figma-snapshot.txt` and the log below, then push.

The snapshot lists each visible layer with its Figma ID, style, color, size and text. Changes inside a product image only show up there as a new layer count or size, so also compare image renders.

## Known differences

- The hero animates on the site: the cursor drags the last two lines into place, then the blue word cycles. Figma shows one still moment, with the alignment guide on. On the site the guide fades out.
- There are no phone frames in Figma.
- The product images are exported from Figma as pictures. The process diagram in the Studio case study is built in HTML.

## Sync log

- 2026-12-21: First sync point. Filler hidden in Home / System, and column lines added to its hero to match the site.
