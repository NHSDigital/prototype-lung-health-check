const { getDateOfBirth, isEligibleForScanAge } = require('../lib/eligibility')
const { getQuestionPage } = require('../lib/question-pages')
const { renderInterstitialPage, renderQuestion, renderQuestionPage, renderStopPage, renderSummaryPage, prototypePath, view } = require('../lib/question-renderer')
const { getCheckYourAnswers } = require('../lib/summary')
const {
  deleteInapplicableYearsSmokedAnswers,
  deleteUnselectedYearsSmokedAnswer,
  deleteUnselectedSmokingQuantityOtherAnswer,
  deleteUnselectedSmokingChangeAnswers,
  deleteUnselectedSmokingTypeAnswers,
  getFormerSmokerFallbackStep,
  getSelectedSmokingTypes,
  getSmokingTypeActions,
  getSmokingTypeSummaryActions,
  getSmokingTypeSummaryUrl,
  getSmokingTypeQuestionOverrides,
  getSmokingTypeHeadings,
  getSmokingTypeStep,
  getSmokingTypeSteps,
  getSmokingTypeStepUrl,
  getValueLabels: getSmokingValueLabels,
  renderSmokingTypeQuestion,
  validateSmokingTypeQuestion
} = require('../lib/tobacco-flow')
const { getHeightBack, getWeightBack, getWeightNext } = require('../lib/unit-navigation')
const { validateQuestion, validateQuestions } = require('../lib/question-validator')

const getQuestionPageIds = (id, answers = {}) => {
  return getQuestionPage(id, answers).questions.map((question) => question.id)
}

const getLastSmokingTypeStepBack = (answers = {}) => {
  const smokingSteps = getSmokingTypeSteps(answers)
  const lastSmokingStep = smokingSteps[smokingSteps.length - 1]

  return lastSmokingStep ? getSmokingTypeSummaryUrl(lastSmokingStep.type) : `${prototypePath}/smoking-type`
}

const getFamilyHistoryBack = (answers = {}) => {
  return answers.cancerDiagnosisRelatives === 'yes'
    ? `${prototypePath}/cancer-diagnosis-relatives-age`
    : `${prototypePath}/cancer-diagnosis-relatives`
}

const postSmokingTypeQuestion = (req, res, page, beforeValidate) => {
  const { step, steps } = getSmokingTypeStep(req, page)

  if (!step) {
    res.redirect(`${prototypePath}/smoking-type`)
    return
  }

  beforeValidate?.(req, step)

  const errors = validateSmokingTypeQuestion(req, page, step)

  if (errors.length) {
    renderSmokingTypeQuestion(req, res, page, errors)
  } else {
    res.redirect(getSmokingTypeActions(step, steps).onward)
  }
}

/// ------------------------------------------------------------------------ ///
///
/// ------------------------------------------------------------------------ ///

exports.acceptTerms_get = (req, res) => {
  renderQuestion(res, 'accept-terms', {
    next: `${prototypePath}/accept-terms`,
    back: `${prototypePath}/sign-in-agreement`,
    cancel: prototypePath
  })
}

exports.acceptTerms_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'accept-terms')

  if (errors.length) {
    renderQuestion(res, 'accept-terms', {
      next: `${prototypePath}/accept-terms`,
      back: `${prototypePath}/sign-in-agreement`,
      cancel: prototypePath
    }, errors)
  } else {
    res.redirect(`${prototypePath}/phone-questionnaire`)
  }
}

exports.phoneQuestionnaire_get = (req, res) => {
  renderQuestion(res, 'phone-questionnaire', {
    next: `${prototypePath}/phone-questionnaire`,
    back: `${prototypePath}/accept-terms`,
    cancel: `${prototypePath}/`
  })
}

