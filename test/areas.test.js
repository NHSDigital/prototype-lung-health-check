const assert = require('node:assert/strict')
const { once } = require('node:events')
const { after, before, test } = require('node:test')

// Initialise the kit directly without starting its development file watcher.
process.env.NODE_ENV = 'test'
process.env.PROXY = 'true'
const init = require('../app.js')

let server
let origin

before(async () => {
  const { app } = await init()
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  origin = `http://127.0.0.1:${server.address().port}`
})

after(() => server?.close())

async function page (path) {
  const response = await fetch(origin + path, { redirect: 'manual' })
  assert.equal(response.status, 200, path)
  return response.text()
}

test('home links to all three areas and only the eligibility checker is planned', async () => {
  const home = (await page('/')).split('<footer')[0]
  for (const area of ['risk-assessment', 'eligibility-checker', 'early-risk-identification']) {
    assert.ok(home.includes(`href="/${area}"`))
    const html = await page('/' + area)
    assert.match(html, /href="\/"/)
    if (area === 'early-risk-identification') {
      assert.match(html, /href="\/early-risk-identification\/v1\/start-page"/)
      assert.doesNotMatch(html, /There is no prototype to try yet/)
    }
    if (area === 'eligibility-checker') {
      assert.doesNotMatch(html, />\s*Planned\s*</)
      assert.match(html, /There is no prototype to try yet\./)
      assert.doesNotMatch(html, /\/risk-assessment\/v\d/)
    }
  }
})

test('each risk assessment version opens directly and from both previous URLs', async () => {
  const index = await page('/risk-assessment')
  for (const version of ['1', '2', '3', '4', '4_1', '4_2', '4_3', '4_4']) {
    const oldPath = `/prototype_v${version}/start-page`
    const path = `/risk-assessment/v${version}/start-page`
    assert.ok(index.includes(`href="${path}"`))
    const html = await page(path)
    assert.doesNotMatch(html, /prototype_v/)
    for (const previous of [oldPath, '/risk-assessment' + oldPath]) {
      const response = await fetch(origin + previous + '?referrer=test', { redirect: 'manual' })
      assert.equal(response.status, 307)
      assert.equal(response.headers.get('location'), path + '?referrer=test')
    }
  }
})

test('sign-in forms and redirects stay in the selected version', async () => {
  for (const version of ['4', '4_1', '4_2', '4_3', '4_4']) {
    const base = `/risk-assessment/v${version}`
    const html = await page(base + '/sign-in')
    assert.ok(html.includes(`action="${base}/sign-in"`))
    const response = await fetch(origin + base + '/sign-in', { method: 'POST', redirect: 'manual' })
    assert.equal(response.headers.get('location'), base + '/security-code')
  }
})

test('the v3 index opens nested tobacco pages in the same version', async () => {
  const base = '/risk-assessment/v3'
  const path = base + '/tobacco/cigarettes/current/years-smoked'
  const index = await page(base + '/index-allpages')
  assert.ok(index.includes(`href="${path}"`))
  const html = await page(path)
  assert.ok(html.includes(`action="${path}-answer"`))
})

test('old page index links retain the selected page and its query string', async () => {
  const base = '/prototype_v4_4'
  const target = base + '/smoking-frequency-change?type=cigarettes&change=greater'
  const params = new URLSearchParams({ returnUrl: target, profile: 'weekly' })
  const response = await fetch(origin + base + '/set-default-answers?' + params, { redirect: 'manual' })
  const redirect = await fetch(origin + response.headers.get('location'), { redirect: 'manual' })
  assert.equal(redirect.headers.get('location'), '/risk-assessment/v4_4/smoking-frequency-change?type=cigarettes&change=greater')
  const cookie = redirect.headers.get('set-cookie').split(';')[0]
  const question = await fetch(origin + redirect.headers.get('location'), { headers: { cookie }, redirect: 'manual' })
  assert.equal(question.status, 200)
})

test('a form submitted from an old URL keeps its method and answers', async () => {
  const response = await fetch(origin + '/prototype_v2/have-you-completed-by-phone-answer', {
    method: 'POST',
    body: new URLSearchParams({ completedByPhone: 'Yes' })
  })
  assert.equal(response.url, origin + '/risk-assessment/v2/completed-by-phone-exit')
  assert.equal(response.status, 200)
})
