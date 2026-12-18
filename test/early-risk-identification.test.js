const assert = require('node:assert/strict')
const { once } = require('node:events')
const { after, before, test } = require('node:test')

process.env.NODE_ENV = 'test'
process.env.PROXY = 'true'
const init = require('../app')
const base = '/early-risk-identification/v1/'
let server
let origin

before(async () => {
  const { app } = await init()
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  origin = `http://127.0.0.1:${server.address().port}`
})

after(() => server?.close())

function birthDate (age) {
  return {
    dateOfBirth: { day: '1', month: '1', year: String(new Date().getFullYear() - age) }
  }
}

function session () {
  let cookie
  async function visit (path, answers, redirect) {
    const body = new URLSearchParams()
    for (const [key, value] of Object.entries(answers || {})) {
      if (key === 'dateOfBirth') {
        for (const [part, item] of Object.entries(value)) body.append(`_answers[dateOfBirth][${part}]`, item)
      } else {
        for (const item of [].concat(value)) body.append(`_answers[${key}]`, item)
      }
    }
    const response = await fetch(origin + base + path, {
      redirect: 'manual',
      headers: cookie ? { cookie } : {},
      method: answers ? 'POST' : 'GET',
      body: answers ? body : undefined
    })
    cookie = response.headers.get('set-cookie')?.split(';')[0] || cookie
    if (redirect) {
      assert.equal(response.headers.get('location'), base + redirect, path)
    } else {
      assert.equal(response.status, 200, path)
    }
    return response.text()
  }

  async function start (age = 60) {
    await visit('accept-terms', { acceptTerms: ['yes', '_unchecked'] }, 'date-of-birth')
    await visit('date-of-birth', birthDate(age), age < 55 || age > 74 ? 'check-your-answers' : 'smoking-type')
  }

  async function submit () {
    await visit('check-your-answers', {}, 'confirmation')
    return visit('confirmation')
  }

  return { visit, start, submit }
}

test('NHS login stays in version 1 and terms must be accepted', async () => {
  const { visit } = session()
  await visit('', null, 'start-page')
  assert.ok((await visit('start-page')).includes(base + 'sign-in'))
  await visit('sign-in', {}, 'security-code')
  await visit('security-code', {}, 'sign-in-agreement')
  assert.ok((await visit('sign-in-agreement')).includes(base + 'sign-in-agreement-declined'))
  await visit('sign-in-agreement', {}, 'accept-terms')
  assert.match(await visit('accept-terms'), /Sarah Smith/)
  assert.match(await visit('terms-of-use'), /terms of use/)
  assert.match(await visit('accept-terms', { acceptTerms: '_unchecked' }), /There is a problem/)
  await visit('confirmation', null, 'accept-terms')
})

test('ages 55 and 74 continue, ages 54 and 75 review only their date of birth', async () => {
  for (const age of [54, 55, 74, 75]) {
    const { visit, start, submit } = session()
    await start(age)
    if (age === 55 || age === 74) {
      await visit('check-your-answers', null, 'smoking-type')
    } else {
      const html = await visit('check-your-answers')
      assert.match(html, /What is your date of birth/)
      assert.doesNotMatch(html, /tobacco/)
      assert.match(await submit(), /you are not in this age range/)
    }
  }
})

test('never and occasional smokers see only relevant answers and the smoking exit', async () => {
  const { visit, start, submit } = session()
  await start()
  await visit('smoking-type', { smokingType: ['none', '_unchecked'] }, 'check-your-answers')
  assert.doesNotMatch(await visit('check-your-answers'), /currently smoke/)
  assert.match(await submit(), /fewer than 100 cigarettes/)
  await visit('smoking-type?change=true', { smokingType: 'cigars' }, 'smoking-status')
  await visit('smoking-status', { smokingStatus: 'few' }, 'check-your-answers')
  const html = await visit('check-your-answers')
  assert.match(html, /only smoked tobacco a few times/)
  assert.doesNotMatch(html, /started smoking/)
  assert.match(await submit(), /fewer than 100 cigarettes/)
})

test('current smokers skip the age at quitting, and adding a break changes the result from 30 to 29 years', async () => {
  const { visit, start, submit } = session()
  await start()
  await visit('smoking-type', { smokingType: ['cigarettes', 'pipes', '_unchecked'] }, 'smoking-status')
  await visit('smoking-status', { smokingStatus: 'current' }, 'started-smoking')
  await visit('started-smoking', { startAge: '30' }, 'periods-stopped-smoking')
  await visit('periods-stopped-smoking', { breaks: 'no', yearsStopped: '1' }, 'check-your-answers')
  const html = await visit('check-your-answers')
  assert.match(html, /<li>Cigarettes<\/li><li>Pipes<\/li>/)
  assert.doesNotMatch(html, /when you quit smoking|total number of years/)
  assert.match(await submit(), /book an appointment for a lung scan/)
  await visit('periods-stopped-smoking?change=true', { breaks: 'yes', yearsStopped: '1' }, 'check-your-answers')
  assert.match(await submit(), /You may benefit from further tests/)
})

