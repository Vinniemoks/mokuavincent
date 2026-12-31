#!/usr/bin/env python3
"""Puts the pages of the website together.

    CONTACT_EMAIL=<the address enquiries go to> python3 tools/build.py

The words live in src/, the services and case studies below. Every page gets the same header,
footer and form from src/parts/. The finished pages are written where GitHub Pages expects them,
so run this after a change, then commit both. No libraries needed.

Without CONTACT_EMAIL the pages carry a placeholder address: fine for a look on this computer,
not for publishing, because no enquiry would arrive."""
import html, json, os, re
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
SRC, SITE = ROOT / 'src', 'https://mokuavincent.co.ke'
MAIL = os.environ.get('CONTACT_EMAIL', '').strip() or 'placeholder@example.com'
FORM = 'https://formspree.io/f/moewrvkw'  # where both forms send: the address Formspree gives. It is public, not a password. The inbox is chosen at formspree.io
# Only change the baseline for a site-wide redesign. Record later edits by route.
REDESIGN_DATE = '2026-12-31'
PAGE_UPDATES = {}
ASSET_VERSION = '2026-12-30-6'
CV = '/assets/docs/Vincent_Mokua_CV.pdf'
LINKEDIN = 'https://www.linkedin.com/in/vincent-mokua-31a039197/'
CV_SIZE = str(round((ROOT / CV[1:]).stat().st_size / 1000))
VERIFICATION = '''<meta name="google-site-verification" content="zuJbmI7hfuqVFgtShbikrjbwVnnTgc9etT2wSSi-iLs">
<meta name="msvalidate.01" content="4F176BB2D5A0629577063E57B421B300">
'''
FONTS = 'https://fonts.googleapis.com/css2?family=DM+Mono&amp;family=DM+Sans:opsz,wght@9..40,400..700&amp;family=Lora:wght@400..700&amp;display=swap'

# need: the choice this service ticks in the form. It must match a value in src/parts/form.html exactly
SERVICES = [
    dict(slug='web-design', need='A new website', film='new', name='A new business website', short='New website', brief='Show what you offer, answer the usual questions and make it easy to enquire.', page='Business Website Design in Nairobi',
         alt='A silver laptop, open on a finished website for a lake house.',
         text='Do customers keep calling to ask what you offer? I’ll organise your services, answer common questions and give visitors a clear way to enquire.',
         button='Discuss a new website',
         h1='A website that answers before customers call',
         desc='Business website design in Nairobi and remotely. Clear services, answers to common questions and an easy way for visitors to enquire.',
         scope=[('Content editing', 'Change words, prices and pictures yourself.'), ('Responsive design', 'Easy to read and use on phones, tablets and computers.'), ('Enquiry forms', 'Questions that give you what you need to reply.'), ('Search setup', 'Page titles, descriptions and a sitemap, so search engines can read the site.')],
         proof='royal-home-school'),
    dict(slug='website-redesign', need='A website redesign', film='revamp', name='A website redesign', short='Website redesign', brief='Find the step where visitors give up, then fix it.', page='Website Redesign in Nairobi, Kenya',
         alt='A slim screen on a turning stage, showing a clean new website for a house by the sea.',
         text='Are visitors leaving before they get in touch? I’ll review the journey from landing page to enquiry, then redesign the steps that get in the way.',
         button='Improve my website',
         h1='Find where visitors leave, then fix that step',
         desc='Website redesign and usability reviews. I follow the journey from landing page to enquiry, then redesign the steps that get in the way.',
         scope=[('Usability review', 'I try the main journeys and write down where people get stuck.'), ('New page layouts', 'Redesigned around the action you want visitors to take.'), ('Content migration', 'Your useful pages and pictures move across.'), ('Redirects', 'Old links keep working, so you don’t lose visitors.')],
         proof=None),
    dict(slug='ecommerce', need='An online store', film='shop', name='An online store', short='Online store', brief='Customers choose products and quantities, so each order reaches you complete.', page='E-commerce Development in Kenya',
         alt='A speckled cup above an open gift box, beside a phone showing the same cup for sale.',
         text='Are orders buried in messages? I’ll build a catalogue and checkout that let customers select products and confirm quantities before they contact your team.',
         button='Build my online store',
         h1='Orders that arrive complete',
         desc='E-commerce development in Kenya. A catalogue and checkout where customers choose products and confirm quantities before they contact you.',
         scope=[('Weight-based prices', 'Sell by the kilo, the piece or the size.'), ('WhatsApp orders', 'An itemised order lands in the chat you already use.'), ('Inventory', 'Mark what’s in stock, so nobody orders what you don’t have.'), ('Payment integration', 'Included once we confirm the provider and what it needs from you.')],
         proof='elite-butchery'),
    dict(slug='custom-software', need='Custom software', film='app', name='Custom software and automation', short='Software engineering', brief='Build a platform for bookings, payments or internal operations.', page='Custom Software Development in Kenya',
         alt='A tablet of weekly bookings, with a glass column standing up from each day.',
         text='Does your team copy the same details between chats and spreadsheets? I’ll map the workflow and build a shared system for the steps that take the most time.',
         button='Discuss software',
         h1='One system in place of chats and spreadsheets',
         desc='Custom software and automation for teams that copy the same details between chats and spreadsheets. Dashboards, bookings, reports and integrations.',
         scope=[('Dashboards', 'What needs attention today, on one screen.'), ('Permissions', 'Each person sees and changes only what their job needs.'), ('Bookings and reporting', 'Entered once, then counted for you.'), ('Testing', 'Automated checks for important workflows.')],
         proof='nyumbasync'),
]

