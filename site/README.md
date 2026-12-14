# Fort Worth Heat & Air: static site

Plain HTML/CSS. There's no React and no build step. Upload this folder to any static host (Netlify picks up `_redirects` and `404.html` automatically).

```
index.html              home page
ac-repair/index.html    → /ac-repair   (every page is a folder with an index.html)
404.html                not-found page
css/styles.css          all styling (compiled from the old Tailwind setup)
js/site.js              small plain-JS file: booking popup, carousels, tabs,
                        countdown, payment calculator, EmailJS forms
assets/                 images + hero video
```

**Editing:** change text directly in the page's `index.html`. Styling uses the same class names as before (e.g. `bg-[#003049]`, `text-lg`).
`css/styles.css` only contains classes the site already uses. If you add a class that doesn't appear anywhere on the site yet,
add a rule for it at the bottom of `css/styles.css`.

**Preview locally:** links start with `/`, so open the pages through a small server rather than double-clicking the files:
`cd site && python3 -m http.server 8000` → http://localhost:8000
