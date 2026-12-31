"""Check the generated production site with Python's standard library."""
from datetime import date
from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://mokuavincent.co.ke'


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.tags = []
        self.text = {}
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

    def handle_data(self, data):
        if not data.strip():
            return
        tag, attrs = self.tags[-1] if self.tags else ('', {})
        if tag == 'title' or attrs.get('type') == 'application/ld+json':
            self.text[tag] = data.strip()

    def values(self, tag, key, **filters):
        return [attrs[key] for name, attrs in self.tags if name == tag and key in attrs
                and all(attrs.get(k) == v for k, v in filters.items())]


robots = RobotFileParser()
robots.parse((ROOT / 'robots.txt').read_text().splitlines())
assert robots.site_maps() == [SITE + '/sitemap.xml']
entries = ElementTree.parse(ROOT / 'sitemap.xml').findall('{*}url')
urls = [entry.findtext('{*}loc') for entry in entries]
assert urls and len(urls) == len(set(urls))
for entry in entries:
    assert date.fromisoformat(entry.findtext('{*}lastmod')) <= date.today(), entry.findtext('{*}loc')
pages = {}
titles, descriptions = set(), set()
for url in urls:
    route = urlsplit(url).path
    assert url == SITE + route and route.endswith('/') and route not in pages
    for bot in ('Googlebot', 'bingbot', 'OAI-SearchBot'):
        assert robots.can_fetch(bot, url), (bot, url)
    source = (ROOT / route.strip('/') / 'index.html').read_text()
    assert 'placeholder@example.com' not in source and 'noindex' not in source
    page = pages[route] = Page(source)
    assert page.values('input', 'value', type='radio', name='theme') == ['light', 'auto', 'dark'], route
    downloads = [attrs['href'] for tag, attrs in page.tags if tag == 'a' and 'download' in attrs]
    assert len(downloads) >= 2 and len(set(downloads)) == 1, route
    assert page.values('link', 'href', rel='canonical') == [url], url
    assert page.values('meta', 'content', property='og:url') == [url], url
    person, site, node = json.loads(page.text['script'])['@graph']
    assert node['url'] == url and node['author']['@id'] == person['@id']
    assert node['isPartOf']['@id'] == site['@id']
    assert node['name'] == page.text['title'] and node['name'] not in titles, url
    assert page.values('meta', 'content', name='description') == [node['description']]
    assert node['description'] and node['description'] not in descriptions, url
    if route == '/':
        assert 70 <= len(node['description']) <= 150
    for tag, attrs in page.tags:
        if tag == 'img':
            assert attrs.get('alt', '').strip(), (route, attrs.get('src'))
    titles.add(node['name'])
    descriptions.add(node['description'])
    if route != '/':
        assert node['breadcrumb']['itemListElement'][-1]['item'] == url
    if route.startswith('/services/'):
        assert node['mainEntity']['provider']['@id'] == person['@id']
    if route.startswith('/work/') and route != '/work/':
        assert (ROOT / node['mainEntity']['image'].removeprefix(SITE + '/')).is_file()
    for action in page.values('form', 'action'):
        assert action.startswith('https://formspree.io/f/') and 'placeholder' not in action

linked = set()
for route, page in pages.items():
    for href in page.values('a', 'href'):
        target = urlsplit(urljoin(SITE + route, href))
        if target.netloc != urlsplit(SITE).netloc:
            continue
        if target.path.endswith('.pdf'):
            assert (ROOT / target.path[1:]).read_bytes().startswith(b'%PDF-'), href
            continue
        assert target.path in pages, (route, href)
        if route != target.path:
            linked.add(target.path)
        if target.fragment and target.fragment != 'top':
            assert any(attrs.get('id') == target.fragment for _, attrs in pages[target.path].tags), (route, href)
    for src in page.values('img', 'src') + page.values('script', 'src') + page.values('link', 'href', rel='stylesheet'):
        if src.startswith('/'):
            assert (ROOT / urlsplit(src).path[1:]).is_file(), src
# All public pages must be reachable by following ordinary HTML links from home.
reachable, pending = {'/'}, ['/']
while pending:
    route = pending.pop()
    for tag, attrs in pages[route].tags:
        if tag != 'a' or 'nofollow' in attrs.get('rel', '').lower().split():
            continue
        target = urlsplit(urljoin(SITE + route, attrs.get('href', '')))
        if target.netloc == urlsplit(SITE).netloc and target.path in pages and target.path not in reachable:
            reachable.add(target.path)
            pending.append(target.path)
assert reachable == set(pages), set(pages) - reachable
assert linked == set(pages), set(pages) - linked
print(f'{len(pages)} pages passed SEO and internal link checks.')