CASES = [
    dict(slug='elite-tours', topic='Safari Trip Planner', name='Elite Tours', site='elitetours.co.ke', need='Custom software', tone='#1c1130', lamp='#8c4436', demo='trip',
         h='What would this safari cost for three people?', pick='Travellers choose experiences, change the group size and see the estimate update.', go='Price a safari', face='tours-t2', facealt='The trip planner on Elite Tours: the Maasai Mara safari for three travellers comes to KSh 45,000.',
         why='Travellers need an estimate before they ask about availability. I built a trip planner that combines experiences, group size and currency in a single quote request.',
         how='Choose a safari and change the traveller count to see the estimate update. When the plan looks right, share the itinerary by WhatsApp or email.',
         tryit='Two travellers on the Maasai Mara safari come to KSh 30,000. Add a third.', source='Prices from elitetours.co.ke on 28 December 2026. The live planner has today’s.',
         built=['Ten experiences and transfers, each priced per person or per trip', 'Prices in shillings or US dollars', 'A map that draws the route as places are added', 'An itinerary that opens in WhatsApp or email, ready to send'],
         made='JavaScript and Node.js', speed='0.7', desc='How Elite Tours lets travellers price a Kenyan safari for their group before they send an enquiry.',
         shots=[('tours-1', 'The Elite Tours homepage'), ('tours-2', 'An experience, with its price per person')]),
    dict(slug='elite-butchery', topic='Online Ordering by Weight', name='Elite Butchery', site='elitebutchery.co.ke', need='An online store', tone='#24080d', lamp='#77202c', demo='cart',
         h='Ordering fresh meat by weight', pick='Shoppers choose a cut, set a weight and see the exact price before they order.', go='Try the cart', face='butchery-t1', facealt='Elite Butchery: half a kilo of beef blade on the scale comes to KSh 450.',
         why='A customer buying half a kilo needs the price for that portion. I built a catalogue where shoppers can choose a cut, set a quantity and review an itemised order.',
         how='The cart calculates the total and prepares the order for WhatsApp. If the shop changes its price per kilo, the basket recalculates every portion. The shop can confirm delivery and payment directly with the customer.',
         tryit='Half a kilo of beef at KSh 850 per kg comes to KSh 425. Change the weight.', source='Prices from elitebutchery.co.ke on 28 December 2026. The live shop has today’s.',
         built=['A catalogue priced per kilo, with half-kilo steps', 'An itemised cart that opens in WhatsApp', 'An admin page where prices and stock change from a phone', 'Delivery areas, each with its own fee'],
         made='JavaScript and Supabase', speed='1.4', desc='How Elite Butchery lets shoppers order meat by weight, see the exact price and send an itemised order on WhatsApp.',
         shots=[('butchery-1', 'The Elite Butchery homepage'), ('butchery-3', 'Know your cut on Elite Butchery')]),
    dict(slug='royal-home-school', topic='WordPress Tuition Website', name='Royal Home School', site='royalhomeschool.co.ke', need='A new website', tone='#0a1b3b', lamp='#1d4a8f', demo=None,
         h='From comparing courses to requesting an assessment', pick='Parents compare four programme groups and request a free assessment.', go='View the form', face='royal-1', facealt='The Royal Home School homepage, with a button to book a free assessment.',
         why='Parents looking for tuition need to know which programmes fit their child and what happens next. I built a WordPress site that brings courses, exam boards and assessment enquiries together.',
         how='Parents can explore four programme groups and open the free assessment form from the homepage. Returning families can use the links to the learning and parent portals.',
         tryit='', source='',
         built=['Four programme groups, from primary school to university admission', 'A free assessment form, one tap from the homepage', 'Links to the parent portal and the online classroom', 'Pages the school can edit in WordPress'],
         made='WordPress, with a custom design', speed='1.9', desc='How Royal Home School helps parents in Nairobi compare tuition programmes and request a free assessment.',
         shots=[('royal-2', 'The four programme groups on Royal Home School'), ('royal-3', 'What happens after a free assessment')]),
    dict(slug='nyumbasync', topic='Property Search and Management in Kenya', name='NyumbaSync', site='nyumbasync.co.ke', need='Custom software', tone='#05244f', lamp='#0d63c4', demo='repair',
         h='NyumbaSync', pick='Find a rental home and manage the tenancy in one platform.', go='Explore the platform', face='nyumba-1', facealt='NyumbaSync’s property management platform with a link to homes to rent.',
         why='A rental search is only the beginning. I built NyumbaSync so house hunters can find a home, agents can arrange viewings and property teams can manage the lease, rent and repairs across a portfolio.',
         how='The same unit means different things to different people. A house hunter needs the location and asking rent. A tenant needs a private ledger. A landlord needs the whole building’s performance. I designed separate views and enforced access rules on the server.',
         tryit='A tenant reports a leak in D4. Switch to the manager to assign the work, then check what another tenant can see.', source='This demo uses sample records. The live management tools require an account.',
         built=['Search rentals by location, budget, type and bedroom count', 'Track enquiries, viewings and offers through the agent’s pipeline', 'Manage leases, M-Pesa and card payments, receipts and balances', 'Monitor vacancies, collections and open repairs across properties', 'Route jobs to service providers and track completion', 'Over 500 automated tests across NyumbaSync'],
         made='React, React Native, Electron, Node.js and MongoDB', speed='2.3', desc='Explore NyumbaSync, a Kenyan platform for rental search, property management, leases, M-Pesa payments and maintenance across web, mobile and desktop.',
         shots=[]),
]
# The homepage, metadata and next/previous links use the same project order.
CASES.sort(key=lambda item: item['slug'] != 'nyumbasync')
BY = {c['slug']: c for c in CASES}
SPEED_NOTE = 'Middle value of five loads on 27 December 2026, in Chrome at phone size, on a simulated 9 Mbps mobile connection.'


