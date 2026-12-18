const { view, sharedView, url } = require('../lib/settings')
const { journey, nextMissing, updateAnswers } = require('../lib/journey')
const { readAnswer, validateQuestion } = require('../lib/question-validator')
const { getPage } = require('../lib/question-pages')
const { summaryRows } = require('../lib/summary')
const { result } = require('../lib/eligibility')

const review = 'check-your-answers'

function renderQuestion (req, res, answers, error) {
  const { page } = res.locals
  const [question] = page.questions
  const template = page.id === 'accept-terms' ? view('accept-terms') : sharedView('question-page')
  const description = page.description && req.app.get('nunjucksEnv').renderString(page.description, res.locals)
  const field = error && (question.type === 'date' ? question.id : error.href.slice(1))

  res.render(template, {
    page: { ...page, description },
    data: { ...res.locals.data, answers },
    errors: error ? [error] : [],
    errorMap: error ? { [field]: error } : {}
  })
}

exports.question_get = (req, res) => {
  renderQuestion(req, res, res.locals.data.answers)
}

exports.question_post = (req, res) => {
  const { page, data: { answers } } = res.locals
  const [question] = page.questions
  const submitted = readAnswer(question, req.body?._answers || {})
  const values = { ...answers, ...submitted }
  const error = validateQuestion(question, values)
  if (error) return renderQuestion(req, res, values, error)

  const pages = updateAnswers(answers, submitted)
  const index = pages.findIndex(item => item.id === page.id)
  const next = req.query.change === 'true' ? nextMissing(pages, answers) : pages[index + 1]?.id || review
  res.redirect(url(next))
}

exports.prepareQuestion = (req, res, next) => {
  const id = req.route.path.slice(1)
  const { answers } = res.locals.data
  const pages = journey(answers)
  const ids = pages.map(page => page.id)
  const index = ids.indexOf(id)
  const missing = nextMissing(pages, answers)
  if (index < 0 || (missing !== review && index > ids.indexOf(missing))) {
    return res.redirect(url(missing))
  }

  const changing = req.query.change === 'true'
  res.locals.page = pages[index]
  res.locals.actions = {
    back: changing ? url(review) : index > 0 && url(pages[index - 1].id),
    next: url(id) + (changing ? '?change=true' : ''),
    cancel: url('start-page')
  }
  next()
}

exports.requireComplete = (req, res, next) => {
  const { answers } = res.locals.data
  const pages = journey(answers)
  const missing = nextMissing(pages, answers)
  if (missing !== review) return res.redirect(url(missing))
  res.locals.pages = pages
  next()
}

exports.checkYourAnswers_get = (req, res) => {
  const { pages, data: { answers } } = res.locals
  res.render(view(review), {
    actions: { back: url(pages.at(-1).id) },
    rows: summaryRows(pages, answers)
  })
}

exports.checkYourAnswers_post = (req, res) => res.redirect(url('confirmation'))

exports.confirmation_get = (req, res) => {
  const page = getPage('confirmation-' + result(res.locals.data.answers))
  const showResults = page.type === 'result'
  res.render(view('confirmation'), {
    page,
    hidePhaseBanner: showResults,
    data: showResults ? {} : res.locals.data
  })
}
