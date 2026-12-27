# Vincent Mokua: personal site

Plain HTML, CSS and JavaScript. No build step, no libraries, no tracking.

Headings are set in Hedvig Letters Serif, everything else in Atkinson Hyperlegible Next.

## Run it

    python3 -m http.server 4173

Then open http://localhost:4173

## Where things are

- `index.html`: all the words, links and project details
- `assets/css/site.css`: colours and layout. The colours are at the top: `--deep` (navy), `--paper`, `--steel`. If you change `--deep` or `--pool`, change the four in-between blues in `.about` and `.sign` too
- `assets/js/site.js`: the header and its menu, the tabs and arrows of My Portfolio, the before-and-after line, the story button, the three-question form with the brief beside it, and the Nairobi clock
- `assets/js/motion.js`: everything that moves: the opening, the crowd of pages on the first screen, the headings, the films in My Services and My Values, the pages that slide over each other in My Portfolio. The words never wait for it. The logo is drawn once per visit; a scroll, tap or key skips it
- `assets/js/mark.js`: the VM in steel, drawn live with WebGL2: on the first screen it stands in front of a crowd of plain grey web pages, some of which turn over into finished, colourful ones, and at the end of the page it stands on its own. Pages turn over near the mouse, and a tap or click sends colour through the crowd. Their colours are `PAIRS`, their three designs are `site()`, how many stand out at once is `stars` in `motion.js`
- `assets/js/flask.js`: the glass flask in About, also WebGL2. Loaded only when someone scrolls near it
- `assets/js/trip.js`: the journey "From first call to launch", also WebGL2 and loaded only when near. It plays by itself on one screen, and people can pause it or choose a step. The words are the seven `<li>` in `#process`; the seven steel things are the functions `phone()` to `rocket()`.
- Figures on the page: the load times in About and My Portfolio are medians of five loads each, taken on 27 December 2026 in Chrome at phone size, 9 Mbps down, 60 ms delay. The before-and-after table compares the first version of this site (commit `61ff17e`) with this one at 390 × 844. Measure again before changing them.
- `assets/img/`: snapshots of the live sites. `-1` to `-3` are desktop, `-m1` to `-m3` are phone, `-s` are small copies. `hall.webp` and `hall-tall.webp` are still pictures of the first screen, shown when WebGL or JavaScript is off. `step-1` to `step-7` are the same for the journey. `before` and `after` are the two pictures in Before and after (`-m` for phones). `share.jpg` is what people see when the link is shared. `vm-steel.webp` is the logo in the header

The line icons are `<symbol>`s at the top of `index.html`. The seven films in My Services and My Values are in `assets/film`: an `.mp4` each, and a `.webp` of its first frame that shows until the film plays, or instead of it.

A project in My Portfolio is one `<article class="case">`. Its `data-key` is the start of its picture names, `--tone` and `--lamp` are its background colours. The tabs are made from the projects' names, so a new `<article>` gets its own.

The VM logo is one outline, written in three places: the `#vm` symbol at the top of `index.html`, `assets/img/icon.svg`, and `EDGE` in `mark.js`.

People whose device is set to reduce motion get the same page, still. Without JavaScript everything is visible too, and the form shows all its questions at once. On a device too slow for the 3D, the still pictures take over (`Pace` in `motion.js`).

"I need this" under each service ticks a choice in the form. Its `data-need` must match that choice's `value` exactly.

## Keep it current

- Starting prices: search `index.html` for `class="price"`. Each service has one, switched off with `<!--` and `-->`. Put the price in and take those marks away, and it appears under the service.
- Results: each project has a Problem, a Solution and a Result (`class="psr"`). Replace a Result with a number as soon as the client can give one.
- Availability: search `index.html` for `id="slots"`. Change the sentence and the `data-until` date together. After that date the page says "Taking on new projects." by itself.
- Call buttons: the phone in the header, "Call me now" on the first screen and in Contact Me all dial +254 724 093 238. The number is in `index.html`, search for `tel:`. Between 9 pm and 8 am in Nairobi the button says "Call me" without "now" (`tickClock` in `site.js`).
- Booking link: "Book a call" opens https://cal.com/vincentmokua/30min. Call hours are changed inside Cal.com, not here.

## Turn on email (once, after the site is live)

1. Open the live site and send yourself a message through the form.
2. FormSubmit emails mokua.vinny@gmail.com a confirmation link. Click it (check spam).
3. Send a second message. It should arrive in the inbox.

Until step 2 is done, visitors see "That didn't go through" with email and WhatsApp links that already hold their message, so nothing is lost.

## Where it lives

https://mokuavincent.co.ke, published by GitHub Pages from the `main` branch: every push updates it.

- The domain is registered at HOSTAFRICA. Its DNS has four `A` records for `@` (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and a `CNAME` for `www` pointing to `vinniemoks.github.io`.
- Keep the `CNAME` file in this folder. Without it GitHub forgets the domain.