def ask(need):  # the form, with this service already chosen
    return f'/contact/?need={quote(need)}#start'


def shot(name, alt, sizes, lazy=True):
    load = ' loading="lazy"' if lazy else ''
    return (f'<img src="/assets/img/{name}.webp" srcset="/assets/img/{name}-s.webp 800w, /assets/img/{name}.webp 1600w" sizes="{sizes}" '
            f'width="1600" height="1000"{load} alt="{alt}">')


def tile(s):
    if s['slug'] == 'website-redesign':  # his own site, before and after: nothing shows a redesign better
        pic = ('<div class="film split-pic"><img src="/assets/img/before.webp" width="1440" height="796" loading="lazy" alt="Original homepage with Vincent Mokua’s name on a blue background.">'
               '<img src="/assets/img/after.webp" width="1440" height="796" loading="lazy" alt="Redesigned homepage with a project enquiry button and links to case studies."></div>')
    else:
        pic = f'<div class="film" data-film="{s["film"]}"><img src="/assets/film/{s["film"]}.webp" width="720" height="540" loading="lazy" alt="{s["alt"]}"></div>'
    return f'''    <li class="tile">
      {pic}
      <div class="say"><h3><a href="/services/{s['slug']}/">{s['short']}</a></h3><p>{s['brief']}</p>
      <a class="need" href="{ask(s['need'])}">{s['button']}</a></div>
    </li>
'''


