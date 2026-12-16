const express = require('express')
const fs = require('fs')
const path = require('path')
const router = express.Router()
const settings = require('./lib/settings')

const { path: prototypePath, view } = settings
const viewsDirectory = path.join(__dirname, 'views')

const hasView = (template) => {
  if (!template || template.includes('..')) {
    return false
  }

  const templatePath = path.join(viewsDirectory, `${template}.html`)
  return templatePath.startsWith(viewsDirectory) && fs.existsSync(templatePath)
}

/// ------------------------------------------------------------------------ ///
/// Controller modules - used for routing
/// ------------------------------------------------------------------------ ///

const authenticationController = require('./controllers/authentication')
const calculatorAdapter = require('./lib/calculator-adapter')
const contentController = require('./controllers/content')
const errorController = require('./controllers/error')
const { getDefaultAnswerProfile, getIndexRedirect } = require('./lib/page-index')
const questionController = require('./controllers/question')
const { attachRiskSummary } = require('../../../lib/risk-summary')

router.use((req, res, next) => {
  res.locals.prototype = settings.locals
  next()
})

router.use(attachRiskSummary(calculatorAdapter))

/// ------------------------------------------------------------------------ ///
/// Start page
/// ------------------------------------------------------------------------ ///

router.get('/', (req, res) => {
  res.redirect(`${prototypePath}/start-page`)
})

router.get('/start-page', (req, res) => {
  if (req.session.data) {
    delete req.session.data['logged-in']
  }

  if (res.locals.data) {
    delete res.locals.data['logged-in']
  }

  res.render(view('start'), {
    actions: {
      start: `${prototypePath}/sign-in`
    }
  })
})

/// ------------------------------------------------------------------------ ///
/// Sign-in pages
/// ------------------------------------------------------------------------ ///

router.get('/sign-in', authenticationController.signIn_get)
router.post('/sign-in', authenticationController.signIn_post)

router.get('/security-code', authenticationController.securityCode_get)
router.post('/security-code', authenticationController.securityCode_post)

router.get('/sign-in-agreement', authenticationController.signInAgreement_get)
router.post('/sign-in-agreement', authenticationController.signInAgreement_post)

router.get('/sign-in-agreement-declined', authenticationController.signInAgreementDeclined_get)

/// ------------------------------------------------------------------------ ///
/// Terms and conditions page
/// ------------------------------------------------------------------------ ///

router.get('/accept-terms', questionController.acceptTerms_get)
router.post('/accept-terms', questionController.acceptTerms_post)

/// ------------------------------------------------------------------------ ///
/// Question pages
/// ------------------------------------------------------------------------ ///

router.get('/phone-questionnaire', questionController.phoneQuestionnaire_get)
router.post('/phone-questionnaire', questionController.phoneQuestionnaire_post)

router.get('/phone-questionnaire-exit', questionController.phoneQuestionnaireExit_get)

/// Eligibility ------------------------------------------------------------ ///

router.get('/smoker', questionController.smoker_get)
router.post('/smoker', questionController.smoker_post)

router.get('/date-of-birth', questionController.dateOfBirth_get)
router.post('/date-of-birth', questionController.dateOfBirth_post)

router.get('/face-to-face-appointment', questionController.faceToFaceAppointment_get)
router.post('/face-to-face-appointment', questionController.faceToFaceAppointment_post)

router.get('/not-eligible-for-screening', questionController.notEligibleForScreening_get)

router.get('/not-eligible-for-scan', questionController.notEligibleForScan_get)

router.get('/book-appointment', questionController.bookAppointment_get)

/// About you -------------------------------------------------------------- ///

router.get('/height-metric', questionController.heightMetric_get)
router.post('/height-metric', questionController.heightMetric_post)

router.get('/height-imperial', questionController.heightImperial_get)
router.post('/height-imperial', questionController.heightImperial_post)

router.get('/weight-metric', questionController.weightMetric_get)
router.post('/weight-metric', questionController.weightMetric_post)

router.get('/weight-imperial', questionController.weightImperial_get)
router.post('/weight-imperial', questionController.weightImperial_post)

router.get('/sex', questionController.sex_get)
router.post('/sex', questionController.sex_post)

router.get('/gender', questionController.gender_get)
router.post('/gender', questionController.gender_post)

router.get('/ethnicity', questionController.ethnicity_get)
router.post('/ethnicity', questionController.ethnicity_post)

router.get('/education', questionController.education_get)
router.post('/education', questionController.education_post)

/// Your health ------------------------------------------------------------ ///

router.get('/respiratory-conditions', questionController.respiratoryConditions_get)
router.post('/respiratory-conditions', questionController.respiratoryConditions_post)

router.get('/asbestos-at-work', questionController.asbestosAtWork_get)
router.post('/asbestos-at-work', questionController.asbestosAtWork_post)

router.get('/asbestos-at-home', questionController.asbestosAtHome_get)
router.post('/asbestos-at-home', questionController.asbestosAtHome_post)

