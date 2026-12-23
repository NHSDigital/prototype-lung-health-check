const express = require('express')
const router = express.Router()
const { locals, url } = require('./lib/settings')
const { getQuestionPages } = require('./lib/question-pages')
const authentication = require('./controllers/authentication')
const content = require('./controllers/content')
const question = require('./controllers/question')
const sharedContent = require('../../risk-assessment/v4_4/controllers/content')

router.use((req, res, next) => {
  const session = req.session.data
  // The kit ignores keys starting with "_" when auto-storing form and query data.
  if (['/start-page', '/sign-in'].includes(req.path)) delete session._earlyRiskV1
  session._earlyRiskV1 ||= {}
  res.locals.prototype = locals
  res.locals.data = { answers: session._earlyRiskV1, 'logged-in': !!session._earlyRiskV1.agreed }
  next()
})

router.get('/', (req, res) => res.redirect(url('start-page')))
router.get('/start-page', content.start)

router.route('/sign-in').get(authentication.signIn_get).post(authentication.signIn_post)
router.route('/security-code').get(authentication.securityCode_get).post(authentication.securityCode_post)
router.route('/sign-in-agreement').get(authentication.signInAgreement_get).post(authentication.signInAgreement_post)
router.get('/sign-in-agreement-declined', authentication.signInAgreementDeclined_get)

for (const { id } of getQuestionPages()) {
  router.route('/' + id)
    .all(question.prepareQuestion)
    .get(question.question_get)
    .post(question.question_post)
}

router.route('/check-your-answers')
  .all(question.requireComplete)
  .get(question.checkYourAnswers_get)
  .post(question.checkYourAnswers_post)
router.get('/confirmation', question.requireComplete, question.confirmation_get)

router.get('/accessibility-statement', sharedContent.accessibility)
router.get('/contact-us', sharedContent.contact)
router.get('/cookies', sharedContent.cookies)
router.get('/privacy-policy', sharedContent.privacy)
router.get('/terms-of-use', content.terms)

router.get('/page-index', content.pageIndex)
router.get('/question-flow', content.questionFlow)
router.get('/example/:profile/:page', content.example)

module.exports = router