exports.phoneQuestionnaire_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'phone-questionnaire')

  if (errors.length) {
    renderQuestion(res, 'phone-questionnaire', {
      next: `${prototypePath}/phone-questionnaire`,
      back: `${prototypePath}/accept-terms`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    if (answers.phoneQuestionnaire === 'yes') {
      res.redirect(`${prototypePath}/phone-questionnaire-exit`)
    } else {
      res.redirect(`${prototypePath}/smoker`)
    }
  }
}

exports.phoneQuestionnaireExit_get = (req, res) => {
  renderStopPage(req, res, 'phone-questionnaire-exit', {
    back: `${prototypePath}/phone-questionnaire`
  })
}

/// ------------------------------------------------------------------------ ///
/// Eligibility
/// ------------------------------------------------------------------------ ///

exports.smoker_get = (req, res) => {
  renderQuestion(res, 'smoker', {
    next: `${prototypePath}/smoker`,
    back: `${prototypePath}/phone-questionnaire`,
    cancel: `${prototypePath}/`
  })
}

exports.smoker_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'smoker')

  if (errors.length) {
    renderQuestion(res, 'smoker', {
      next: `${prototypePath}/smoker`,
      back: `${prototypePath}/phone-questionnaire`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    if (['no', 'yes_fewer_than_100'].includes(answers.smoker)) {
      res.redirect(`${prototypePath}/not-eligible-for-screening`)
    } else {
      res.redirect(`${prototypePath}/date-of-birth`)
    }
  }
}

exports.dateOfBirth_get = (req, res) => {
  renderQuestion(res, 'date-of-birth', {
    next: `${prototypePath}/date-of-birth`,
    back: `${prototypePath}/smoker`,
    cancel: `${prototypePath}/`
  })
}

exports.dateOfBirth_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'date-of-birth')
  const dateOfBirth = getDateOfBirth(answers)

  if (errors.length) {
    renderQuestion(res, 'date-of-birth', {
      next: `${prototypePath}/date-of-birth`,
      back: `${prototypePath}/smoker`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    if (!isEligibleForScanAge(dateOfBirth)) {
      res.redirect(`${prototypePath}/not-eligible-for-scan`)
    } else {
      res.redirect(`${prototypePath}/face-to-face-appointment`)
    }
  }
}

exports.faceToFaceAppointment_get = (req, res) => {
  renderQuestion(res, 'face-to-face-appointment', {
    next: `${prototypePath}/face-to-face-appointment`,
    back: `${prototypePath}/date-of-birth`,
    cancel: `${prototypePath}/`
  })
}

exports.faceToFaceAppointment_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'face-to-face-appointment')

  if (errors.length) {
    renderQuestion(res, 'face-to-face-appointment', {
      next: `${prototypePath}/face-to-face-appointment`,
      back: `${prototypePath}/date-of-birth`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    if (answers.faceToFaceAppointment === 'yes') {
      res.redirect(`${prototypePath}/book-appointment`)
    } else {
      res.redirect(`${prototypePath}/height-metric`)
    }
  }
}

exports.notEligibleForScreening_get = (req, res) => {
  renderStopPage(req, res, 'not-eligible-for-screening', {
    back: `${prototypePath}/smoker`,
    cancel: `${prototypePath}/`
  })
}

exports.notEligibleForScan_get = (req, res) => {
  renderStopPage(req, res, 'not-eligible-for-scan', {
    back: `${prototypePath}/date-of-birth`,
    cancel: `${prototypePath}/`
  })
}

exports.bookAppointment_get = (req, res) => {
  renderStopPage(req, res, 'book-appointment', {
    back: `${prototypePath}/face-to-face-appointment`,
    cancel: `${prototypePath}/`
  })
}

/// ------------------------------------------------------------------------ ///
/// About you
/// ------------------------------------------------------------------------ ///

exports.heightMetric_get = (req, res) => {
  renderQuestion(res, 'height-metric', {
    next: `${prototypePath}/height-metric`,
    switchUnits: `${prototypePath}/height-imperial`,
    back: `${prototypePath}/face-to-face-appointment`,
    cancel: `${prototypePath}/`
  })
}

exports.heightMetric_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'height-metric')

  if (errors.length) {
    renderQuestion(res, 'height-metric', {
      next: `${prototypePath}/height-metric`,
      switchUnits: `${prototypePath}/height-imperial`,
      back: `${prototypePath}/face-to-face-appointment`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    delete answers.height?.imperial
    res.redirect(getWeightNext(req, 'metric'))
  }
}

exports.heightImperial_get = (req, res) => {
  renderQuestion(res, 'height-imperial', {
    next: `${prototypePath}/height-imperial`,
    switchUnits: `${prototypePath}/height-metric`,
    back: `${prototypePath}/face-to-face-appointment`,
    cancel: `${prototypePath}/`
  })
}

exports.heightImperial_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'height-imperial')

  if (errors.length) {
    renderQuestion(res, 'height-imperial', {
      next: `${prototypePath}/height-imperial`,
      switchUnits: `${prototypePath}/height-metric`,
      back: `${prototypePath}/face-to-face-appointment`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    delete answers.height?.metric
    res.redirect(getWeightNext(req, 'imperial'))
  }
}

exports.weightMetric_get = (req, res) => {
  const back = getHeightBack(req)

  renderQuestion(res, 'weight-metric', {
    next: `${prototypePath}/weight-metric`,
    switchUnits: `${prototypePath}/weight-imperial`,
    back,
    cancel: `${prototypePath}/`
  })
}

exports.weightMetric_post = (req, res) => {
  const { answers } = req.session.data
  const back = getHeightBack(req)
  const errors = validateQuestion(answers, 'weight-metric')

  if (errors.length) {
    renderQuestion(res, 'weight-metric', {
      next: `${prototypePath}/weight-metric`,
      switchUnits: `${prototypePath}/weight-imperial`,
      back,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    delete answers.weight?.imperial
    res.redirect(`${prototypePath}/gender`)
  }
}

exports.weightImperial_get = (req, res) => {
  const back = getHeightBack(req)

  renderQuestion(res, 'weight-imperial', {
    next: `${prototypePath}/weight-imperial`,
    switchUnits: `${prototypePath}/weight-metric`,
    back,
    cancel: `${prototypePath}/`
  })
}

exports.weightImperial_post = (req, res) => {
  const { answers } = req.session.data
  const back = getHeightBack(req)
  const errors = validateQuestion(answers, 'weight-imperial')

  if (errors.length) {
    renderQuestion(res, 'weight-imperial', {
      next: `${prototypePath}/weight-imperial`,
      switchUnits: `${prototypePath}/weight-metric`,
      back,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    delete answers.weight?.metric
    res.redirect(`${prototypePath}/gender`)
  }
}

exports.gender_get = (req, res) => {
  const back = getWeightBack(req)

  renderQuestion(res, 'gender', {
    next: `${prototypePath}/gender`,
    back,
    cancel: `${prototypePath}/`
  })
}

exports.gender_post = (req, res) => {
  const { answers } = req.session.data
  const back = getWeightBack(req)
  const errors = validateQuestion(answers, 'gender')

  if (errors.length) {
    renderQuestion(res, 'gender', {
      next: `${prototypePath}/gender`,
      back,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    res.redirect(`${prototypePath}/sex`)
  }
}

exports.sex_get = (req, res) => {
  renderQuestion(res, 'sex', {
    next: `${prototypePath}/sex`,
    back: `${prototypePath}/gender`,
    cancel: `${prototypePath}/`
  })
}

exports.sex_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'sex')

  if (errors.length) {
    renderQuestion(res, 'sex', {
      next: `${prototypePath}/sex`,
      back: `${prototypePath}/gender`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    res.redirect(`${prototypePath}/ethnicity`)
  }
}

exports.ethnicity_get = (req, res) => {
  renderQuestion(res, 'ethnicity', {
    next: `${prototypePath}/ethnicity`,
    back: `${prototypePath}/sex`,
    cancel: `${prototypePath}/`
  })
}

exports.ethnicity_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'ethnicity')

  if (errors.length) {
    renderQuestion(res, 'ethnicity', {
      next: `${prototypePath}/ethnicity`,
      back: `${prototypePath}/sex`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    res.redirect(`${prototypePath}/education`)
  }
}

exports.education_get = (req, res) => {
  renderQuestion(res, 'education', {
    next: `${prototypePath}/education`,
    back: `${prototypePath}/ethnicity`,
    cancel: `${prototypePath}/`
  })
}

exports.education_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'education')

  if (errors.length) {
    renderQuestion(res, 'education', {
      next: `${prototypePath}/education`,
      back: `${prototypePath}/ethnicity`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    res.redirect(`${prototypePath}/smoking-history`)
  }
}

exports.smokingHistory_get = (req, res) => {
  renderInterstitialPage(req, res, 'smoking-history', {
    next: `${prototypePath}/smoking-duration`,
    back: `${prototypePath}/education`,
    cancel: `${prototypePath}/`
  })
}

/// ------------------------------------------------------------------------ ///
/// Your health
/// ------------------------------------------------------------------------ ///

exports.respiratoryConditions_get = (req, res) => {
  const answers = req.session.data.answers || {}
  const back = getLastSmokingTypeStepBack(answers)

  renderQuestion(res, 'respiratory-conditions', {
    next: `${prototypePath}/respiratory-conditions`,
    back,
    cancel: `${prototypePath}/`
  })
}

exports.respiratoryConditions_post = (req, res) => {
  const { answers } = req.session.data
  const back = getLastSmokingTypeStepBack(answers)
  const errors = validateQuestion(answers, 'respiratory-conditions')

  if (errors.length) {
    renderQuestion(res, 'respiratory-conditions', {
      next: `${prototypePath}/respiratory-conditions`,
      back,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    res.redirect(`${prototypePath}/asbestos`)
  }
}

exports.asbestos_get = (req, res) => {
  const { answers } = req.session.data

  renderQuestionPage(res, 'asbestos', {
    next: `${prototypePath}/asbestos`,
    back: `${prototypePath}/respiratory-conditions`,
    cancel: `${prototypePath}/`
  }, [], answers)
}

exports.asbestos_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestions(answers, getQuestionPageIds('asbestos', answers))

  if (errors.length) {
    renderQuestionPage(res, 'asbestos', {
      next: `${prototypePath}/asbestos`,
      back: `${prototypePath}/respiratory-conditions`,
      cancel: `${prototypePath}/`
    }, errors, answers)
  } else {
    res.redirect(`${prototypePath}/cancer-diagnosis`)
  }
}

exports.cancerDiagnosis_get = (req, res) => {
  renderQuestion(res, 'cancer-diagnosis', {
    next: `${prototypePath}/cancer-diagnosis`,
    back: `${prototypePath}/asbestos`,
    cancel: `${prototypePath}/`
  })
}

exports.cancerDiagnosis_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'cancer-diagnosis')

  if (errors.length) {
    renderQuestion(res, 'cancer-diagnosis', {
      next: `${prototypePath}/cancer-diagnosis`,
      back: `${prototypePath}/asbestos`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    res.redirect(`${prototypePath}/cancer-diagnosis-relatives`)
  }
}

/// ------------------------------------------------------------------------ ///
/// Family history
/// ------------------------------------------------------------------------ ///

exports.cancerDiagnosisRelatives_get = (req, res) => {
  renderQuestion(res, 'cancer-diagnosis-relatives', {
    next: `${prototypePath}/cancer-diagnosis-relatives`,
    back: `${prototypePath}/cancer-diagnosis`,
    cancel: `${prototypePath}/`
  })
}

exports.cancerDiagnosisRelatives_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'cancer-diagnosis-relatives')

  if (errors.length) {
    renderQuestion(res, 'cancer-diagnosis-relatives', {
      next: `${prototypePath}/cancer-diagnosis-relatives`,
      back: `${prototypePath}/cancer-diagnosis`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    if (answers.cancerDiagnosisRelatives === 'yes') {
      res.redirect(`${prototypePath}/cancer-diagnosis-relatives-age`)
    } else {
      delete answers.cancerDiagnosisRelativesAge
      res.redirect(`${prototypePath}/check-your-answers`)
    }
  }
}

exports.cancerDiagnosisRelativesAge_get = (req, res) => {
  renderQuestion(res, 'cancer-diagnosis-relatives-age', {
    next: `${prototypePath}/cancer-diagnosis-relatives-age`,
    back: `${prototypePath}/cancer-diagnosis-relatives`,
    cancel: `${prototypePath}/`
  })
}

exports.cancerDiagnosisRelativesAge_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'cancer-diagnosis-relatives-age')

  if (errors.length) {
    renderQuestion(res, 'cancer-diagnosis-relatives-age', {
      next: `${prototypePath}/cancer-diagnosis-relatives-age`,
      back: `${prototypePath}/cancer-diagnosis-relatives`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    res.redirect(`${prototypePath}/check-your-answers`)
  }
}

/// ------------------------------------------------------------------------ ///
/// Smoking habits
/// ------------------------------------------------------------------------ ///

exports.smokingDuration_get = (req, res) => {
  const answers = req.session.data.answers || {}

  renderQuestionPage(res, 'smoking-duration', {
    next: `${prototypePath}/smoking-duration`,
    back: `${prototypePath}/smoking-history`,
    cancel: `${prototypePath}/`
  }, [], answers)
}

exports.smokingDuration_post = (req, res) => {
  const answers = req.session.data.answers || {}
  const errors = validateQuestions(answers, getQuestionPageIds('smoking-duration', answers))

  if (errors.length) {
    renderQuestionPage(res, 'smoking-duration', {
      next: `${prototypePath}/smoking-duration`,
      back: `${prototypePath}/smoking-history`,
      cancel: `${prototypePath}/`
    }, errors, answers)
  } else {
    if (!getQuestionPageIds('smoking-duration', answers).includes('age-stopped-smoking')) {
      delete answers.ageStoppedSmoking
    }

    if (answers.periodsStoppedSmoking === 'no') {
      delete answers.yearsStoppedSmoking
    }

    res.redirect(`${prototypePath}/smoking-type`)
  }
}

/// ------------------------------------------------------------------------ ///
/// Tobacco
/// ------------------------------------------------------------------------ ///

exports.smokingType_get = (req, res) => {
  const answers = req.session.data.answers || {}

  renderQuestion(res, 'smoking-type', {
    next: `${prototypePath}/smoking-type`,
    back: `${prototypePath}/smoking-duration`,
    cancel: `${prototypePath}/`
  }, [], getSmokingTypeQuestionOverrides(answers))
}

exports.smokingType_post = (req, res) => {
  const answers = req.session.data.answers || {}
  const errors = validateQuestion(answers, 'smoking-type')

  if (errors.length) {
    renderQuestion(res, 'smoking-type', {
      next: `${prototypePath}/smoking-type`,
      back: `${prototypePath}/smoking-duration`,
      cancel: `${prototypePath}/`
    }, errors, getSmokingTypeQuestionOverrides(answers))
  } else {
    const selectedTypes = Array.isArray(answers.smokingType)
      ? answers.smokingType
      : [answers.smokingType].filter(Boolean)
    deleteUnselectedSmokingTypeAnswers(answers)
    deleteInapplicableYearsSmokedAnswers(answers)
    if (answers.smoker === 'yes_previous') {
      getSelectedSmokingTypes(answers).forEach((type) => {
        delete answers[type]?.smokingStatus
      })
    }
    const steps = getSmokingTypeSteps(answers)

    if (selectedTypes.includes('none')) {
      res.redirect(`${prototypePath}/smoking-type-exit`)
    } else if (steps.length) {
      res.redirect(getSmokingTypeStepUrl(steps[0]))
    } else {
      res.redirect(`${prototypePath}/smoking-type`)
    }
  }
}

exports.yearsSmoked_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'years-smoked')
}

exports.yearsSmoked_post = (req, res) => {
  postSmokingTypeQuestion(req, res, 'years-smoked', (req, step) => {
    deleteUnselectedYearsSmokedAnswer(req.session.data.answers, step)
  })
}

exports.smokingFrequency_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'smoking-frequency')
}

exports.smokingFrequency_post = (req, res) => {
  postSmokingTypeQuestion(req, res, 'smoking-frequency')
}

exports.smokingQuantity_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'smoking-quantity')
}

exports.smokingQuantity_post = (req, res) => {
  postSmokingTypeQuestion(req, res, 'smoking-quantity', (req, step) => {
    deleteUnselectedSmokingQuantityOtherAnswer(req.session.data.answers, step)
  })
}

exports.smokingTypeExit_get = (req, res) => {
  renderStopPage(req, res, 'smoking-type-exit', {
    back: `${prototypePath}/smoking-type`
  })
}

exports.smokingTypeSummary_get = (req, res) => {
  const answers = req.session.data?.answers || {}
  const type = req.query.type
  const selectedTypes = getSelectedSmokingTypes(answers)

  if (!selectedTypes.includes(type)) {
    res.redirect(`${prototypePath}/smoking-type`)
    return
  }

  const smokingType = (getSmokingValueLabels().smokingType[type] || 'this type of tobacco').toLowerCase()
  const smokingTypeCaption = (getSmokingTypeHeadings(type).caption || `${smokingType} smoking`).toLowerCase()

  renderSummaryPage(req, res, 'smoking-type-summary', getSmokingTypeSummaryActions(type, getSmokingTypeSteps(answers)), {
    heading: {
      title: `Check your answers about ${smokingType}`
    },
    description: `Check the answers you gave for ${smokingTypeCaption}. If any of the details are wrong, you can change them.`,
    summary: {
      tobaccoTypes: [type]
    }
  })
}

exports.smokingStatus_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'smoking-status')
}

