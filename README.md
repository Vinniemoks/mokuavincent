# Vincent Mokua: personal site

Plain HTML, CSS and JavaScript. No build step, no libraries, no tracking.

## Run it

    python3 -m http.server 4173

Then open http://localhost:4173

## Where things are

- `index.html`: all the words, links and project details
- `assets/css/site.css`: colours and layout
- `assets/js/site.js`: scroll choreography, the name, the HTML/CSS/JavaScript/server button, the contact form
- `assets/js/lab.js`: the background colour, the glass flask, the drops and the lighting (WebGL2)
- `assets/js/things.js`: the coins, molecule, pen, book, scale, laptop and phone, drawn in code
- `assets/img/`: snapshots of the live sites. `-1` to `-3` are desktop, `-m1` to `-m3` are phone, `-s` are small copies

## Keep it current

- Availability: search `index.html` for `id="slots"`. Change the sentence and the `data-until` date together. After that date the page says "Taking on new projects." by itself.
- Booking link: when you have a Cal.com or Calendly page, put its address in the `id="book"` link in `index.html`, and delete the `$('#book').href` line in `assets/js/site.js`.

## Turn on email (once, after the site is live)

1. Open the live site and send yourself a message through the form.
2. FormSubmit emails mokua.vinny@gmail.com a confirmation link. Click it (check spam).
3. Send a second message. It should arrive in the inbox.

Until step 2 is done, visitors see "That didn't go through" with email and WhatsApp links that already hold their message, so nothing is lost.

## Where it lives

https://mokuavincent.co.ke, published by GitHub Pages from the `main` branch: every push updates it.

- The domain is registered at HOSTAFRICA. Its DNS has four `A` records for `@` (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and a `CNAME` for `www` pointing to `vinniemoks.github.io`.
- Keep the `CNAME` file in this folder. Without it GitHub forgets the domain.
