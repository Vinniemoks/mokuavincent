import { sign } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const site = 'https://mokuavincent.co.ke/'
const issues = 'https://api.github.com/repos/Vinniemoks/mokuavincent/issues'
const title = 'Review indexing in Google Search Console and Bing Webmaster Tools'
const tokenURL = 'https://oauth2.googleapis.com/token'
const encode = obj => Buffer.from(JSON.stringify(obj)).toString('base64url')

async function request(url, options = {}) {
  const r = await fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(18000) })
  if (!r.ok) throw Error(String(r.status))
  return r.json()
}

async function googleToken(account) {
  const iat = Math.floor(Date.now()/1000)
  const data = encode({alg:'RS256',typ:'JWT'}) + '.' + encode({
    iss: account.client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: tokenURL, iat, exp: iat + 1800
  })
  const assertion = data + '.' + sign('RSA-SHA256', Buffer.from(data), account.private_key).toString('base64url')
  const result = await request(tokenURL, {method:'POST', body:new URLSearchParams({
    assertion, grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer'
  })})
  if (!result.access_token) throw Error()
  return {Authorization:'Bearer ' + result.access_token, 'Content-Type':'application/json'}
}

export function urls() {
  const pages = [...readFileSync('sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
  if (pages.length !== 13 || new Set(pages).size !== 13 || pages.some(p=>!p.startsWith(site))) throw Error()
  return pages
}

export function ready(pages, reports, rows, now = Date.now()) {
  const latest = rows.map(row=>({
    time:Number(/^\/Date\((\d+)(?:[+-]\d{4})?\)\/$/.exec(row.Date)?.[1]),
    count:row.InIndex
  })).sort((a,b)=>b.time-a.time)[0]
  if (!latest || !Number.isInteger(latest.count) || !Number.isFinite(latest.time)
      || latest.time < now - 7*86400000 || latest.time > now) throw Error()
  return latest.count >= 13 && pages.length === 13 && pages.every((url,i)=>
    reports[i]?.verdict === 'PASS' && reports[i].googleCanonical === url)
}

let stage = 'configuration'
async function main() {
  const {GH_TOKEN,GSC_SERVICE_ACCOUNT,BING_API_KEY} = process.env
  const headers = {Authorization:'Bearer '+GH_TOKEN, 'Content-Type':'application/json'}
  stage = 'checking previous reminders'
  for (let page=1; ;page++) {
    const list = await request(issues+'?state=all&creator=github-actions%5Bbot%5D&per_page=100&page='+page,{headers})
    if (list.some(item=>item.title===title && item.user.login==='github-actions[bot]')) {
      console.log('Reminder already issued. No further inspections needed.')
      return
    }
    if (list.length < 100) break
  }
  if (!GSC_SERVICE_ACCOUNT || !BING_API_KEY) {
    console.log('::warning::Waiting for GSC_SERVICE_ACCOUNT and BING_API_KEY. No inspections performed.')
    return
  }
  stage = 'validating sitemap'
  const pages = urls()
  stage = 'Bing crawl statistics'
  const params = new URLSearchParams({siteUrl:site,apikey:BING_API_KEY.trim()})
  const bing = await request('https://ssl.bing.com/webmaster/api.svc/json/GetCrawlStats?'+params)
  stage = 'Google authorization'
  const auth = await googleToken(JSON.parse(GSC_SERVICE_ACCOUNT))
  const {siteEntry} = await request('https://www.googleapis.com/webmasters/v3/sites',{headers:auth})
  const siteUrl = [site,'sc-domain:mokuavincent.co.ke'].find(s=>siteEntry.some(e=>
    e.siteUrl===s && e.permissionLevel!=='siteUnverifiedUser'))
  if (!siteUrl) throw Error()
  stage = 'Google URL inspection'
  const reports = []
  for (const inspectionUrl of pages) {
    const data = await request('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',{
      method:'POST', headers:auth, body:JSON.stringify({inspectionUrl,siteUrl})
    })
    const report = data.inspectionResult.indexStatusResult
    if (!report?.verdict) throw Error()
    reports.push(report)
  }
  stage = 'checking report freshness and thresholds'
  if (!ready(pages,reports,bing.d)) return
  stage = 'creating reminder'
  await request(issues,{method:'POST',headers,body:JSON.stringify({title,
    body:'@Vinniemoks Please check all 13 sitemap URLs in [Bing Webmaster Tools](https://www.bing.com/webmasters/) and [Google Search Console](https://search.google.com/search-console/). This reminder does not confirm full indexing.'
  })})
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(err=>{
  const status = /^\d{3}$/.test(err.message) ? ' HTTP '+err.message : ''
  console.error('Check failed during '+stage+status)
  process.exitCode = 1
})