exports.smokingStatus_post = (req, res) => {
  const { step, steps } = getSmokingTypeStep(req, 'smoking-status')
  const errors = step ? validateSmokingTypeQuestion(req, 'smoking-status', step) : []

  if (!step) {
    const fallbackStep = getFormerSmokerFallbackStep(req, 'smoking-status', steps)

    if (fallbackStep) {
      res.redirect(getSmokingTypeStepUrl(fallbackStep))
      return
    }

    res.redirect(`${prototypePath}/smoking-type`)
    return
  }

  if (errors.length) {
    renderSmokingTypeQuestion(req, res, 'smoking-status', errors)
  } else {
    res.redirect(getSmokingTypeActions(step, steps).onward)
  }
}

exports.smokingChange_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'smoking-change')
}

exports.smokingChange_post = (req, res) => {
  const { step, steps } = getSmokingTypeStep(req, 'smoking-change')
  const { answers } = req.session.data
  const errors = step ? validateSmokingTypeQuestion(req, 'smoking-change', step) : []

  if (!step) {
    res.redirect(`${prototypePath}/smoking-type`)
    return
  }

  deleteUnselectedSmokingChangeAnswers(answers[step.type])

  if (errors.length) {
    renderSmokingTypeQuestion(req, res, 'smoking-change', errors)
  } else {
    res.redirect(getSmokingTypeActions(step, steps).onward)
  }
}