router.get('/cancer-diagnosis', questionController.cancerDiagnosis_get)
router.post('/cancer-diagnosis', questionController.cancerDiagnosis_post)

/// Family history --------------------------------------------------------- ///

router.get('/cancer-diagnosis-relatives', questionController.cancerDiagnosisRelatives_get)
router.post('/cancer-diagnosis-relatives', questionController.cancerDiagnosisRelatives_post)

router.get('/cancer-diagnosis-relatives-age', questionController.cancerDiagnosisRelativesAge_get)
router.post('/cancer-diagnosis-relatives-age', questionController.cancerDiagnosisRelativesAge_post)

/// Smoking habits --------------------------------------------------------- ///

router.get('/age-started-smoking', questionController.ageStartedSmoking_get)
router.post('/age-started-smoking', questionController.ageStartedSmoking_post)

router.get('/age-stopped-smoking', questionController.ageStoppedSmoking_get)
router.post('/age-stopped-smoking', questionController.ageStoppedSmoking_post)

router.get('/periods-stopped-smoking', questionController.periodsStoppedSmoking_get)
router.post('/periods-stopped-smoking', questionController.periodsStoppedSmoking_post)

/// Tobacco --------------------------------------------------------------- ///

router.get('/smoking-type', questionController.smokingType_get)
router.post('/smoking-type', questionController.smokingType_post)

router.get('/smoking-type-exit', questionController.smokingTypeExit_get)

router.get('/smoking-status', questionController.smokingStatus_get)
router.post('/smoking-status', questionController.smokingStatus_post)

router.get('/years-smoked', questionController.yearsSmoked_get)
router.post('/years-smoked', questionController.yearsSmoked_post)

router.get('/smoking-frequency', questionController.smokingFrequency_get)
router.post('/smoking-frequency', questionController.smokingFrequency_post)

router.get('/smoking-quantity', questionController.smokingQuantity_get)
router.post('/smoking-quantity', questionController.smokingQuantity_post)

router.get('/smoking-setting', questionController.smokingSetting_get)
router.post('/smoking-setting', questionController.smokingSetting_post)

router.get('/smoking-change', questionController.smokingChange_get)
router.post('/smoking-change', questionController.smokingChange_post)

router.get('/smoking-frequency-change', questionController.smokingFrequencyChange_get)
router.post('/smoking-frequency-change', questionController.smokingFrequencyChange_post)

router.get('/smoking-quantity-change', questionController.smokingQuantityChange_get)
router.post('/smoking-quantity-change', questionController.smokingQuantityChange_post)

router.get('/smoking-years-change', questionController.smokingYearsChange_get)
router.post('/smoking-years-change', questionController.smokingYearsChange_post)

/// Check your answers ----------------------------------------------------- ///

router.get('/check-your-answers', questionController.checkYourAnswers_get)
router.post('/check-your-answers', questionController.checkYourAnswers_post)

/// Confirmation ----------------------------------------------------------- ///

router.get('/confirmation', questionController.confirmation_get)

/// ------------------------------------------------------------------------ ///
/// Static pages
/// ------------------------------------------------------------------------ ///

router.get('/accessibility-statement', contentController.accessibility)

router.get('/contact-us', contentController.contact)

router.get('/cookies', contentController.cookies)

router.get('/privacy-policy', contentController.privacy)

router.get('/terms-of-use', contentController.terms)

router.get('/paused', contentController.paused)

router.get('/closed', contentController.closed)

router.get('/question-flow', contentController.questionFlow)

/// ------------------------------------------------------------------------ ///
/// Error pages
/// ------------------------------------------------------------------------ ///

router.get('/404', errorController.pageNotFound)
router.get('/page-not-found', errorController.pageNotFound)

router.get('/500', errorController.unexpectedError)
router.get('/server-error', errorController.unexpectedError)

router.get('/503', errorController.serviceUnavailable)
router.get('/service-unavailable', errorController.serviceUnavailable)

/// ------------------------------------------------------------------------ ///
/// Page index
/// ------------------------------------------------------------------------ ///

router.get('/set-default-answers', (req, res) => {
  req.session.data = req.session.data || {}
  req.session.data.answers = getDefaultAnswerProfile(req.query.profile)

  res.redirect(getIndexRedirect(req.query.returnUrl, prototypePath))
})

router.get('/page-index', (req, res) => {
  res.render(view('index'), {
    actions: {
      setDefaultAnswers: `${prototypePath}/set-default-answers`
    }
  })
})

router.get('/index', (req, res) => {
  res.redirect(`${prototypePath}/page-index`)
})

router.get('/index-allpages', (req, res) => {
  res.redirect(`${prototypePath}/page-index`)
})

/// ------------------------------------------------------------------------ ///
/// Add your routes above
/// ------------------------------------------------------------------------ ///

router.get(/^\/(.+)$/, (req, res, next) => {
  const template = req.params[0]

  if (!hasView(template)) {
    return errorController.pageNotFound(req, res)
  }

  res.render(view(template))
})

module.exports = router