def try_link(c, look):  # the example on the case page, before anyone is sent to the live site
    return f'<a class="{look}" href="/work/{c["slug"]}/#try" data-try="{c["slug"]}">{c["go"]}</a>'


def case(c):
    url = f'/work/{c["slug"]}/'
    image = shot(c['face'], c['facealt'], '(max-width: 639px) 90vw, (max-width: 1140px) 44vw, 22vw')
    return f'''    <li>
      <a class="project" href="{url}">{image}<h3>{c['name']}</h3></a>
      <p>{c['pick']}</p>
      <div class="project-links">{try_link(c, 'need')}<a href="{url}">Read case study<span class="heard"> for {c['name']}</span></a></div>
    </li>
'''


def service_page(s):
    if s['proof']:
        c = BY[s['proof']]
        proof = f'''<section class="tint">
  <div class="beside">
    <a href="/work/{c['slug']}/">{shot(c['face'], c['facealt'], '(max-width: 960px) 90vw, 50vw')}</a>
    <div><p class="kind">{c['name']}</p><h2>{c['h']}</h2><p>{c['why']}</p><a class="need" href="/work/{c['slug']}/">Read the case study</a></div>
  </div>
</section>
'''
    else:
        proof = '{{> before-after}}\n'
    more = items = ''
    if s['slug'] == 'custom-software':
        more = '<p class="fine">Pricing a trip or a job is software too: see <a href="/work/elite-tours/">Elite Tours</a>.</p>'
        items = """      <div id="mobile"><dt>Mobile applications</dt><dd>React Native apps for Android that share accounts and data with your web platform.</dd></div>
      <div id="integrations"><dt>APIs and integrations</dt><dd>Connect M-Pesa payments, notifications and your existing systems through documented APIs.</dd></div>
      <div id="product"><dt>Product development</dt><dd>Test a prototype with users, build a first release and plan the next changes around their feedback.</dd></div>
"""
    items += ''.join(f'      <div><dt>{a}</dt><dd>{b}</dd></div>\n' for a, b in s['scope'])
    return f'''<section class="top split dark">
  <div>
    <p class="role">{s['name']}</p>
    <h1>{s['h1']}</h1>
    <p class="lead">{s['text']}</p>
    <div class="act"><a class="btn book" href="{ask(s['need'])}">{s['button']}</a> <a class="quick" href="https://wa.me/254724093238" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg> WhatsApp</a></div>
  </div>
  <div class="film" data-film="{s['film']}"><img src="/assets/film/{s['film']}.webp" width="720" height="540" alt="{s['alt']}"></div>
</section>

<section class="plain">
  <div class="halves">
    <div><h2>What we can include</h2><p class="lead">We choose what you need and write it into the scope, with the price, before I start.</p>{more}</div>
    <dl class="scope">
{items}    </dl>
  </div>
</section>

{proof}
{{{{> process}}}}
{{{{> talk}}}}
'''