exports.smokingFrequencyChange_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'smoking-frequency-change')
}

exports.smokingFrequencyChange_post = (req, res) => {
  postSmokingTypeQuestion(req, res, 'smoking-frequency-change')
}

exports.smokingQuantityChange_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'smoking-quantity-change')
}

exports.smokingQuantityChange_post = (req, res) => {
  postSmokingTypeQuestion(req, res, 'smoking-quantity-change', (req, step) => {
    deleteUnselectedSmokingQuantityOtherAnswer(req.session.data.answers, step, 'quantity')
  })
}

exports.smokingYearsChange_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'smoking-years-change')
}

exports.smokingYearsChange_post = (req, res) => {
  postSmokingTypeQuestion(req, res, 'smoking-years-change')
}

/// ------------------------------------------------------------------------ ///
/// Check your answers
/// ------------------------------------------------------------------------ ///

exports.checkYourAnswers_get = (req, res) => {
  const { answers } = req.session.data
  const back = getFamilyHistoryBack(answers)

  res.render(view('check-your-answers'), {
    checkYourAnswers: getCheckYourAnswers(answers),
    actions: {
      next: `${prototypePath}/check-your-answers`,
      back,
      cancel: `${prototypePath}/`
    }
  })
}

exports.checkYourAnswers_post = (req, res) => {
  res.redirect(`${prototypePath}/confirmation`)
}

/// ------------------------------------------------------------------------ ///
/// Confirmation
/// ------------------------------------------------------------------------ ///

exports.confirmation_get = (req, res) => {
  res.render(view('confirmation'))
}
