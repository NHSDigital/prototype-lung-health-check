const { getDateOfBirth, isEligibleForScanAge } = require('../lib/eligibility')
const { renderQuestion, prototypePath, view } = require('../lib/question-renderer')
const { getCheckYourAnswers } = require('../lib/summary')
const {
  deleteUnselectedShishaSettingAnswers,
  deleteUnselectedSmokingQuantityOtherAnswer,
  deleteUnselectedSmokingChangeAnswers,
  deleteUnselectedSmokingTypeAnswers,
  getFormerSmokerFallbackStep,
  getSelectedSmokingTypes,
  getSmokingTypeActions,
  getSmokingTypeQuestionOverrides,
  getSmokingTypeStep,
  getSmokingTypeSteps,
  getSmokingTypeStepUrl,
  renderSmokingTypeQuestion,
  validateSmokingTypeQuestion
} = require('../lib/tobacco-flow')
const { getHeightBack, getWeightBack, getWeightNext } = require('../lib/unit-navigation')
const { validateQuestion } = require('../lib/question-validator')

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
  res.render(view('questions/phone-questionnaire-exit'), {
    actions: {
      back: `${prototypePath}/phone-questionnaire`
    }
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
  res.render(view('questions/not-eligible-for-screening'), {
    actions: {
      back: `${prototypePath}/smoker`,
      cancel: `${prototypePath}/`
    }
  })
}

exports.notEligibleForScan_get = (req, res) => {
  res.render(view('questions/not-eligible-for-scan'), {
    actions: {
      back: `${prototypePath}/date-of-birth`,
      cancel: `${prototypePath}/`
    }
  })
}

exports.bookAppointment_get = (req, res) => {
  res.render(view('questions/book-appointment'), {
    actions: {
      back: `${prototypePath}/face-to-face-appointment`,
      cancel: `${prototypePath}/`
    }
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
    res.redirect(`${prototypePath}/respiratory-conditions`)
  }
}

/// ------------------------------------------------------------------------ ///
/// Your health
/// ------------------------------------------------------------------------ ///

exports.respiratoryConditions_get = (req, res) => {
  renderQuestion(res, 'respiratory-conditions', {
    next: `${prototypePath}/respiratory-conditions`,
    back: `${prototypePath}/education`,
    cancel: `${prototypePath}/`
  })
}

exports.respiratoryConditions_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'respiratory-conditions')

  if (errors.length) {
    renderQuestion(res, 'respiratory-conditions', {
      next: `${prototypePath}/respiratory-conditions`,
      back: `${prototypePath}/education`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    res.redirect(`${prototypePath}/asbestos-at-work`)
  }
}

exports.asbestosAtWork_get = (req, res) => {
  renderQuestion(res, 'asbestos-at-work', {
    next: `${prototypePath}/asbestos-at-work`,
    back: `${prototypePath}/respiratory-conditions`,
    cancel: `${prototypePath}/`
  })
}

exports.asbestosAtWork_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'asbestos-at-work')

  if (errors.length) {
    renderQuestion(res, 'asbestos-at-work', {
      next: `${prototypePath}/asbestos-at-work`,
      back: `${prototypePath}/respiratory-conditions`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    res.redirect(`${prototypePath}/asbestos-at-home`)
  }
}

exports.asbestosAtHome_get = (req, res) => {
  renderQuestion(res, 'asbestos-at-home', {
    next: `${prototypePath}/asbestos-at-home`,
    back: `${prototypePath}/asbestos-at-work`,
    cancel: `${prototypePath}/`
  })
}

exports.asbestosAtHome_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'asbestos-at-home')

  if (errors.length) {
    renderQuestion(res, 'asbestos-at-home', {
      next: `${prototypePath}/asbestos-at-home`,
      back: `${prototypePath}/asbestos-at-work`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    res.redirect(`${prototypePath}/cancer-diagnosis`)
  }
}

exports.cancerDiagnosis_get = (req, res) => {
  renderQuestion(res, 'cancer-diagnosis', {
    next: `${prototypePath}/cancer-diagnosis`,
    back: `${prototypePath}/asbestos-at-work`,
    cancel: `${prototypePath}/`
  })
}

exports.cancerDiagnosis_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'cancer-diagnosis')

  if (errors.length) {
    renderQuestion(res, 'cancer-diagnosis', {
      next: `${prototypePath}/cancer-diagnosis`,
      back: `${prototypePath}/asbestos-at-work`,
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
      res.redirect(`${prototypePath}/age-started-smoking`)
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
    res.redirect(`${prototypePath}/age-started-smoking`)
  }
}

/// ------------------------------------------------------------------------ ///
/// Smoking habits
/// ------------------------------------------------------------------------ ///

exports.ageStartedSmoking_get = (req, res) => {
  const { answers } = req.session.data
  const back = answers?.cancerDiagnosisRelativesAge ? `${prototypePath}/cancer-diagnosis-relatives-age` : `${prototypePath}/cancer-diagnosis-relatives`

  renderQuestion(res, 'age-started-smoking', {
    next: `${prototypePath}/age-started-smoking`,
    back,
    cancel: `${prototypePath}/`
  })
}

exports.ageStartedSmoking_post = (req, res) => {
  const { answers } = req.session.data
  const back = answers?.cancerDiagnosisRelativesAge ? `${prototypePath}/cancer-diagnosis-relatives-age` : `${prototypePath}/cancer-diagnosis-relatives`

  const errors = validateQuestion(answers, 'age-started-smoking')

  // TODO:
  // If not answered, throw error
  // If the age started smoking is older than person's age
  // based on date of birth, throw error

  if (errors.length) {
    renderQuestion(res, 'age-started-smoking', {
      next: `${prototypePath}/age-started-smoking`,
      back,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    if (answers.smoker === 'yes_previous') {
      res.redirect(`${prototypePath}/age-stopped-smoking`)
    } else {
      delete answers.ageStoppedSmoking
      res.redirect(`${prototypePath}/periods-stopped-smoking`)
    }
  }
}

exports.ageStoppedSmoking_get = (req, res) => {
  const { answers } = req.session.data

  if (answers.smoker !== 'yes_previous') {
    res.redirect(`${prototypePath}/periods-stopped-smoking`)
    return
  }

  renderQuestion(res, 'age-stopped-smoking', {
    next: `${prototypePath}/age-stopped-smoking`,
    back: `${prototypePath}/age-started-smoking`,
    cancel: `${prototypePath}/`
  })
}

exports.ageStoppedSmoking_post = (req, res) => {
  const { answers } = req.session.data
  const errors = validateQuestion(answers, 'age-stopped-smoking')

  if (answers.smoker !== 'yes_previous') {
    delete answers.ageStoppedSmoking
    res.redirect(`${prototypePath}/periods-stopped-smoking`)
    return
  }

  // TODO:
  // If not answered, throw error
  // If the age stopped smoking is older than person's age
  // based on date of birth, throw error

  if (errors.length) {
    renderQuestion(res, 'age-stopped-smoking', {
      next: `${prototypePath}/age-stopped-smoking`,
      back: `${prototypePath}/age-started-smoking`,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
    res.redirect(`${prototypePath}/periods-stopped-smoking`)
  }
}

exports.periodsStoppedSmoking_get = (req, res) => {
  const answers = req.session.data.answers || {}
  const back = answers.smoker === 'yes_previous' ? `${prototypePath}/age-stopped-smoking` : `${prototypePath}/age-started-smoking`

  renderQuestion(res, 'periods-stopped-smoking', {
    next: `${prototypePath}/periods-stopped-smoking`,
    back,
    cancel: `${prototypePath}/`
  })
}

exports.periodsStoppedSmoking_post = (req, res) => {
  const answers = req.session.data.answers || {}
  const back = answers.smoker === 'yes_previous' ? `${prototypePath}/age-stopped-smoking` : `${prototypePath}/age-started-smoking`
  const errors = validateQuestion(answers, 'periods-stopped-smoking')

  if (errors.length) {
    renderQuestion(res, 'periods-stopped-smoking', {
      next: `${prototypePath}/periods-stopped-smoking`,
      back,
      cancel: `${prototypePath}/`
    }, errors)
  } else {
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
    back: `${prototypePath}/periods-stopped-smoking`,
    cancel: `${prototypePath}/`
  }, [], getSmokingTypeQuestionOverrides(answers))
}

exports.smokingType_post = (req, res) => {
  const answers = req.session.data.answers || {}
  const errors = validateQuestion(answers, 'smoking-type')

  if (errors.length) {
    renderQuestion(res, 'smoking-type', {
      next: `${prototypePath}/smoking-type`,
      back: `${prototypePath}/periods-stopped-smoking`,
      cancel: `${prototypePath}/`
    }, errors, getSmokingTypeQuestionOverrides(answers))
  } else {
    const selectedTypes = Array.isArray(answers.smokingType)
      ? answers.smokingType
      : [answers.smokingType].filter(Boolean)
    deleteUnselectedSmokingTypeAnswers(answers)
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

exports.smokingTypeExit_get = (req, res) => {
  res.render(view('questions/smoking-type-exit'), {
    actions: {
      back: `${prototypePath}/smoking-type`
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

exports.yearsSmoked_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'years-smoked')
}

exports.yearsSmoked_post = (req, res) => {
  const { step, steps } = getSmokingTypeStep(req, 'years-smoked')
  const errors = step ? validateSmokingTypeQuestion(req, 'years-smoked', step) : []

  if (!step) {
    res.redirect(`${prototypePath}/smoking-type`)
    return
  }

  if (errors.length) {
    renderSmokingTypeQuestion(req, res, 'years-smoked', errors)
  } else {
    res.redirect(getSmokingTypeActions(step, steps).onward)
  }
}

exports.smokingFrequency_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'smoking-frequency')
}

exports.smokingFrequency_post = (req, res) => {
  const { step, steps } = getSmokingTypeStep(req, 'smoking-frequency')
  const errors = step ? validateSmokingTypeQuestion(req, 'smoking-frequency', step) : []

  if (!step) {
    res.redirect(`${prototypePath}/smoking-type`)
    return
  }

  if (errors.length) {
    renderSmokingTypeQuestion(req, res, 'smoking-frequency', errors)
  } else {
    res.redirect(getSmokingTypeActions(step, steps).onward)
  }
}

exports.smokingQuantity_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'smoking-quantity')
}

exports.smokingQuantity_post = (req, res) => {
  const { step, steps } = getSmokingTypeStep(req, 'smoking-quantity')
  deleteUnselectedSmokingQuantityOtherAnswer(req.session.data.answers, step)
  const errors = step ? validateSmokingTypeQuestion(req, 'smoking-quantity', step) : []

  if (!step) {
    res.redirect(`${prototypePath}/smoking-type`)
    return
  }

  if (errors.length) {
    renderSmokingTypeQuestion(req, res, 'smoking-quantity', errors)
  } else {
    res.redirect(getSmokingTypeActions(step, steps).onward)
  }
}

exports.smokingSetting_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'smoking-setting')
}

exports.smokingSetting_post = (req, res) => {
  const { step, steps } = getSmokingTypeStep(req, 'smoking-setting')
  const { answers } = req.session.data
  const errors = step ? validateSmokingTypeQuestion(req, 'smoking-setting', step) : []

  if (!step) {
    res.redirect(`${prototypePath}/smoking-type`)
    return
  }

  deleteUnselectedShishaSettingAnswers(answers[step.type])

  if (errors.length) {
    renderSmokingTypeQuestion(req, res, 'smoking-setting', errors)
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
  const { step, steps } = getSmokingTypeStep(req, 'smoking-frequency-change')
  const errors = step ? validateSmokingTypeQuestion(req, 'smoking-frequency-change', step) : []

  if (!step) {
    res.redirect(`${prototypePath}/smoking-type`)
    return
  }

  if (errors.length) {
    renderSmokingTypeQuestion(req, res, 'smoking-frequency-change', errors)
  } else {
    res.redirect(getSmokingTypeActions(step, steps).onward)
  }
}

exports.smokingQuantityChange_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'smoking-quantity-change')
}

exports.smokingQuantityChange_post = (req, res) => {
  const { step, steps } = getSmokingTypeStep(req, 'smoking-quantity-change')
  deleteUnselectedSmokingQuantityOtherAnswer(req.session.data.answers, step, 'quantity')
  const errors = step ? validateSmokingTypeQuestion(req, 'smoking-quantity-change', step) : []

  if (!step) {
    res.redirect(`${prototypePath}/smoking-type`)
    return
  }

  if (errors.length) {
    renderSmokingTypeQuestion(req, res, 'smoking-quantity-change', errors)
  } else {
    res.redirect(getSmokingTypeActions(step, steps).onward)
  }
}

exports.smokingYearsChange_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'smoking-years-change')
}

exports.smokingYearsChange_post = (req, res) => {
  const { step, steps } = getSmokingTypeStep(req, 'smoking-years-change')
  const errors = step ? validateSmokingTypeQuestion(req, 'smoking-years-change', step) : []

  if (!step) {
    res.redirect(`${prototypePath}/smoking-type`)
    return
  }

  if (errors.length) {
    renderSmokingTypeQuestion(req, res, 'smoking-years-change', errors)
  } else {
    res.redirect(getSmokingTypeActions(step, steps).onward)
  }
}

/// ------------------------------------------------------------------------ ///
/// Check your answers
/// ------------------------------------------------------------------------ ///

exports.checkYourAnswers_get = (req, res) => {
  const { answers } = req.session.data
  const smokingSteps = getSmokingTypeSteps(answers)
  const lastSmokingStep = smokingSteps[smokingSteps.length - 1]

  res.render(view('check-your-answers'), {
    checkYourAnswers: getCheckYourAnswers(answers),
    actions: {
      next: `${prototypePath}/check-your-answers`,
      back: lastSmokingStep ? getSmokingTypeStepUrl(lastSmokingStep) : `${prototypePath}/smoking-type`,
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
