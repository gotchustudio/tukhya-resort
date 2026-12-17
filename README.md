# Tukhya Heritage Cottage website

Static site: HTML, CSS and vanilla JavaScript. No build step.

## Preview on your computer
    python3 -m http.server 8000      # then open http://localhost:8000

## Before launch
1. **`js/config.js`**: WhatsApp number, phone, email, address, map links, social links, prices.
   Until a WhatsApp number is set, enquiry buttons show the drafted message and send nothing.
2. **Domain**: replace `https://YOUR-DOMAIN.example` in all files:
   `grep -rl 'YOUR-DOMAIN.example' . | xargs sed -i 's#YOUR-DOMAIN.example#www.yourdomain.com#g'`
   (on macOS use `sed -i ''`).
3. **Photos**: stock photos are placeholders. Check each one, then replace with real ones (below).
4. **Nepali text**: have a fluent speaker proofread it.
5. **Status**: change "Planned" wording only when a facility is really operating.
6. **Structured data**: set `verified: true` only when name, address and phone are confirmed.

## Editing text
English is the text inside the element; Nepali is its `data-ne` attribute. Change both together:

    <h2 data-ne="नेपाली शीर्षक">English heading</h2>

`data-ne-alt`, `data-ne-aria` and `data-ne-content` do the same for alt text, labels and descriptions.
The header and footer are repeated in all ten pages, so use find-and-replace across files.
Add `?lang=ne` to any address to open it in Nepali. Search engines index the English text.

## Replacing images and video
    python3 tools/set-image.py suite path/to/photo.jpg
Slot names are in `assets/CREDITS.md`. The "Illustrative image" labels are `<figcaption>` elements;
remove them for real photographs, and update the footer disclaimer in each page.

Hero film: replace `assets/videos/hero-desktop.mp4` (16:9) and `hero-mobile.mp4` (9:16),
plus the matching `assets/images/hero-*-poster.jpg`. Keep videos silent, H.264, ideally under 3 MB.

## Deploy to GitHub Pages
1. Create a repository and upload the **contents** of this folder to the `main` branch
   (`index.html` must be at the top level). Include the hidden `.nojekyll` file.
2. Repository **Settings > Pages**: Source "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Under **Custom domain** enter `www.yourdomain.com` and save.

## Cloudflare DNS
| Type | Name | Value |
|---|---|---|
| CNAME | www | `YOUR-GITHUB-USERNAME.github.io` |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |

Set the records to **DNS only** (grey cloud) until GitHub has issued the certificate, then tick
**Enforce HTTPS** in GitHub. If you later turn the proxy on, set Cloudflare SSL/TLS to **Full (strict)**.
GitHub's current values: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site

The custom domain also matters for `404.html`, whose home link assumes the site is at the domain root.
