# Laurier CS Webring

A webring for Computer Science students and alumni at Wilfrid Laurier University in Ontario, Canada.

This repository contains the static site for the directory, the navigation widget assets, and the inline site list that powers the ring.

## What is this?

The site lists Laurier CS people with personal websites and supports simple webring navigation:

- `/#https://your-site.com?nav=prev`
- `/#https://your-site.com`
- `/#https://your-site.com?nav=next`

It also includes a searchable directory and a small visual graph of the ring.

## Adding a site

There is no public GitHub workflow wired up yet, so for now sites are added by editing the repo directly.

Open [index.html](/home/maruf/labs/uwatering/index.html) and update the `webringData.sites` array near the top of the file:

```js
const webringData = {
  sites: [
    {
      name: "Your Name",
      website: "https://your-website.com",
      year: 2027,
    },
  ],
};
```

Rules:

- Add new entries above the `ADD YOUR SITE ABOVE` comment.
- Use your canonical homepage URL for `website`.
- Keep `year` numeric.
- Keep the array valid JavaScript.

## Widget

The widget pattern is:

`←` `icon` `→`

Replace `BASE` with the deployed site URL once you have one. For local testing, you can use something like `http://localhost:8000`.

### HTML

```html
<div style="display: flex; align-items: center; gap: 8px;">
  <a href="BASE/#https://your-website.com?nav=prev">←</a>
  <a href="BASE/#https://your-website.com" target="_blank" rel="noopener noreferrer">
    <img
      src="./icon.black.svg"
      alt="Laurier CS Webring"
      style="width: 24px; height: auto; opacity: 0.9;"
    />
  </a>
  <a href="BASE/#https://your-website.com?nav=next">→</a>
</div>
```

### JSX

```jsx
<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
  <a href="BASE/#https://your-website.com?nav=prev">←</a>
  <a href="BASE/#https://your-website.com" target="_blank" rel="noopener noreferrer">
    <img
      src="./icon.black.svg"
      alt="Laurier CS Webring"
      style={{ width: "24px", height: "auto", opacity: 0.9 }}
    />
  </a>
  <a href="BASE/#https://your-website.com?nav=next">→</a>
</div>
```

If you want to host the icon yourself, copy one of these Laurier-based files from the repo:

- [icon.black.svg](/home/maruf/labs/uwatering/icon.black.svg)
- [icon.white.svg](/home/maruf/labs/uwatering/icon.white.svg)
- [icon.red.svg](/home/maruf/labs/uwatering/icon.red.svg)
- [webAssets/wlu-icon.svg](/home/maruf/labs/uwatering/webAssets/wlu-icon.svg)

The monochrome `icon.*.svg` files are Golden Hawk variants, not the old Waterloo lion anymore.

For a typed React version of the mark, see [icon.custom.tsx](/home/maruf/labs/uwatering/icon.custom.tsx).

## Local preview

Serve the repository root as a static site:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000/
```

If you change Tailwind source styles, rebuild the generated CSS:

```bash
npx tailwindcss -i ./css/input.css -o ./css/output.css
```

## Project structure

- [index.html](/home/maruf/labs/uwatering/index.html): page markup and the inline `webringData` list
- [javascript/script.js](/home/maruf/labs/uwatering/javascript/script.js): search, list rendering, and ring navigation
- [javascript/d3-ring-chart.js](/home/maruf/labs/uwatering/javascript/d3-ring-chart.js): ring visualization
- [css/input.css](/home/maruf/labs/uwatering/css/input.css): Tailwind source styles
- [css/output.css](/home/maruf/labs/uwatering/css/output.css): built stylesheet

## Who can join?

Current intent:

- Laurier Computer Science students
- Laurier CS alumni
- Adjacent Laurier CS paths such as double degrees, minors, and similar programs

If you are not part of that community, this repository is probably not the right ring for your site.

## Credits

Inspired by [XXIIVV Webring](https://webring.xxiivv.com/) and the broader webring community.

Until a public GitHub repo is added, treat this repository as the local source of truth.