test('former smokers give their age at quitting, and edits remove obsolete answers', async () => {
  const { visit, start, submit } = session()
  await start()
  await visit('smoking-type', { smokingType: 'cigarettes' }, 'smoking-status')
  await visit('smoking-status', { smokingStatus: 'quit' }, 'started-smoking')
  await visit('started-smoking', { startAge: '15' }, 'quit-smoking')
  assert.match(await visit('quit-smoking'), /How old were you when you quit smoking\?/)
  await visit('quit-smoking', { quitAge: '50' }, 'periods-stopped-smoking')
  await visit('periods-stopped-smoking', { breaks: 'yes', yearsStopped: '6' }, 'check-your-answers')
  const summary = await visit('check-your-answers')
  assert.match(summary, /How old were you when you quit smoking\?/)
  assert.match(summary, /total number of years/)
  assert.match(await submit(), /You may benefit from further tests/)
  await visit('smoking-status?change=true', { smokingStatus: 'current' }, 'check-your-answers')
  assert.doesNotMatch(await visit('check-your-answers'), /when you quit smoking/)
  assert.match(await submit(), /book an appointment for a lung scan/)
  await visit('smoking-status?change=true', { smokingStatus: 'quit' }, 'quit-smoking')
  await visit('quit-smoking', { quitAge: '51' }, 'periods-stopped-smoking')
  await visit('periods-stopped-smoking', { breaks: 'yes', yearsStopped: '6' }, 'check-your-answers')
  assert.match(await submit(), /book an appointment for a lung scan/)
  await visit('date-of-birth?change=true', birthDate(75), 'check-your-answers')
  assert.doesNotMatch(await visit('check-your-answers'), /smoking/)
  await visit('date-of-birth?change=true', birthDate(60), 'smoking-type')
  await visit('start-page')
  await visit('check-your-answers', null, 'accept-terms')
})

test('invalid dates, tobacco combinations, ages and breaks show errors', async () => {
  const { visit, start } = session()
  await start()
  assert.match(await visit('date-of-birth', { dateOfBirth: { day: '31', month: '2', year: '1964' } }), /real date of birth/)
  assert.match(await visit('smoking-type', { smokingType: ['none', 'pipes'] }), /There is a problem/)
  await visit('smoking-type', { smokingType: 'pipes' }, 'smoking-status')
  await visit('smoking-status', { smokingStatus: 'quit' }, 'started-smoking')
  assert.match(await visit('started-smoking', { startAge: '61' }), /current age/)
  await visit('started-smoking', { startAge: '25' }, 'quit-smoking')
  assert.match(await visit('quit-smoking', { quitAge: '24' }), /age you started/)
  await visit('quit-smoking', { quitAge: '35' }, 'periods-stopped-smoking')
  for (const yearsStopped of ['', '1.5', '11']) {
    assert.match(await visit('periods-stopped-smoking', { breaks: 'yes', yearsStopped }), /href="#years-stopped"/)
  }
})

test('the page index links to the question and confirmation diagrams without changing answers', async () => {
  const { visit } = session()
  await visit('example/quit/check-your-answers', null, 'check-your-answers')
  assert.ok((await visit('page-index')).includes(`href="${base}question-flow"`))
  const flow = await visit('question-flow')
  assert.ok(flow.includes(`href="${base}page-index"`))
  assert.equal(flow.match(/class="app-mermaid mermaid"/g)?.length, 2)
  assert.match(flow, /Age when you quit smoking/)
  assert.match(flow, /Smoked for 30 years.*or more after breaks/)
  assert.match(await visit('check-your-answers'), /when you quit smoking/)
})

test('the page index opens examples for all four results', async () => {
  const { visit } = session()
  const index = await visit('page-index')
  for (const [profile, message] of Object.entries({
    quit: 'book an appointment for a lung scan',
    current: 'You may benefit from further tests',
    age: 'you are not in this age range',
    never: 'fewer than 100 cigarettes',
    few: 'fewer than 100 cigarettes'
  })) {
    const example = `example/${profile}/confirmation`
    assert.ok(index.includes(base + example))
    await visit(example, null, 'confirmation')
    assert.ok((await visit('confirmation')).includes(message))
  }
})

test('question pages render the indexed controls and restore saved answers for editing', async () => {
  const { visit } = session()
  const index = await visit('page-index')
  await visit('example/quit/check-your-answers', null, 'check-your-answers')
  const summary = await visit('check-your-answers')
  for (const [id, field] of Object.entries({
    'date-of-birth': '_answers[dateOfBirth][year]',
    'smoking-type': '_answers[smokingType]',
    'smoking-status': '_answers[smokingStatus]',
    'started-smoking': '_answers[startAge]',
    'quit-smoking': '_answers[quitAge]',
    'periods-stopped-smoking': '_answers[breaks]'
  })) {
    const edit = id + '?change=true'
    assert.ok(index.includes(base + 'example/quit/' + id))
    assert.ok(summary.includes(base + edit))
    const html = await visit(edit)
    assert.ok(html.includes(`action="${base}${edit}"`))
    assert.ok(html.includes(`name="${field}"`))
    assert.equal(html.match(/<h1\b/g)?.length, 1)
    if (id === 'smoking-type') {
      assert.match(html, /value="pipes" checked/)
      assert.match(html, /data-behaviour="exclusive"/)
    }
    if (id === 'periods-stopped-smoking') {
      assert.match(html, /name="_answers\[yearsStopped\]"[^>]*value="5"/)
    }
  }
})
