# Vincent Mokua · Full-stack engineering portfolio

[Live portfolio](https://mokuavincent.co.ke/) · [Engineering](https://mokuavincent.co.ke/engineering/) · [Download CV](https://mokuavincent.co.ke/assets/docs/Vincent_Mokua_CV.pdf) · [Get in touch](https://mokuavincent.co.ke/contact/)

I built this site to show how my software works through tasks people recognise. Visitors can follow a repair in [NyumbaSync](https://mokuavincent.co.ke/work/nyumbasync/), price a safari with [Elite Tours](https://mokuavincent.co.ke/work/elite-tours/) or choose a portion in [Elite Butchery](https://mokuavincent.co.ke/work/elite-butchery/).

![Vincent Mokua’s portfolio with the VM mark and Nairobi software engineering introduction](assets/img/share.jpg)

## Explore the implementation

- [Python generator](tools/build.py) turns [source templates](src/) into static pages served by GitHub Pages.
- [Browser scripts](assets/js/) handle interactions, motion and theme preferences.
- [SEO checks](tools/check_seo.py) validate the generated pages and sitemap. Run `python3 tools/check_seo.py` after a build.
- [Daily indexing workflow](.github/workflows/indexing.yml) checks search visibility. Its Bing count covers the site as a whole. Individual URLs need confirmation in Bing Webmaster Tools.

## Site structure

Plain HTML, CSS and JavaScript. No libraries and no tracking service. Thirteen pages and a redirect from `/work/` to `/#selected`.

Headings are set in Lora, text in DM Sans, small labels in DM Mono, all from Google Fonts. The page shows at once in a stand-in font and never waits for them.

## Change something

1. Edit the words in `src/`, or the services and case studies in `tools/build.py`.
2. Write the pages again, with the address enquiries should go to:

       CONTACT_EMAIL='your address' python3 tools/build.py

3. Look at them: `python3 -m http.server 4173`, then open http://localhost:4173

Never edit `index.html` or the other finished pages by hand: the next run overwrites them.

**Without `CONTACT_EMAIL` the script makes a preview only.** Every form and email link then carries `placeholder@example.com`, so no enquiry would arrive. Do not publish those pages. To check, search `index.html` for `placeholder`.

## Where things are

- `src/`: one file per page (`home`, `about`, `contact`, `work`, `engineering`, `privacy`), and `src/parts/` for what several pages share: header, footer, form, prices and questions, process. The homepage and contact page share `src/parts/contact.html` and its form.
- `tools/build.py`: the four services, the four case studies, every page's title and description, and the sitemap
- `assets/css/site.css`: colours and layout. The colours are at the top
- `assets/js/site.js`: header, menu, both forms, the Nairobi clock
- `assets/js/motion.js`: what moves, and when. Words are never hidden or faded while they wait, so the page reads the same however fast it is scrolled
- `assets/js/trip.js` draws the four animated project steps when the section approaches the viewport. The matching stills in `src/parts/process.html` remain available with reduced motion or without WebGL2.
- `assets/js/demos.js`: the order, trip and repair people can try, and the checks on the recruiters' page. The order is on the first page too. The prices are copies of the live sites' on 28 December 2026
- `assets/js/wall.js`: the moving background of the first screen, a wall of steel pins that pushes itself into the VM, an elephant, a kitchen scale and a dripping tap. Drawn live with WebGL2; the shapes are in `SHAPES`. Where it can't run, or when someone asks their device for less movement, a still picture (`hall.webp`, `hall-tall.webp`) or a still wall shows instead
- `assets/js/mark.js`, `flask.js`: the former steel animation (unused) and the WebGL flask. The footer uses the shared SVG beside the name.
- `assets/film/`: the short films, an `.mp4` each and a `.webp` that shows until it plays. Each plays once, and again when a mouse points at it
- `assets/img/`: pictures of the live sites. `-1` to `-3` are whole pages. `-t1` to `-t3` show the task a case study talks about, and `-m1` to `-m3` the same on a phone. `-s` are small copies. `royal-path-1` and `-2` start the parent's path. `before` and `after` are the two halves of Before and after. `share.jpg` is what people see when the link is shared
- Load times are the middle value of five loads each on 27 December 2026, in Chrome at phone size, 9 Mbps down, 60 ms delay. Before and after compares the first version of this site with this one at 390 × 844. Measure again before changing either

People whose device is set to reduce motion get the same pages, still. Without JavaScript everything is visible, and the form shows all its questions at once.

The VM logo is one outline, written in four places: the `#vm` symbol in `src/parts/icons.html`, `assets/img/icon.svg`, and `EDGE` in both `mark.js` and `wall.js`.

"Discuss a new website" and its like tick a choice in the form. Their `need` in `tools/build.py` must match that choice's `value` exactly.

## Keep it current

- CV downloads use `assets/docs/Vincent_Mokua_CV.pdf`. Replace this public PDF and rebuild. The file size updates automatically. Check the page count in `src/parts/cv.html` when replacing it.
- Auto follows the device colour scheme. The header saves a visitor’s selection under `theme` in local storage. The process animation and portrait keep their navy backgrounds in both themes.

- Availability: search `src/` for `id="slots"`. Change the sentence and the `data-until` date together. After that date the page says it is open to new projects by itself.
- Phone number: search `src/` and `tools/` for `tel:`.
- Booking: "Schedule a discovery call" opens https://cal.com/vincentmokua/30min. Hours are changed inside Cal.com. Calls are on Zoom.
- Counting: `track()` in `site.js` names what people do (a call, a WhatsApp tap, a sent form) without their details. Nothing leaves the browser until a statistics service is added.

## Turn on email (once, after the site is live)

1. Sign in at https://formspree.io and create a form. The inbox it sends to is chosen there, not in this project.
2. Put the address it gives, like `https://formspree.io/f/abcdwxyz`, in `FORM` in `tools/build.py`, and write the pages again. Both forms use it. The address is public, not a password. The email's subject names the sender and what they need (`titled` in `site.js`), so Gmail doesn't stack enquiries in one conversation.
3. Send yourself a message through the live form. It should arrive within a minute or so.

If a message can't be sent, visitors read that, with WhatsApp and email links that already hold their answers, so nothing is lost.

## Where it lives

https://mokuavincent.co.ke, published by GitHub Pages from the `main` branch: every push updates it.

- The domain is registered at HOSTAFRICA. Its DNS has four `A` records for `@` (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and a `CNAME` for `www` pointing to `vinniemoks.github.io`.
- Keep the `CNAME` file in this folder. Without it GitHub forgets the domain.
