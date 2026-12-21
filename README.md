# renanjordano.com

Plain HTML, CSS and a little JavaScript. No framework, no build step: open `index.html` in a browser and it works.

## What each file does

| File | What it is |
|---|---|
| `index.html` | Home page: hero, selected work, experience, expertise, about, how I work, contact. |
| `work/remote-support-access.html` | Case study 01, Remote support access by region. |
| `work/oauth-integrations.html` | Case study 02, OAuth 2.0 for integrations. |
| `work/user-unification.html` | Case study 03, One person, one card. |
| `work/_template.html` | A blank case study. Copy it to start a new one. |
| `about.html` | About page. |
| `ai.html` | How I work with AI. |
| `css/style.css` | Every style on the site, in numbered sections: fonts, colours, layout, header, home, case study, footer, motion. |
| `js/main.js` | Theme toggle, contact menu, intro, scroll reveal, chapter highlight. The site works without it. |
| `fonts/` | Inter Tight, hosted with the site so no request goes to Google. Licence in `OFL.txt`. |
| `img/` | Portrait and favicon. Put case study screenshots here too. |

## Common edits

**Change text.** Open the page and edit the words between the tags. Every gap is marked `[NEEDS: ...]` or `[CHECK: ...]`; search for those.

**Add a screenshot.** Export it at 1600 px wide or more as `.webp` or `.jpg`, put it in `img/`, then replace a placeholder like this:

```html
<div class="ph" role="img" aria-label="..." style="aspect-ratio:4 / 3">[NEEDS: screen]</div>
```

with:

```html
<img src="../img/tara-settings.webp" alt="Describe what the screen shows" width="1600" height="1200" loading="lazy" style="border-radius:16px">
```

In the stacked screens on a card or case study header, put the image inside the `shot` box: `<div class="shot s1"><img src="..." alt=""></div>`.

**Change a colour.** All colours are custom properties at the top of `css/style.css` (section 2). Dark is the default; the light values sit under `[data-theme="light"]`.

**Add a case study.**
1. Copy `work/_template.html` to `work/your-project.html`.
2. Replace the `[NEEDS: ...]` text. Pick a colour class for the header band: `c1` red, `c2` magenta, `c3` green.
3. Add a card on `index.html` inside `<div class="cards">`, copying one of the existing `<a class="card ...">` blocks.
4. Update the "Next case study" link at the bottom of the previous case study.

## Publishing

Any static host works, because these are plain files. Two simple options:

- **Netlify**: drag this folder onto app.netlify.com/drop, then add the custom domain renanjordano.com in Site settings › Domain management and update the DNS where the domain is registered.
- **GitHub Pages**: push this folder to a repository, turn on Pages in Settings › Pages, then add the custom domain.

renanjordano.com currently points at Squarespace. Moving it means changing the DNS records, so do that only when the new site is ready to replace the old one.

## Before going live

The site still has many `[NEEDS: ...]` placeholders. Fill or remove them first: a public page with visible placeholders hurts more than it helps.
