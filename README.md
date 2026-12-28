# Vincent Mokua: personal site

Plain HTML, CSS and JavaScript. No libraries and no tracking service. Fourteen pages, written by one small script.

Headings are set in Lora, text in DM Sans, small labels in DM Mono, all from Google Fonts. The page shows at once in a stand-in font and never waits for them.

## Change something

1. Edit the words in `src/`, or the services and case studies in `tools/build.py`.
2. Write the pages again, with the address enquiries should go to:

       CONTACT_EMAIL='your address' python3 tools/build.py

3. Look at them: `python3 -m http.server 4173`, then open http://localhost:4173

Never edit `index.html` or the other finished pages by hand: the next run overwrites them.

**Without `CONTACT_EMAIL` the script makes a preview only.** Every form and email link then carries `placeholder@example.com`, so no enquiry would arrive. Do not publish those pages. To check, search `index.html` for `placeholder`.

## Where things are

- `src/`: one file per page (`home`, `about`, `contact`, `work`, `engineering`, `privacy`), and `src/parts/` for what several pages share: header, footer, form, prices and questions, process. `contact-top.html` is the same as `contact.html` with a larger heading: change both
- `tools/build.py`: the four services, the four case studies, every page's title and description, and the sitemap
- `assets/css/site.css`: colours and layout. The colours are at the top
- `assets/js/site.js`: header, menu, tabs, both forms, the Nairobi clock
- `assets/js/motion.js`: what moves, and when. Words never wait for it
- `assets/js/demos.js`: the order, trip and repair people can try, and the checks on the recruiters' page. The prices are copies of the live sites' on 28 December 2026
- `assets/js/mark.js`, `flask.js`, `trip.js`: the steel VM, the glass flask and the journey, drawn live with WebGL2. The flask and the journey load only when someone is near. The journey's words are the four `<li>` in `src/parts/process.html`, its four objects are the functions `talk()` to `rocket()`
- `assets/film/`: the short films, an `.mp4` each and a `.webp` that shows until it plays
- `assets/img/`: pictures of the live sites. `-1` to `-3` are desktop, `-m1` to `-m3` phone, `-s` small copies. `royal-path-1` to `-3` are the parent's path. `before` and `after` are the two halves of Before and after. `share.jpg` is what people see when the link is shared
- Load times are the middle value of five loads each on 27 December 2026, in Chrome at phone size, 9 Mbps down, 60 ms delay. Before and after compares the first version of this site with this one at 390 × 844. Measure again before changing either

People whose device is set to reduce motion get the same pages, still. Without JavaScript everything is visible, and the form shows all its questions at once.

The VM logo is one outline, written in three places: the `#vm` symbol in `src/parts/icons.html`, `assets/img/icon.svg`, and `EDGE` in `mark.js`.

"Discuss a new website" and its like tick a choice in the form. Their `need` in `tools/build.py` must match that choice's `value` exactly.

## Keep it current

- Availability: search `src/` for `id="slots"`. Change the sentence and the `data-until` date together. After that date the page says it is open to new projects by itself.
- Phone number: search `src/` and `tools/` for `tel:`.
- Booking: "Schedule a discovery call" opens https://cal.com/vincentmokua/30min. Hours are changed inside Cal.com. Calls are on Zoom.
- Counting: `track()` in `site.js` names what people do (a call, a WhatsApp tap, a sent form) without their details. Nothing leaves the browser until a statistics service is added.

## Turn on email (once, after the site is live)

1. Sign in at https://formspree.io and create a form. The inbox it sends to is chosen there, not in this project.
2. Put the address it gives, like `https://formspree.io/f/abcdwxyz`, in `FORM` in `tools/build.py`, and write the pages again. Both forms use it. The address is public, not a password.
3. Send yourself a message through the live form. It should arrive within a minute or so.

If a message can't be sent, visitors read that, with WhatsApp and email links that already hold their answers, so nothing is lost.

## Where it lives

https://mokuavincent.co.ke, published by GitHub Pages from the `main` branch: every push updates it.

- The domain is registered at HOSTAFRICA. Its DNS has four `A` records for `@` (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and a `CNAME` for `www` pointing to `vinniemoks.github.io`.
- Keep the `CNAME` file in this folder. Without it GitHub forgets the domain.