def case_page(c):
    built = ''.join(f'<li>{b}</li>' for b in c['built'])
    if c['demo']:
        demo = f'''<section class="tint" id="try">
  <div class="halves trial">
    <div><h2>Try it here</h2><p class="lead">{c['tryit']}</p></div>
    <div class="demo" data-demo="{c['demo']}"></div>
    <div class="after"><p class="fine">{c['source']}</p><a class="need" href="https://{c['site']}/" target="_blank" rel="noopener" data-live="{c['slug']}">Then see it live at {c['site']}</a></div>
  </div>
</section>
'''
    else:
        demo = '''<section class="tint" id="try">
  <h2>The assessment journey</h2>
  <ol class="path">
    <li><img src="/assets/img/royal-path-1.webp" width="1280" height="800" loading="lazy" alt="The Royal Home School homepage, with a button to book a free assessment."><h3>Arrive</h3><p>The homepage names the exams and offers a free assessment.</p></li>
    <li><img src="/assets/img/royal-path-2.webp" width="1280" height="800" loading="lazy" alt="The four programme groups on the homepage."><h3>Compare</h3><p>Four programme groups run from primary school to university admission.</p></li>
    <li><img src="/assets/img/royal-t2.webp" width="1600" height="1000" loading="lazy" alt="The free assessment form, filled in with made-up details: a parent’s name and number, Year 10 IGCSE, and help with Maths and Physics."><h3>Request</h3><p>A sample request, with made-up details. The school calls to arrange the rest.</p></li>
  </ol>
  <a class="need" href="https://royalhomeschool.co.ke/" target="_blank" rel="noopener" data-live="royal-home-school">Then see it live at royalhomeschool.co.ke</a>
</section>
'''
    shots = ''.join(f'<figure>{shot(n, a, "(max-width: 820px) 90vw, 44vw")}<figcaption>{a}</figcaption></figure>' for n, a in c['shots'])
    prev = CASES[CASES.index(c) - 1]
    anchor = 'try'
    if c['slug'] == 'nyumbasync':
        anchor = 'journey'
        demo = '{{> journey}}' + demo.replace('Try it here', 'Who handles the repair?')
        shots = '{{> d4}}'
    nxt = CASES[(CASES.index(c) + 1) % len(CASES)]
    return f'''<section class="top dark lit-top case-intro" style="--tone: {c['tone']}; --lamp: {c['lamp']}">
  <div><p class="role"><a href="/#selected">Selected case studies</a> <i>/</i> {c['name']}</p>
  <h1>{c['h']}</h1>
  <p class="lead">{c['why']}</p>
  <div class="act"><a class="btn book" href="#{anchor}" data-try="{c['slug']}">{c['go']}</a> <a class="btn second" href="{ask(c['need'])}">Discuss a similar project</a></div></div>
  <div class="cover">{shot(c['face'], c['facealt'], '(max-width: 1240px) 90vw, 1100px', False)}</div>
</section>

{demo}
<section class="plain">
  <div class="halves">
    <div><h2>What I built</h2><p class="lead">{c['how']}</p></div>
    <div><ul class="built">{built}</ul>
      <dl class="facts"><div><dt>My role</dt><dd>Design and development</dd></div><div><dt>Made with</dt><dd>{c['made']}</dd></div><div><dt>Simulated speed</dt><dd>Main content appears in about {c['speed']} seconds on a phone.<small>{SPEED_NOTE}</small></dd></div></dl></div>
  </div>
  <div class="shots">{shots}</div>
  <p class="onward"><a href="/work/{prev['slug']}/">← Previous · {prev['name']}</a><a class="need" href="/work/{nxt['slug']}/">Next: {nxt['name']}</a></p>
</section>

{{{{> talk}}}}
'''


