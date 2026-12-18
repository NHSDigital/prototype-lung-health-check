const path = require('node:path')
const { renderMarkdownFile } = require('../../../../lib/content-renderer')
const { view, sharedView, url } = require('../lib/settings')
const { exampleAnswers } = require('../data/examples')
const { getQuestionPages } = require('../lib/question-pages')
const { journey } = require('../lib/journey')

exports.start = (req, res) => res.render(view('start'))

exports.pageIndex = (req, res) => {
  const [terms, ...pages] = getQuestionPages()
  res.render(view('page-index'), { terms, pages })
}

exports.example = (req, res) => {
  const { profile, page } = req.params
  const answers = exampleAnswers(profile)
  if (!answers || ![...journey(answers).map(item => item.id), 'check-your-answers', 'confirmation'].includes(page)) {
    return res.redirect(url('page-index'))
  }
  req.session.data._earlyRiskV1 = { agreed: true, ...answers }
  res.redirect(url(page))
}

exports.terms = renderMarkdownFile({
  directory: path.join(__dirname, '../content'),
  fileName: 'terms',
  view: sharedView
})

exports.questionFlow = renderMarkdownFile({
  directory: path.join(__dirname, '../docs'),
  fileName: 'question-flow',
  view: sharedView,
  data: {
    actions: { back: url('page-index') },
    fullWidth: true
  },
  stripFirstHeading: true,
  renderTemplate: false
})
