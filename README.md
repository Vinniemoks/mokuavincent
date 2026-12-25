# Vincent Mokua: personal site

Plain HTML, CSS and JavaScript. No build step, no libraries, no tracking.

## Run it

    python3 -m http.server 4173

Then open http://localhost:4173

## Where things are

- `index.html`: all the words, links and project details
- `assets/css/site.css`: colours and layout
- `assets/js/site.js`: scroll choreography, the name, the contact form
- `assets/js/lab.js`: the dye and the grain shapes (WebGL)
- `assets/img/`: snapshots of the live sites. `-1` to `-3` are desktop, `-m1` to `-m3` are phone, `-s` are small copies

## Turn on email (once, after the site is live)

1. Open the live site and send yourself a message through the form.
2. FormSubmit emails mokua.vinny@gmail.com a confirmation link. Click it (check spam).
3. Send a second message. It should arrive in the inbox.

Until step 2 is done, visitors see "That didn't go through" with email and WhatsApp links that already hold their message, so nothing is lost.

## Moving to mokuavincent.co.ke

The site is published by GitHub Pages from the `main` branch: every push updates it.

1. Register the domain.
2. At the registrar, add four `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`. Add a `CNAME` for `www` pointing to `vinniemoks.github.io`.
3. Once the domain resolves, set it under Settings > Pages > Custom domain, then turn on Enforce HTTPS. Not before: GitHub redirects the old address to the domain straight away.
4. In `index.html`, change `og:url` and `og:image` to the new address.
5. Send a test message through the form again. FormSubmit may ask to confirm the new address.