def person():
    return {'@id': SITE + '/#vincent', '@type': 'Person', 'name': 'Vincent Mokua', 'jobTitle': 'Full-Stack Software Engineer', 'url': SITE + '/',
            'image': SITE + '/assets/img/me-smile.webp', 'email': MAIL, 'telephone': '+254724093238',
            'address': {'@type': 'PostalAddress', 'addressLocality': 'Nairobi', 'addressCountry': 'KE'}, 'knowsLanguage': ['en', 'sw', 'guz'],
            'knowsAbout': ['Software engineering', 'React', 'Node.js', 'PostgreSQL', 'React Native', 'M-Pesa integration', 'Website design', 'Website redesign', 'E-commerce', 'Custom software', 'Automation', 'UI/UX design'],
            'sameAs': [LINKEDIN, 'https://www.instagram.com/_vinniemokua/', 'https://x.com/mokua_vinny', 'https://github.com/Vinniemoks']}



def structured_data(path, title, desc, service, project):
    url = SITE + path
    owner = {'@id': SITE + '/#vincent'}
    site = {'@type': 'WebSite', '@id': SITE + '/#website', 'url': SITE + '/',
            'name': 'Vincent Mokua', 'publisher': owner}
    types = {'/about/': 'ProfilePage', '/contact/': 'ContactPage'}
    page = {'@type': types.get(path, 'WebPage'), '@id': url + '#page', 'url': url,
            'name': title, 'description': desc, 'inLanguage': 'en',
            'isPartOf': {'@id': site['@id']}, 'author': owner}
    nodes = [person(), site, page]
    if path in ('/', '/about/', '/engineering/'):
        page['mainEntity'] = owner
    if service:
        page['mainEntity'] = {'@type': 'Service', '@id': url + '#service',
                              'name': service['page'], 'description': desc, 'url': url,
                              'provider': owner, 'serviceType': service['short']}
    if project:
        page['mainEntity'] = {'@type': 'Article', '@id': url + '#article',
                              'headline': project['h'], 'description': desc, 'author': owner,
                              'mainEntityOfPage': {'@id': page['@id']},
                              'image': SITE + '/assets/img/' + project['face'] + '.webp',
                              'about': {'@type': 'CreativeWork', 'name': project['name'],
                                        'url': 'https://' + project['site'] + '/', 'creator': owner}}
    if path == '/':
        page['mentions'] = {'@type': 'ItemList', 'name': 'Selected case studies', 'itemListElement': [
            {'@type': 'ListItem', 'position': i, 'name': c['name'],
             'url': SITE + '/work/' + c['slug'] + '/'} for i, c in enumerate(CASES, 1)]}
    if path != '/':
        trail = [('Home', '/')]
        trail.append((project['name'] if project else title.split(' | ')[0], path))
        page['breadcrumb'] = {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i, 'name': name, 'item': SITE + route}
            for i, (name, route) in enumerate(trail, 1)]}
    return {'@context': 'https://schema.org', '@graph': nodes}


def fill(text, d, deep=0):
    assert deep < 6
    text = re.sub(r'\{\{> ([\w-]+)\}\}\n?', lambda m: fill((SRC / 'parts' / f'{m[1]}.html').read_text('utf-8'), d, deep + 1), text)
    return re.sub(r'\{\{(\w+)\}\}', lambda m: d[m[1]], text)


PAGES = []


