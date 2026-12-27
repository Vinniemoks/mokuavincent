# Vincent Mokua: personal site

Plain HTML, CSS and JavaScript. No build step, no libraries, no tracking.

Headings are set in Hedvig Letters Serif, everything else in Atkinson Hyperlegible Next.

## Run it

    python3 -m http.server 4173

Then open http://localhost:4173

## Where things are

- `index.html`: all the words, links and project details
- `assets/css/site.css`: colours and layout. The colours are at the top: `--deep` (navy), `--paper`, `--steel`. If you change `--deep` or `--pool`, change the four in-between blues in `.about` and `.sign` too
- `assets/js/site.js`: the header and its menu, the three-question form in Start Your Project and the Nairobi clock
- `assets/js/motion.js`: everything that moves: the opening, the hall on the first screen, the headings, My Services, My Portfolio, the headline in About that cracks and heals. The words never wait for it. The logo is drawn once per visit; a scroll, tap or key skips it
- `assets/js/mark.js`: the VM in steel, drawn live with WebGL2: standing in the hall between the four sites on the first screen, and on its own at the end of the page. The phrase that circles it is `say` in this file; if you change it, change the hidden copy under `<canvas id="hall">` in `index.html` too
- `assets/js/flask.js`: the glass flask in About, also WebGL2. Loaded only when someone scrolls near it
- `assets/js/trip.js`: the journey "From first call to launch", also WebGL2 and loaded only when near. The words are the seven `<li>` in `#process`; the seven steel things are the functions `phone()` to `rocket()`.
- `assets/js/gems.js`: the four stages in My Services, also WebGL2 and loaded only when near. Colours and timing are in `ACTS`, one entry per service
- `assets/js/values.js`: the white stage in My Values, made the same way. One spark sets off all three
- `assets/js/brief.js`: the parcel beside the form, made the same way. It shows what is ticked, writes the visitor's name on the label, and leaves when the message is sent. The order of its six things is the order of the first six choices in the form
- `assets/img/`: snapshots of the live sites. `-1` to `-3` are desktop, `-m1` to `-m3` are phone, `-s` are small copies. `hall.webp` and `hall-tall.webp` are still pictures of the first screen, shown when WebGL or JavaScript is off. `step-1` to `step-7` are the same for the journey, `service-` for My Services, `value-` for My Values, `brief.webp` for the form. `share.jpg` is what people see when the link is shared. `vm-steel.webp` is the logo in the header

A project in My Portfolio is one `<article class="case">`. Its `data-key` is the start of its picture names, `--tone` and `--lamp` are its background colours. The first screen shows the `-1-s` pictures of the four names listed in `hall()` in `motion.js`.

The VM logo is one outline, written in three places: the `#vm` symbol at the top of `index.html`, `assets/img/icon.svg`, and `EDGE` in `mark.js`.

People whose device is set to reduce motion get the same page, still. Without JavaScript everything is visible too, and the form shows all its questions at once. On a device too slow for the 3D, the still pictures take over (`Pace` in `motion.js`).

"I need this" under each service ticks a choice in the form. Its `data-need` must match that choice's `value` exactly.

## Keep it current

- Availability: search `index.html` for `id="slots"`. Change the sentence and the `data-until` date together. After that date the page says "Taking on new projects." by itself.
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