def write(path, title, desc, body, js=(), kind='website', service=None, project=None, **more):
    data = structured_data(path, title, desc, service, project)
    home = path == '/'
    d = dict(linkedin=LINKEDIN, cv=CV, cv_size=CV_SIZE, updated=ASSET_VERSION, title=html.escape(title), description=html.escape(desc, quote=True), path=path, type=kind, fonts=FONTS, mail=MAIL, form=FORM or 'https://formspree.io/f/placeholder', home='true' if home else 'false', h='h2',
             top='#top' if home else '/', topname='back to the top' if home else 'home', start='#start' if path in ('/', '/contact/') else '/contact/#start',
             nav_services='#services' if home else '/#services', nav_work='#selected' if home else '/#selected', nav_about='#about' if home else '/about/',
             nav_contact='#start' if home else '/contact/', talk='Let’s talk about your project.', ask='/contact/#start', asktext='Discuss your project',
             data=f'<script type="application/ld+json">\n{json.dumps(data, ensure_ascii=False, indent=1)}\n</script>\n',
             scripts='\n'.join(f'<script src="/assets/js/{s}.js?v={ASSET_VERSION}" defer></script>' for s in (*js, 'motion', 'site')))
    d['verification'] = VERIFICATION if home else ''
    d.update(more)
    out = fill('{{> head}}{{> header}}' + body + '{{> footer}}', d)
    assert '{{' not in out, path
    assert out.count('<h1') == 1, (path, out.count('<h1'))
    f = ROOT / path.strip('/') / 'index.html'
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(out, 'utf-8')
    PAGES.append(path)


def read(name):
    return (SRC / f'{name}.html').read_text('utf-8')


write('/', 'Vincent Mokua | Full-Stack Software Engineer in Nairobi, Kenya', 'Vincent Mokua builds web and mobile products in Nairobi, Kenya. Explore NyumbaSync, interactive case studies and full-stack engineering services.',
      read('home'), ('wall', 'demos'), 'website', tiles=''.join(map(tile, SERVICES)), cases=''.join(map(case, CASES[1:])))
for s in SERVICES:
    write(f'/services/{s["slug"]}/', f'{s["page"]} | Vincent Mokua', s['desc'], service_page(s), service=s, start=ask(s['need']), ask=ask(s['need']), asktext=s['button'])
# Existing links to the old portfolio index should still reach the projects.
(ROOT / 'work').mkdir(exist_ok=True)
(ROOT / 'work/index.html').write_text(read('work'), 'utf-8')
for c in CASES:
    write(f'/work/{c["slug"]}/', f'{c["name"]} – {c["topic"]} | Vincent Mokua', c['desc'], case_page(c), ('demos',) if c['demo'] else (), 'article', project=c, start=ask(c['need']), ask=ask(c['need']), asktext='Discuss a similar project')
write('/about/', 'About Vincent Mokua | Software Engineer', 'Vincent Mokua is a software engineer in Nairobi. Read about the experience and qualifications behind the work, and what to expect when we work together.', read('about'), kind='profile')
write('/engineering/', 'Full-Stack Engineering Portfolio | Vincent Mokua', 'Explore Vincent Mokua’s React, Node.js and React Native projects, REST APIs and M-Pesa integrations. Try three demos or discuss a remote engineering role.', read('engineering'), ('demos',))
write('/contact/', 'Discuss a Software Project | Vincent Mokua', 'Send a project enquiry, schedule a 30-minute discovery call, or message Vincent Mokua on WhatsApp. Based in Nairobi, working remotely.', read('contact'), h='h1')
write('/privacy/', 'Privacy Notice | Vincent Mokua', 'What happens to the details you send through this website, who else handles them, and how to have them corrected or deleted.', read('privacy'))

(ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                  + ''.join(f'  <url><loc>{SITE}{p}</loc><lastmod>{PAGE_UPDATES.get(p, REDESIGN_DATE)}</lastmod></url>\n' for p in PAGES) + '</urlset>\n', 'utf-8')
(ROOT / 'robots.txt').write_text(f'User-agent: *\nDisallow: /src/\nDisallow: /tools/\n\nSitemap: {SITE}/sitemap.xml\n', 'utf-8')
print(len(PAGES), 'pages written')
if MAIL.endswith('@example.com'):
    print('PREVIEW ONLY: CONTACT_EMAIL is not set, so the forms and email links carry a placeholder. Do not publish these pages.')
if not re.fullmatch(r'https://formspree\.io/f/[a-z0-9]+', FORM):
    print('PREVIEW ONLY: FORM is not a Formspree address, so nothing people send would arrive. Do not publish these pages.')
