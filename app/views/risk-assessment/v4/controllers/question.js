const { nhsukDate } = require('../../../../filters/dates')

const version = 'v4'

const view = (template) => {
  return `risk-assessment/${version}/views/${template}`
}

const getHeightBack = (req) => {
  const { answers } = req.session.data

  return answers?.height?.imperial ? `/risk-assessment/${version}/height-imperial` : `/risk-assessment/${version}/height-metric`
}

const getWeightBack = (req) => {
  const { answers } = req.session.data

  return answers?.weight?.imperial ? `/risk-assessment/${version}/weight-imperial` : `/risk-assessment/${version}/weight-metric`
}

const getWeightNext = (req, defaultUnit) => {
  const { answers } = req.session.data

  if (answers?.weight?.imperial) {
    return `/risk-assessment/${version}/weight-imperial`
  }

  if (answers?.weight?.metric) {
    return `/risk-assessment/${version}/weight-metric`
  }

  return `/risk-assessment/${version}/weight-${defaultUnit}`
}

const getDateOfBirth = (answers) => {
  const day = Number(answers?.dateOfBirth?.day)
  const month = Number(answers?.dateOfBirth?.month)
  const year = Number(answers?.dateOfBirth?.year)

  if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year)) {
    return false
  }

  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return false
  }

  return date
}

const getAge = (dateOfBirth) => {
  const today = new Date()
  let age = today.getFullYear() - dateOfBirth.getFullYear()
  const monthDiff = today.getMonth() - dateOfBirth.getMonth()

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
    age--
  }

  return age
}

const isEligibleForScanAge = (dateOfBirth) => {
  const age = getAge(dateOfBirth)

  return age >= 55 && age <= 74
}

const smokingTypes = {
  cigarettes: {
    caption: 'Cigarette smoking',
    statusHeading: 'Do you currently smoke cigarettes?',
    frequencyHeading: 'How often do you smoke cigarettes?',
    quantityHeading: 'How many cigarettes do you currently smoke in a normal day?',
    changeHeading: 'Has the number of cigarettes you normally smoke changed over time?',
    quantityUnit: 'cigarettes',
    singularSuffix: 'cigarette',
    suffix: 'cigarettes'
  },
  rolling_tobacco: {
    caption: 'Rolling tobacco smoking',
    statusHeading: 'Do you currently smoke rolling tobacco or roll-ups?',
    frequencyHeading: 'How often do you smoke rolling tobacco or roll-ups?',
    quantityHeading: 'How much rolling tobacco do you currently smoke in a normal week?',
    changeHeading: 'Has the amount of rolling tobacco you normally smoke changed over time?',
    quantityUnit: 'rolling tobacco'
  },
  pipes: {
    caption: 'Pipe smoking',
    statusHeading: 'Do you currently smoke a pipe?',
    frequencyHeading: 'How often do you smoke a pipe?',
    quantityHeading: 'How many full pipe loads do you currently smoke in a normal day?',
    changeHeading: 'Has the number of full pipe loads you normally smoke changed over time?',
    quantityUnit: 'full pipe loads',
    singularSuffix: 'full pipe load',
    suffix: 'full pipe loads'
  },
  small_cigars: {
    caption: 'Small cigar smoking',
    statusHeading: 'Do you currently smoke small cigars?',
    frequencyHeading: 'How often do you smoke small cigars?',
    quantityHeading: 'How many small cigars do you currently smoke in a normal day?',
    changeHeading: 'Has the number of small cigars you normally smoke changed over time?',
    quantityUnit: 'small cigars',
    singularSuffix: 'small cigar',
    suffix: 'small cigars'
  },
  medium_cigars: {
    caption: 'Medium cigar smoking',
    statusHeading: 'Do you currently smoke medium cigars?',
    frequencyHeading: 'How often do you smoke medium cigars?',
    quantityHeading: 'How many medium cigars do you currently smoke in a normal day?',
    changeHeading: 'Has the number of medium cigars you normally smoke changed over time?',
    quantityUnit: 'medium cigars',
    singularSuffix: 'medium cigar',
    suffix: 'medium cigars'
  },
  large_cigars: {
    caption: 'Large cigar smoking',
    statusHeading: 'Do you currently smoke large cigars?',
    frequencyHeading: 'How often do you smoke large cigars?',
    quantityHeading: 'How many large cigars do you currently smoke in a normal day?',
    changeHeading: 'Has the number of large cigars you normally smoke changed over time?',
    quantityUnit: 'large cigars',
    singularSuffix: 'large cigar',
    suffix: 'large cigars'
  },
  cigarillos: {
    caption: 'Cigarillo smoking',
    statusHeading: 'Do you currently smoke cigarillos?',
    frequencyHeading: 'How often do you smoke cigarillos?',
    quantityHeading: 'How many cigarillos do you currently smoke in a normal day?',
    changeHeading: 'Has the number of cigarillos you normally smoke changed over time?',
    quantityUnit: 'cigarillos',
    singularSuffix: 'cigarillo',
    suffix: 'cigarillos'
  },
  shisha: {
    caption: 'Shisha smoking',
    statusHeading: 'Do you currently smoke shisha?',
    settingHeading: 'Do you usually smoke shisha in a group or on your own?',
    frequencyHeading: 'How often do you smoke shisha?',
    quantityHeading: 'How many hours do you currently smoke shisha in a normal day?',
    quantityUnit: 'hours',
    singularSuffix: 'hour',
    suffix: 'hours'
  }
}

const nextStepAfterSmokingTypes = `/risk-assessment/${version}/check-your-answers`

const smokingChangeTypes = {
  greater: {
    answerKey: 'smokingChangeIncrease',
    label: 'more'
  },
  fewer: {
    answerKey: 'smokingChangeDecrease',
    label: 'fewer'
  }
}

const shishaSmokingSettings = {
  group: {
    label: 'In a group',
    headingText: 'in a group'
  },
  individual: {
    label: 'By myself',
    headingText: 'by yourself'
  }
}

const getSelectedSmokingTypes = (answers = {}) => {
  const selectedTypes = Array.isArray(answers.smokingType)
    ? answers.smokingType
    : [answers.smokingType].filter(Boolean)

  return Object.keys(smokingTypes).filter((type) => selectedTypes.includes(type))
}

const deleteUnselectedSmokingTypeAnswers = (answers = {}) => {
  const selectedTypes = getSelectedSmokingTypes(answers)

  Object.keys(smokingTypes).forEach((type) => {
    if (!selectedTypes.includes(type)) {
      delete answers[type]
    }
  })
}

const getSelectedSmokingChanges = (answer = {}) => {
  const selectedChanges = Array.isArray(answer.smokingChange)
    ? answer.smokingChange
    : [answer.smokingChange].filter(Boolean)

  return Object.keys(smokingChangeTypes).filter((change) => selectedChanges.includes(change))
}

const deleteUnselectedSmokingChangeAnswers = (answer = {}) => {
  const selectedChanges = getSelectedSmokingChanges(answer)

  Object.entries(smokingChangeTypes).forEach(([change, changeType]) => {
    if (!selectedChanges.includes(change)) {
      delete answer[changeType.answerKey]
    }
  })
}

const getSelectedShishaSettings = (answer = {}) => {
  const selectedSettings = Array.isArray(answer.smokingSetting)
    ? answer.smokingSetting
    : [answer.smokingSetting].filter(Boolean)

  return Object.keys(shishaSmokingSettings).filter((setting) => selectedSettings.includes(setting))
}

const deleteUnselectedShishaSettingAnswers = (answer = {}) => {
  const selectedSettings = getSelectedShishaSettings(answer)

  Object.keys(shishaSmokingSettings).forEach((setting) => {
    if (!selectedSettings.includes(setting)) {
      delete answer[setting]
    }
  })
}

const getSmokingTypeSteps = (answers = {}) => {
  const includeSmokingStatus = answers.smoker !== 'yes_previous'
  const selectedTypes = getSelectedSmokingTypes(answers)
  const includeYearsSmoked = selectedTypes.length > 1

  return selectedTypes.flatMap((type) => {
    const steps = []
    const answer = answers[type] || {}

    if (includeSmokingStatus) {
      steps.push({ page: 'smoking-status', type })
    }

    if (includeYearsSmoked) {
      steps.push({ page: 'years-smoked', type })
    }

    if (type === 'shisha') {
      steps.push({ page: 'smoking-setting', type })
      getSelectedShishaSettings(answer).forEach((setting) => {
        steps.push({ page: 'smoking-frequency', type, setting })
        steps.push({ page: 'smoking-quantity', type, setting })
      })
    } else {
      steps.push({ page: 'smoking-frequency', type })
      steps.push({ page: 'smoking-quantity', type })
      steps.push({ page: 'smoking-change', type })
      getSelectedSmokingChanges(answer).forEach((change) => {
        steps.push({ page: 'smoking-frequency-change', type, change })
        steps.push({ page: 'smoking-quantity-change', type, change })
        steps.push({ page: 'smoking-years-change', type, change })
      })
    }

    return steps
  })
}

const getSmokingTypeStepUrl = (step) => {
  const searchParams = new URLSearchParams({ type: step.type })

  if (step.change) {
    searchParams.set('change', step.change)
  }

  if (step.setting) {
    searchParams.set('setting', step.setting)
  }

  return `/risk-assessment/${version}/${step.page}?${searchParams}`
}

const formatDateOfBirth = (dateOfBirth = {}) => {
  if (!dateOfBirth.day || !dateOfBirth.month || !dateOfBirth.year) {
    return ''
  }

  return nhsukDate(
    `${dateOfBirth.year}-${String(dateOfBirth.month).padStart(2, '0')}-${String(dateOfBirth.day).padStart(2, '0')}`
  )
}

const formatHeight = (height = {}) => {
  if (height.metric) {
    return `${height.metric} cm`
  }

  if (height.imperial?.feet || height.imperial?.inches) {
    return `${height.imperial.feet || 0} feet ${height.imperial.inches || 0} inches`
  }

  return ''
}

const formatWeight = (weight = {}) => {
  if (weight.metric) {
    return `${weight.metric} kg`
  }

  if (weight.imperial?.stones || weight.imperial?.pounds) {
    return `${weight.imperial.stones || 0} stone ${weight.imperial.pounds || 0} pounds`
  }

  return ''
}

const valueLabels = {
  asbestosAtHome: {
    yes: 'Yes',
    no: 'No'
  },
  asbestosAtWork: {
    yes: 'Yes',
    no: 'No'
  },
  cancerDiagnosis: {
    yes: 'Yes',
    no: 'No'
  },
  cancerDiagnosisRelatives: {
    yes: 'Yes',
    no: 'No',
    do_not_know: 'I do not know'
  },
  cancerDiagnosisRelativesAge: {
    yes: 'Yes, they were younger than 60',
    no: 'No, they were 60 or older',
    do_not_know: 'I do not know'
  },
  education: {
    before_15: 'I finished school before the age of 15',
    gcse: 'GCSEs',
    a_level: 'A-levels',
    further_education: 'Further education',
    undergraduate_degree: 'Undergraduate degree',
    postgraduate_degree: 'Postgraduate degree',
    prefer_not_to_say: 'I prefer not to say'
  },
  ethnicity: {
    asian_or_asian_british: 'Asian or Asian British',
    'black_african_caribbean_or_black british': 'Black, African, Caribbean or Black British',
    mixed_or_multiple_ethnic_groups: 'Mixed or multiple ethnic groups',
    white: 'White',
    other_ethnic_group: 'Other ethnic group',
    prefer_not_to_say: 'I prefer not to say'
  },
  faceToFaceAppointment: {
    yes: 'Yes',
    no: 'No'
  },
  gender: {
    female: 'Female',
    male: 'Male',
    non_binary: 'Non-binary',
    prefer_not_to_say: 'I prefer not to say'
  },
  periodsStoppedSmoking: {
    yes: 'Yes',
    no: 'No'
  },
  respiratoryConditions: {
    pneumonia: 'Pneumonia',
    emphysema: 'Emphysema',
    bronchitis: 'Bronchitis',
    tuberculosis: 'Tuberculosis (TB)',
    chronic_obstructive_pulmonary_disease: 'Chronic obstructive pulmonary disease (COPD)',
    no: 'No, I have not had any of these respiratory conditions'
  },
  sex: {
    female: 'Female',
    male: 'Male'
  },
  smoker: {
    yes_current: 'Yes, I currently smoke',
    yes_previous: 'Yes, I used to smoke',
    yes_fewer_than_100: 'Yes, but I have smoked fewer than 100 cigarettes in my lifetime',
    no: 'No, I have never smoked'
  },
  smokingChange: {
    greater: 'Yes, I used to smoke more',
    fewer: 'Yes, I used to smoke fewer',
    no: 'No, it has not changed'
  },
  smokingFrequency: {
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
    yearly: 'Yearly'
  },
  smokingStatus: {
    yes: 'Yes',
    no: 'No'
  },
  smokingQuantityRollingTobacco: {
    less_than_10: 'Less than 10g',
    '10_to_30': '10g to 30g',
    '31_to_50': '31g to 50g',
    '51_to_75': '51g to 75g',
    '76_to_100': '76g to 100g',
    more_than_100: 'More than 100g'
  },
  smokingSetting: {
    group: 'In a group',
    individual: 'By myself'
  },
  smokingType: {
    cigarettes: 'Cigarettes',
    rolling_tobacco: 'Rolling tobacco, or roll-ups',
    pipes: 'Pipes',
    small_cigars: 'Small cigars',
    medium_cigars: 'Medium cigars',
    large_cigars: 'Large cigars',
    cigarillos: 'Cigarillos',
    shisha: 'Shisha',
    none: 'I have not smoked any of these types of tobacco'
  }
}

const formatValue = (value, labels) => {
  if (!value) {
    return ''
  }

  const values = Array.isArray(value) ? value : [value]

  return values.map((item) => labels?.[item] || item).join(', ')
}

const makeSummaryRow = ({ key, value, html, href, visuallyHiddenText }) => {
  if (!value && !html) {
    return false
  }

  return {
    key: {
      text: key
    },
    value: html
      ? { html }
      : { text: value },
    actions: {
      items: [
        {
          href,
          text: 'Change',
          visuallyHiddenText: visuallyHiddenText || key
        }
      ]
    }
  }
}

const makeSummaryRows = (rows) => rows.filter(Boolean)

const formatQuantity = (value, singular, plural) => {
  return `${value} ${Number(value) === 1 ? singular : plural}`
}

const frequencyPeriods = {
  daily: 'a day',
  weekly: 'a week',
  monthly: 'a month',
  yearly: 'a year'
}

const escapeHtml = (value) => {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const getSmokingQuantity = (type, answer) => {
  if (!answer) {
    return ''
  }

  if (type === 'rolling_tobacco') {
    return valueLabels.smokingQuantityRollingTobacco[answer] || answer
  }

  const smokingType = smokingTypes[type]
  return smokingType?.suffix
    ? formatQuantity(answer, smokingType.singularSuffix || smokingType.suffix, smokingType.suffix)
    : answer
}

const getRollingTobaccoComparisonQuantity = (answer) => {
  const comparisonQuantities = {
    less_than_10: '10g',
    more_than_100: '100g'
  }

  return comparisonQuantities[answer] || getSmokingQuantity('rolling_tobacco', answer)
}

const getSmokingComparisonQuantity = (type, answer) => {
  if (type === 'rolling_tobacco') {
    return getRollingTobaccoComparisonQuantity(answer)
  }

  return getSmokingQuantity(type, answer)
}

const getSmokingCurrentAmount = (type, answer = {}) => {
  const quantity = getSmokingComparisonQuantity(type, answer.smokingQuantity)
  const period = frequencyPeriods[answer.smokingFrequency]

  if (!quantity) {
    return ''
  }

  return [quantity, period].filter(Boolean).join(' ')
}

const isPastSmokingType = (answers = {}, answer = {}) => {
  return answers.smoker === 'yes_previous' || answer.smokingStatus === 'no'
}

const getSmokingChangeLabels = (type, answer = {}, isPast = false) => {
  const amount = getSmokingCurrentAmount(type, answer)
  const fewerLabel = type === 'rolling_tobacco' ? 'less' : 'fewer'
  const defaultLabels = isPast
    ? {
        greater: 'Yes, I smoked more',
        fewer: `Yes, I smoked ${fewerLabel}`,
        no: 'No, it did not change'
      }
    : valueLabels.smokingChange

  if (!amount) {
    return defaultLabels
  }

  return {
    ...defaultLabels,
    greater: `Yes, I ${isPast ? 'smoked' : 'used to smoke'} more than ${amount}`,
    fewer: `Yes, I ${isPast ? 'smoked' : 'used to smoke'} ${fewerLabel} than ${amount}`
  }
}

const getShishaSettingAnswer = (answer = {}, setting) => {
  return setting ? answer[setting] || {} : {}
}

const getPastSmokingHeading = (heading = '') => {
  return heading
    .replace('How often do you smoke', 'How often did you smoke')
    .replace('How many cigarettes do you currently smoke', 'How many cigarettes did you smoke')
    .replace('How much rolling tobacco do you currently smoke', 'How much rolling tobacco did you smoke')
    .replace('How many full pipe loads do you currently smoke', 'How many full pipe loads did you smoke')
    .replace('How many small cigars do you currently smoke', 'How many small cigars did you smoke')
    .replace('How many medium cigars do you currently smoke', 'How many medium cigars did you smoke')
    .replace('How many large cigars do you currently smoke', 'How many large cigars did you smoke')
    .replace('How many cigarillos do you currently smoke', 'How many cigarillos did you smoke')
    .replace('How many hours do you currently smoke', 'How many hours did you smoke')
    .replace('Do you usually smoke', 'Did you usually smoke')
    .replace('Has the number of cigarettes you normally smoke changed over time?', 'Did the number of cigarettes you normally smoked change over time?')
    .replace('Has the amount of rolling tobacco you normally smoke changed over time?', 'Did the amount of rolling tobacco you normally smoked change over time?')
    .replace('Has the number of full pipe loads you normally smoke changed over time?', 'Did the number of full pipe loads you normally smoked change over time?')
    .replace('Has the number of small cigars you normally smoke changed over time?', 'Did the number of small cigars you normally smoked change over time?')
    .replace('Has the number of medium cigars you normally smoke changed over time?', 'Did the number of medium cigars you normally smoked change over time?')
    .replace('Has the number of large cigars you normally smoke changed over time?', 'Did the number of large cigars you normally smoked change over time?')
    .replace('Has the number of cigarillos you normally smoke changed over time?', 'Did the number of cigarillos you normally smoked change over time?')
}

const getSmokingTypeHeadings = (type, isPast = false) => {
  const smokingType = smokingTypes[type]

  if (!smokingType) {
    return {}
  }

  if (!isPast) {
    return smokingType
  }

  return {
    ...smokingType,
    frequencyHeading: getPastSmokingHeading(smokingType.frequencyHeading),
    quantityHeading: getPastSmokingHeading(smokingType.quantityHeading),
    changeHeading: getPastSmokingHeading(smokingType.changeHeading),
    settingHeading: getPastSmokingHeading(smokingType.settingHeading)
  }
}

const getSmokingTypeLabel = (type) => {
  return (valueLabels.smokingType[type] || 'this type of tobacco').replace(', or ', ' or ').toLowerCase()
}

const getYearsSmokedHeading = (type) => {
  return `Roughly how many years have you smoked ${getSmokingTypeLabel(type)}?`
}

const getSmokingStepHeading = (page, type, setting, isPast = false) => {
  const smokingType = smokingTypes[type]
  const shishaSetting = shishaSmokingSettings[setting]

  if (!smokingType) {
    return ''
  }

  if (page === 'years-smoked') {
    return getYearsSmokedHeading(type)
  }

  if (type === 'shisha' && shishaSetting) {
    if (page === 'smoking-frequency') {
      return `How often ${isPast ? 'did' : 'do'} you smoke shisha ${shishaSetting.headingText}?`
    }

    if (page === 'smoking-quantity') {
      return `How many hours ${isPast ? 'did' : 'do'} you ${isPast ? '' : 'currently '}smoke shisha ${shishaSetting.headingText} in a normal day?`
    }
  }

  return getSmokingTypeHeadings(type, isPast)[`${page.replace('smoking-', '')}Heading`] || ''
}

const getSmokingChangeAnswer = (answer = {}, change) => {
  const answerKey = smokingChangeTypes[change]?.answerKey

  return answerKey ? answer[answerKey] || {} : {}
}

const getSmokingChangeComparisonText = (type, change, answer = {}) => {
  const smokingChange = smokingChangeTypes[change]
  const amount = getSmokingCurrentAmount(type, answer)
  const changeLabel = type === 'rolling_tobacco' && change === 'fewer'
    ? 'less'
    : smokingChange?.label

  if (!smokingChange) {
    return ''
  }

  if (!amount) {
    return `when you smoked ${changeLabel}`
  }

  return `when you smoked ${changeLabel} than ${amount}`
}

const getSmokingChangeHeading = (page, type, change, changeAnswer = {}, answer = {}) => {
  const smokingType = smokingTypes[type]
  const smokingChange = smokingChangeTypes[change]

  if (!smokingType || !smokingChange) {
    return ''
  }

  const comparisonText = getSmokingChangeComparisonText(type, change, answer)

  if (page === 'smoking-frequency-change') {
    return `${smokingType.frequencyHeading.replace('How often do you smoke', 'How often did you smoke').replace('?', '')} ${comparisonText}?`
  }

  if (page === 'smoking-quantity-change') {
    return `${smokingType.quantityHeading.replace('do you', 'did you').replace('currently ', '').replace('?', '')} ${comparisonText}?`
  }

  if (page === 'smoking-years-change') {
    const quantity = getSmokingQuantity(type, changeAnswer.quantity) || `[${smokingType.quantityUnit}]`
    return `How many years did you smoke ${quantity} a day?`
  }

  return ''
}

const formatListValue = (value, labels) => {
  if (!value) {
    return {}
  }

  const values = Array.isArray(value) ? value : [value]
  const labelValues = values.map((item) => labels[item] || item)

  if (labelValues.length > 1) {
    return {
      html: `<ul class="nhsuk-list nhsuk-list--bullet">${labelValues.map((label) => `<li>${escapeHtml(label)}</li>`).join('')}</ul>`
    }
  }

  return {
    value: labelValues[0]
  }
}

const getCheckYourAnswers = (answers = {}) => {
  const selectedSmokingTypes = getSelectedSmokingTypes(answers)
  const isFormerSmoker = answers.smoker === 'yes_previous'
  const includeYearsSmoked = selectedSmokingTypes.length > 1

  const tobaccoRows = selectedSmokingTypes.map((type) => {
    const answer = answers[type] || {}
    const isPast = isPastSmokingType(answers, answer)
    const smokingType = getSmokingTypeHeadings(type, isPast)
    const shishaSettingRows = getSelectedShishaSettings(answer).flatMap((setting) => {
      const settingAnswer = getShishaSettingAnswer(answer, setting)

      return [
        makeSummaryRow({
          key: getSmokingStepHeading('smoking-frequency', type, setting, isPast),
          value: formatValue(settingAnswer.smokingFrequency, valueLabels.smokingFrequency),
          href: getSmokingTypeStepUrl({ page: 'smoking-frequency', type, setting })
        }),
        makeSummaryRow({
          key: getSmokingStepHeading('smoking-quantity', type, setting, isPast),
          value: getSmokingQuantity(type, settingAnswer.smokingQuantity),
          href: getSmokingTypeStepUrl({ page: 'smoking-quantity', type, setting })
        })
      ]
    })
    const smokingChangeRows = getSelectedSmokingChanges(answer).flatMap((change) => {
      const changeAnswer = getSmokingChangeAnswer(answer, change)

      return [
        makeSummaryRow({
          key: getSmokingChangeHeading('smoking-frequency-change', type, change, changeAnswer, answer),
          value: formatValue(changeAnswer.frequency, valueLabels.smokingFrequency),
          href: getSmokingTypeStepUrl({ page: 'smoking-frequency-change', type, change })
        }),
        makeSummaryRow({
          key: getSmokingChangeHeading('smoking-quantity-change', type, change, changeAnswer, answer),
          value: getSmokingQuantity(type, changeAnswer.quantity),
          href: getSmokingTypeStepUrl({ page: 'smoking-quantity-change', type, change })
        }),
        makeSummaryRow({
          key: getSmokingChangeHeading('smoking-years-change', type, change, changeAnswer, answer),
          value: changeAnswer.years && formatQuantity(changeAnswer.years, 'year', 'years'),
          href: getSmokingTypeStepUrl({ page: 'smoking-years-change', type, change })
        })
      ]
    })
    const rows = makeSummaryRows([
      !isFormerSmoker && makeSummaryRow({
        key: smokingType.statusHeading,
        value: formatValue(answer.smokingStatus, valueLabels.smokingStatus),
        href: getSmokingTypeStepUrl({ page: 'smoking-status', type })
      }),
      includeYearsSmoked && makeSummaryRow({
        key: getSmokingStepHeading('years-smoked', type),
        value: answer.yearsSmoked && formatQuantity(answer.yearsSmoked, 'year', 'years'),
        href: getSmokingTypeStepUrl({ page: 'years-smoked', type })
      }),
      type === 'shisha' && makeSummaryRow({
        key: smokingType.settingHeading,
        ...formatListValue(answer.smokingSetting, valueLabels.smokingSetting),
        href: getSmokingTypeStepUrl({ page: 'smoking-setting', type })
      }),
      type !== 'shisha' && makeSummaryRow({
        key: smokingType.frequencyHeading,
        value: formatValue(answer.smokingFrequency, valueLabels.smokingFrequency),
        href: getSmokingTypeStepUrl({ page: 'smoking-frequency', type })
      }),
      type !== 'shisha' && makeSummaryRow({
        key: smokingType.quantityHeading,
        value: getSmokingQuantity(type, answer.smokingQuantity),
        href: getSmokingTypeStepUrl({ page: 'smoking-quantity', type })
      }),
      type !== 'shisha' && makeSummaryRow({
        key: smokingType.changeHeading,
        ...formatListValue(answer.smokingChange, getSmokingChangeLabels(type, answer, isPast)),
        href: getSmokingTypeStepUrl({ page: 'smoking-change', type })
      }),
      ...shishaSettingRows,
      ...smokingChangeRows
    ])

    return {
      heading: valueLabels.smokingType[type],
      rows
    }
  }).filter((section) => section.rows.length)

  return {
    eligibility: makeSummaryRows([
      makeSummaryRow({
        key: 'Have you ever smoked tobacco?',
        value: formatValue(answers.smoker, valueLabels.smoker),
        href: `/risk-assessment/${version}/smoker`,
        visuallyHiddenText: 'whether you have ever smoked tobacco'
      }),
      makeSummaryRow({
        key: 'Date of birth',
        value: formatDateOfBirth(answers.dateOfBirth),
        href: `/risk-assessment/${version}/date-of-birth`
      }),
      makeSummaryRow({
        key: 'Do you need to leave the online service and ask for a face-to-face appointment?',
        value: formatValue(answers.faceToFaceAppointment, valueLabels.faceToFaceAppointment),
        href: `/risk-assessment/${version}/face-to-face-appointment`
      })
    ]),
    aboutYou: makeSummaryRows([
      makeSummaryRow({
        key: 'Height',
        value: formatHeight(answers.height),
        href: answers.height?.imperial ? `/risk-assessment/${version}/height-imperial` : `/risk-assessment/${version}/height-metric`
      }),
      makeSummaryRow({
        key: 'Weight',
        value: formatWeight(answers.weight),
        href: answers.weight?.imperial ? `/risk-assessment/${version}/weight-imperial` : `/risk-assessment/${version}/weight-metric`
      }),
      makeSummaryRow({
        key: 'Gender identity',
        value: formatValue(answers.gender, valueLabels.gender),
        href: `/risk-assessment/${version}/gender`
      }),
      makeSummaryRow({
        key: 'Sex at birth',
        value: formatValue(answers.sex, valueLabels.sex),
        href: `/risk-assessment/${version}/sex`
      }),
      makeSummaryRow({
        key: 'Ethnic background',
        value: formatValue(answers.ethnicity, valueLabels.ethnicity),
        href: `/risk-assessment/${version}/ethnicity`
      }),
      makeSummaryRow({
        key: 'Education',
        value: formatValue(answers.education, valueLabels.education),
        href: `/risk-assessment/${version}/education`
      })
    ]),
    health: makeSummaryRows([
      makeSummaryRow({
        key: 'Respiratory conditions',
        ...formatListValue(answers.respiratoryConditions, valueLabels.respiratoryConditions),
        href: `/risk-assessment/${version}/respiratory-conditions`
      }),
      makeSummaryRow({
        key: 'Worked in a job where you might have been exposed to asbestos',
        value: formatValue(answers.asbestosAtWork, valueLabels.asbestosAtWork),
        href: `/risk-assessment/${version}/asbestos-at-work`
      }),
      makeSummaryRow({
        key: 'Lived with anyone who worked with asbestos',
        value: formatValue(answers.asbestosAtHome, valueLabels.asbestosAtHome),
        href: `/risk-assessment/${version}/asbestos-at-home`
      }),
      makeSummaryRow({
        key: 'Ever been diagnosed with cancer',
        value: formatValue(answers.cancerDiagnosis, valueLabels.cancerDiagnosis),
        href: `/risk-assessment/${version}/cancer-diagnosis`
      })
    ]),
    familyHistory: makeSummaryRows([
      makeSummaryRow({
        key: 'Parents, siblings or children diagnosed with lung cancer',
        value: formatValue(answers.cancerDiagnosisRelatives, valueLabels.cancerDiagnosisRelatives),
        href: `/risk-assessment/${version}/cancer-diagnosis-relatives`
      }),
      answers.cancerDiagnosisRelatives === 'yes' && makeSummaryRow({
        key: 'Relatives younger than 60 when diagnosed with lung cancer',
        value: formatValue(answers.cancerDiagnosisRelativesAge, valueLabels.cancerDiagnosisRelativesAge),
        href: `/risk-assessment/${version}/cancer-diagnosis-relatives-age`
      })
    ]),
    smokingHabits: makeSummaryRows([
      makeSummaryRow({
        key: 'Age you started smoking',
        value: answers.ageStartedSmoking && `Age ${answers.ageStartedSmoking}`,
        href: `/risk-assessment/${version}/age-started-smoking`
      }),
      isFormerSmoker && makeSummaryRow({
        key: 'Age you stopped smoking',
        value: answers.ageStoppedSmoking && `Age ${answers.ageStoppedSmoking}`,
        href: `/risk-assessment/${version}/age-stopped-smoking`
      }),
      makeSummaryRow({
        key: 'Stopped smoking for periods of 1 year or longer',
        value: formatValue(answers.periodsStoppedSmoking, valueLabels.periodsStoppedSmoking),
        href: `/risk-assessment/${version}/periods-stopped-smoking`
      }),
      answers.periodsStoppedSmoking === 'yes' && makeSummaryRow({
        key: 'Total number of years you stopped smoking',
        value: answers.yearsStoppedSmoking && formatQuantity(answers.yearsStoppedSmoking, 'year', 'years'),
        href: `/risk-assessment/${version}/periods-stopped-smoking`
      }),
      makeSummaryRow({
        key: 'Types of tobacco smoked',
        ...formatListValue(answers.smokingType, valueLabels.smokingType),
        href: `/risk-assessment/${version}/smoking-type`
      })
    ]),
    tobaccoRows
  }
}

const getSmokingTypeStep = (req, page) => {
  const { answers } = req.session.data
  const steps = getSmokingTypeSteps(answers)
  const queryType = req.query?.type
  const queryChange = req.query?.change
  const querySetting = req.query?.setting
  const step = steps.find((step) => step.page === page && step.type === queryType && step.change === queryChange && step.setting === querySetting) ||
    steps.find((step) => step.page === page && step.type === queryType && !step.change && !step.setting) ||
    steps.find((step) => step.page === page)

  return { step, steps }
}

const getFormerSmokerFallbackStep = (req, page, steps) => {
  if (page !== 'smoking-status' || req.session.data.answers?.smoker !== 'yes_previous') {
    return false
  }

  return steps.find((step) => step.type === req.query?.type) || steps[0]
}

const getSmokingTypeQuestionText = (answers = {}) => {
  if (answers.smoker === 'yes_previous') {
    return {
      title: 'The type of tobacco you have smoked',
      legend: 'What have you smoked?'
    }
  }

  return {
    title: 'The type of tobacco you smoke or used to smoke',
    legend: 'What do you or have you smoked?'
  }
}

const getSmokingTypeActions = (step, steps) => {
  const index = steps.findIndex((item) => item.page === step.page && item.type === step.type && item.change === step.change && item.setting === step.setting)
  const previousStep = steps[index - 1]
  const nextStep = steps[index + 1]

  return {
    next: getSmokingTypeStepUrl(step),
    back: previousStep ? getSmokingTypeStepUrl(previousStep) : `/risk-assessment/${version}/smoking-type`,
    onward: nextStep ? getSmokingTypeStepUrl(nextStep) : nextStepAfterSmokingTypes,
    cancel: `/risk-assessment/${version}/`
  }
}

const renderSmokingTypeQuestion = (req, res, page, errors = []) => {
  const { step, steps } = getSmokingTypeStep(req, page)

  if (!step) {
    const fallbackStep = getFormerSmokerFallbackStep(req, page, steps)

    if (fallbackStep) {
      res.redirect(getSmokingTypeStepUrl(fallbackStep))
      return
    }

    res.redirect(`/risk-assessment/${version}/smoking-type`)
    return
  }

  const answer = req.session.data.answers[step.type] || {}
  const isPast = isPastSmokingType(req.session.data.answers, answer)
  const changeAnswer = getSmokingChangeAnswer(answer, step.change)
  const settingAnswer = getShishaSettingAnswer(answer, step.setting)

  res.render(view(`questions/${page}`), {
    type: step.type,
    change: step.change,
    setting: step.setting,
    smokingType: getSmokingTypeHeadings(step.type, isPast),
    smokingChange: smokingChangeTypes[step.change],
    smokingChangeLabels: getSmokingChangeLabels(step.type, answer, isPast),
    smokingSetting: shishaSmokingSettings[step.setting],
    changeAnswer,
    settingAnswer,
    isPastSmokingType: isPast,
    questionHeading: getSmokingStepHeading(page, step.type, step.setting, isPast),
    changeHeading: getSmokingChangeHeading(page, step.type, step.change, changeAnswer, answer),
    errors,
    actions: getSmokingTypeActions(step, steps)
  })
}

/// ------------------------------------------------------------------------ ///
///
/// ------------------------------------------------------------------------ ///

exports.acceptTerms_get = (req, res) => {
  res.render(view('questions/accept-terms'), {
    actions: {
      next: `/risk-assessment/${version}/accept-terms`,
      cancel: `/risk-assessment/${version}`
    }
  })
}

exports.acceptTerms_post = (req, res) => {
  const errors = []

  if (errors.length) {
    res.render(view('questions/accept-terms'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/accept-terms`,
        cancel: `/risk-assessment/${version}`
      }
    })
  } else {
    res.redirect(`/risk-assessment/${version}/phone-questionnaire`)
  }
}

exports.phoneQuestionnaire_get = (req, res) => {
  res.render(view('questions/phone-questionnaire'), {
    actions: {
      next: `/risk-assessment/${version}/phone-questionnaire`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.phoneQuestionnaire_post = (req, res) => {
  const { answers } = req.session.data
  const errors = []

  if (errors.length) {
    res.render(view('questions/phone-questionnaire'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/phone-questionnaire`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    if (answers.phoneQuestionnaire === 'yes') {
      res.redirect(`/risk-assessment/${version}/phone-questionnaire-exit`)
    } else {
      res.redirect(`/risk-assessment/${version}/smoker`)
    }
  }
}

exports.phoneQuestionnaireExit_get = (req, res) => {
  res.render(view('questions/phone-questionnaire-exit'), {
    actions: {
      back: `/risk-assessment/${version}/phone-questionnaire`
    }
  })
}

/// ------------------------------------------------------------------------ ///
/// Eligibility
/// ------------------------------------------------------------------------ ///

exports.smoker_get = (req, res) => {
  res.render(view('questions/smoker'), {
    actions: {
      next: `/risk-assessment/${version}/smoker`,
      back: `/risk-assessment/${version}/phone-questionnaire`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.smoker_post = (req, res) => {
  const { answers } = req.session.data
  const errors = []

  if (errors.length) {
    res.render(view('questions/smoker'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/smoker`,
        back: `/risk-assessment/${version}/phone-questionnaire`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    if (['no', 'yes_fewer_than_100'].includes(answers.smoker)) {
      res.redirect(`/risk-assessment/${version}/not-eligible-for-screening`)
    } else {
      res.redirect(`/risk-assessment/${version}/date-of-birth`)
    }
  }
}

exports.dateOfBirth_get = (req, res) => {
  res.render(view('questions/date-of-birth'), {
    actions: {
      next: `/risk-assessment/${version}/date-of-birth`,
      back: `/risk-assessment/${version}/smoker`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.dateOfBirth_post = (req, res) => {
  const { answers } = req.session.data
  const errors = []
  const dateOfBirth = getDateOfBirth(answers)

  if (!dateOfBirth) {
    errors.push({
      text: 'Enter a real date of birth',
      href: '#dateOfBirth-day'
    })
  }

  if (errors.length) {
    res.render(view('questions/date-of-birth'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/date-of-birth`,
        back: `/risk-assessment/${version}/smoker`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    if (!isEligibleForScanAge(dateOfBirth)) {
      res.redirect(`/risk-assessment/${version}/not-eligible-for-scan`)
    } else {
      res.redirect(`/risk-assessment/${version}/face-to-face-appointment`)
    }
  }
}

exports.faceToFaceAppointment_get = (req, res) => {
  res.render(view('questions/face-to-face-appointment'), {
    actions: {
      next: `/risk-assessment/${version}/face-to-face-appointment`,
      back: `/risk-assessment/${version}/date-of-birth`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.faceToFaceAppointment_post = (req, res) => {
  const { answers } = req.session.data
  const errors = []

  if (errors.length) {
    res.render(view('questions/face-to-face-appointment'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/face-to-face-appointment`,
        back: `/risk-assessment/${version}/date-of-birth`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    if (answers.faceToFaceAppointment === 'yes') {
      res.redirect(`/risk-assessment/${version}/book-appointment`)
    } else {
      res.redirect(`/risk-assessment/${version}/height-metric`)
    }
  }
}

exports.notEligibleForScreening_get = (req, res) => {
  res.render(view('questions/not-eligible-for-screening'), {
    actions: {
      back: `/risk-assessment/${version}/smoker`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.notEligibleForScan_get = (req, res) => {
  res.render(view('questions/not-eligible-for-scan'), {
    actions: {
      back: `/risk-assessment/${version}/date-of-birth`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.bookAppointment_get = (req, res) => {
  res.render(view('questions/book-appointment'), {
    actions: {
      back: `/risk-assessment/${version}/face-to-face-appointment`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

/// ------------------------------------------------------------------------ ///
/// About you
/// ------------------------------------------------------------------------ ///

exports.heightMetric_get = (req, res) => {
  res.render(view('questions/height-metric'), {
    actions: {
      next: `/risk-assessment/${version}/height-metric`,
      switchUnits: `/risk-assessment/${version}/height-imperial`,
      back: `/risk-assessment/${version}/face-to-face-appointment`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.heightMetric_post = (req, res) => {
  const { answers } = req.session.data
  const errors = []

  if (errors.length) {
    res.render(view('questions/height-metric'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/height-metric`,
        switchUnits: `/risk-assessment/${version}/height-imperial`,
        back: `/risk-assessment/${version}/face-to-face-appointment`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    delete answers.height?.imperial
    res.redirect(getWeightNext(req, 'metric'))
  }
}

exports.heightImperial_get = (req, res) => {
  res.render(view('questions/height-imperial'), {
    actions: {
      next: `/risk-assessment/${version}/height-imperial`,
      switchUnits: `/risk-assessment/${version}/height-metric`,
      back: `/risk-assessment/${version}/face-to-face-appointment`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.heightImperial_post = (req, res) => {
  const { answers } = req.session.data
  const errors = []

  if (errors.length) {
    res.render(view('questions/height-imperial'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/height-imperial`,
        switchUnits: `/risk-assessment/${version}/height-metric`,
        back: `/risk-assessment/${version}/face-to-face-appointment`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    delete answers.height?.metric
    res.redirect(getWeightNext(req, 'imperial'))
  }
}

exports.weightMetric_get = (req, res) => {
  const back = getHeightBack(req)

  res.render(view('questions/weight-metric'), {
    actions: {
      next: `/risk-assessment/${version}/weight-metric`,
      switchUnits: `/risk-assessment/${version}/weight-imperial`,
      back,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.weightMetric_post = (req, res) => {
  const { answers } = req.session.data
  const back = getHeightBack(req)
  const errors = []

  if (errors.length) {
    res.render(view('questions/weight-metric'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/weight-metric`,
        switchUnits: `/risk-assessment/${version}/weight-imperial`,
        back,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    delete answers.weight?.imperial
    res.redirect(`/risk-assessment/${version}/gender`)
  }
}

exports.weightImperial_get = (req, res) => {
  const back = getHeightBack(req)

  res.render(view('questions/weight-imperial'), {
    actions: {
      next: `/risk-assessment/${version}/weight-imperial`,
      switchUnits: `/risk-assessment/${version}/weight-metric`,
      back,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.weightImperial_post = (req, res) => {
  const { answers } = req.session.data
  const back = getHeightBack(req)
  const errors = []

  if (errors.length) {
    res.render(view('questions/weight-imperial'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/weight-imperial`,
        switchUnits: `/risk-assessment/${version}/weight-metric`,
        back,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    delete answers.weight?.metric
    res.redirect(`/risk-assessment/${version}/gender`)
  }
}

exports.gender_get = (req, res) => {
  const back = getWeightBack(req)

  res.render(view('questions/gender'), {
    actions: {
      next: `/risk-assessment/${version}/gender`,
      back,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.gender_post = (req, res) => {
  const back = getWeightBack(req)
  const errors = []

  if (errors.length) {
    res.render(view('questions/gender'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/gender`,
        back,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    res.redirect(`/risk-assessment/${version}/sex`)
  }
}

exports.sex_get = (req, res) => {
  res.render(view('questions/sex'), {
    actions: {
      next: `/risk-assessment/${version}/sex`,
      back: `/risk-assessment/${version}/gender`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.sex_post = (req, res) => {
  const errors = []

  if (errors.length) {
    res.render(view('questions/sex'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/sex`,
        back: `/risk-assessment/${version}/gender`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    res.redirect(`/risk-assessment/${version}/ethnicity`)
  }
}

exports.ethnicity_get = (req, res) => {
  res.render(view('questions/ethnicity'), {
    actions: {
      next: `/risk-assessment/${version}/ethnicity`,
      back: `/risk-assessment/${version}/gender`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.ethnicity_post = (req, res) => {
  const errors = []

  if (errors.length) {
    res.render(view('questions/ethnicity'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/ehtnicity`,
        back: `/risk-assessment/${version}/gender`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    res.redirect(`/risk-assessment/${version}/education`)
  }
}

exports.education_get = (req, res) => {
  res.render(view('questions/education'), {
    actions: {
      next: `/risk-assessment/${version}/education`,
      back: `/risk-assessment/${version}/ethnicity`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.education_post = (req, res) => {
  const errors = []

  if (errors.length) {
    res.render(view('questions/education'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/education`,
        back: `/risk-assessment/${version}/ethnicity`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    res.redirect(`/risk-assessment/${version}/respiratory-conditions`)
  }
}

/// ------------------------------------------------------------------------ ///
/// Your health
/// ------------------------------------------------------------------------ ///

exports.respiratoryConditions_get = (req, res) => {
  res.render(view('questions/respiratory-conditions'), {
    actions: {
      next: `/risk-assessment/${version}/respiratory-conditions`,
      back: `/risk-assessment/${version}/education`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.respiratoryConditions_post = (req, res) => {
  const errors = []

  if (errors.length) {
    res.render(view('questions/respiratory-conditions'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/respiratory-conditions`,
        back: `/risk-assessment/${version}/education`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    res.redirect(`/risk-assessment/${version}/asbestos-at-work`)
  }
}

exports.asbestosAtWork_get = (req, res) => {
  res.render(view('questions/asbestos-at-work'), {
    actions: {
      next: `/risk-assessment/${version}/asbestos-at-work`,
      back: `/risk-assessment/${version}/respiratory-conditions`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.asbestosAtWork_post = (req, res) => {
  const errors = []

  if (errors.length) {
    res.render(view('questions/asbestos-at-work'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/asbestos-at-work`,
        back: `/risk-assessment/${version}/respiratory-conditions`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    res.redirect(`/risk-assessment/${version}/asbestos-at-home`)
  }
}

exports.asbestosAtHome_get = (req, res) => {
  res.render(view('questions/asbestos-at-home'), {
    actions: {
      next: `/risk-assessment/${version}/asbestos-at-home`,
      back: `/risk-assessment/${version}/asbestos-at-work`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.asbestosAtHome_post = (req, res) => {
  const errors = []

  if (errors.length) {
    res.render(view('questions/asbestos-at-home'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/asbestos-at-home`,
        back: `/risk-assessment/${version}/asbestos-at-work`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    res.redirect(`/risk-assessment/${version}/cancer-diagnosis`)
  }
}

exports.cancerDiagnosis_get = (req, res) => {
  res.render(view('questions/cancer-diagnosis'), {
    actions: {
      next: `/risk-assessment/${version}/cancer-diagnosis`,
      back: `/risk-assessment/${version}/asbestos-at-work`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.cancerDiagnosis_post = (req, res) => {
  const errors = []

  if (errors.length) {
    res.render(view('questions/cancer-diagnosis'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/cancer-diagnosis`,
        back: `/risk-assessment/${version}/asbestos-at-work`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    res.redirect(`/risk-assessment/${version}/cancer-diagnosis-relatives`)
  }
}

/// ------------------------------------------------------------------------ ///
/// Family history
/// ------------------------------------------------------------------------ ///

exports.cancerDiagnosisRelatives_get = (req, res) => {
  res.render(view('questions/cancer-diagnosis-relatives'), {
    actions: {
      next: `/risk-assessment/${version}/cancer-diagnosis-relatives`,
      back: `/risk-assessment/${version}/cancer-diagnosis`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.cancerDiagnosisRelatives_post = (req, res) => {
  const { answers } = req.session.data
  const errors = []

  if (errors.length) {
    res.render(view('questions/cancer-diagnosis-relatives'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/cancer-diagnosis-relatives`,
        back: `/risk-assessment/${version}/cancer-diagnosis`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    if (answers.cancerDiagnosisRelatives === 'yes') {
      res.redirect(`/risk-assessment/${version}/cancer-diagnosis-relatives-age`)
    } else {
      delete answers.cancerDiagnosisRelativesAge
      res.redirect(`/risk-assessment/${version}/age-started-smoking`)
    }
  }
}

exports.cancerDiagnosisRelativesAge_get = (req, res) => {
  res.render(view('questions/cancer-diagnosis-relatives-age'), {
    actions: {
      next: `/risk-assessment/${version}/cancer-diagnosis-relatives-age`,
      back: `/risk-assessment/${version}/cancer-diagnosis-relatives`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.cancerDiagnosisRelativesAge_post = (req, res) => {
  const errors = []

  if (errors.length) {
    res.render(view('questions/cancer-diagnosis-relatives-age'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/cancer-diagnosis-relatives-age`,
        back: `/risk-assessment/${version}/cancer-diagnosis-relatives`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    res.redirect(`/risk-assessment/${version}/age-started-smoking`)
  }
}

/// ------------------------------------------------------------------------ ///
/// Smoking habits
/// ------------------------------------------------------------------------ ///

exports.ageStartedSmoking_get = (req, res) => {
  const { answers } = req.session.data
  const back = answers?.cancerDiagnosisRelativesAge ? `/risk-assessment/${version}/cancer-diagnosis-relatives-age` : `/risk-assessment/${version}/cancer-diagnosis-relatives`

  res.render(view('questions/age-started-smoking'), {
    actions: {
      next: `/risk-assessment/${version}/age-started-smoking`,
      back,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.ageStartedSmoking_post = (req, res) => {
  const { answers } = req.session.data
  const back = answers?.cancerDiagnosisRelativesAge ? `/risk-assessment/${version}/cancer-diagnosis-relatives-age` : `/risk-assessment/${version}/cancer-diagnosis-relatives`

  const errors = []

  // TODO:
  // If not answered, throw error
  // If the age started smoking is older than person's age
  // based on date of birth, throw error

  if (errors.length) {
    res.render(view('questions/age-started-smoking'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/age-started-smoking`,
        back,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    if (answers.smoker === 'yes_previous') {
      res.redirect(`/risk-assessment/${version}/age-stopped-smoking`)
    } else {
      delete answers.ageStoppedSmoking
      res.redirect(`/risk-assessment/${version}/periods-stopped-smoking`)
    }
  }
}

exports.ageStoppedSmoking_get = (req, res) => {
  const { answers } = req.session.data

  if (answers.smoker !== 'yes_previous') {
    res.redirect(`/risk-assessment/${version}/periods-stopped-smoking`)
    return
  }

  res.render(view('questions/age-stopped-smoking'), {
    actions: {
      next: `/risk-assessment/${version}/age-stopped-smoking`,
      back: `/risk-assessment/${version}/age-started-smoking`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.ageStoppedSmoking_post = (req, res) => {
  const { answers } = req.session.data
  const errors = []

  if (answers.smoker !== 'yes_previous') {
    delete answers.ageStoppedSmoking
    res.redirect(`/risk-assessment/${version}/periods-stopped-smoking`)
    return
  }

  // TODO:
  // If not answered, throw error
  // If the age stopped smoking is older than person's age
  // based on date of birth, throw error

  if (errors.length) {
    res.render(view('questions/age-stopped-smoking'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/age-stopped-smoking`,
        back: `/risk-assessment/${version}/age-started-smoking`,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    res.redirect(`/risk-assessment/${version}/periods-stopped-smoking`)
  }
}

exports.periodsStoppedSmoking_get = (req, res) => {
  const { answers } = req.session.data
  const back = answers.smoker === 'yes_previous' ? `/risk-assessment/${version}/age-stopped-smoking` : `/risk-assessment/${version}/age-started-smoking`

  res.render(view('questions/periods-stopped-smoking'), {
    actions: {
      next: `/risk-assessment/${version}/periods-stopped-smoking`,
      back,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.periodsStoppedSmoking_post = (req, res) => {
  const { answers } = req.session.data
  const back = answers.smoker === 'yes_previous' ? `/risk-assessment/${version}/age-stopped-smoking` : `/risk-assessment/${version}/age-started-smoking`
  const errors = []

  if (errors.length) {
    res.render(view('questions/periods-stopped-smoking'), {
      errors,
      actions: {
        next: `/risk-assessment/${version}/periods-stopped-smoking`,
        back,
        cancel: `/risk-assessment/${version}/`
      }
    })
  } else {
    if (answers.periodsStoppedSmoking === 'no') {
      delete answers.yearsStoppedSmoking
    }
    res.redirect(`/risk-assessment/${version}/smoking-type`)
  }
}

/// ------------------------------------------------------------------------ ///
/// Tobacco
/// ------------------------------------------------------------------------ ///

exports.smokingType_get = (req, res) => {
  const { answers } = req.session.data
  const smokingTypeQuestionText = getSmokingTypeQuestionText(answers)

  res.render(view('questions/smoking-type'), {
    smokingTypeTitle: smokingTypeQuestionText.title,
    smokingTypeLegend: smokingTypeQuestionText.legend,
    actions: {
      next: `/risk-assessment/${version}/smoking-type`,
      back: `/risk-assessment/${version}/periods-stopped-smoking`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.smokingType_post = (req, res) => {
  const { answers } = req.session.data
  const smokingTypeQuestionText = getSmokingTypeQuestionText(answers)
  const errors = []

  if (errors.length) {
    res.render(view('questions/smoking-type'), {
      errors,
      smokingTypeTitle: smokingTypeQuestionText.title,
      smokingTypeLegend: smokingTypeQuestionText.legend,
      actions: {
        next: `/risk-assessment/${version}/smoking-type`,
        back: `/risk-assessment/${version}/periods-stopped-smoking`,
        cancel: `/risk-assessment/${version}/`
      }
    })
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
      res.redirect(`/risk-assessment/${version}/smoking-type-exit`)
    } else if (steps.length) {
      res.redirect(getSmokingTypeStepUrl(steps[0]))
    } else {
      res.redirect(`/risk-assessment/${version}/smoking-type`)
    }
  }
}

exports.smokingTypeExit_get = (req, res) => {
  res.render(view('questions/smoking-type-exit'), {
    actions: {
      back: `/risk-assessment/${version}/smoking-type`
    }
  })
}

exports.smokingStatus_get = (req, res) => {
  renderSmokingTypeQuestion(req, res, 'smoking-status')
}

exports.smokingStatus_post = (req, res) => {
  const { step, steps } = getSmokingTypeStep(req, 'smoking-status')
  const errors = []

  if (!step) {
    const fallbackStep = getFormerSmokerFallbackStep(req, 'smoking-status', steps)

    if (fallbackStep) {
      res.redirect(getSmokingTypeStepUrl(fallbackStep))
      return
    }

    res.redirect(`/risk-assessment/${version}/smoking-type`)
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
  const errors = []

  if (!step) {
    res.redirect(`/risk-assessment/${version}/smoking-type`)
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
  const errors = []

  if (!step) {
    res.redirect(`/risk-assessment/${version}/smoking-type`)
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
  const errors = []

  if (!step) {
    res.redirect(`/risk-assessment/${version}/smoking-type`)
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
  const errors = []

  if (!step) {
    res.redirect(`/risk-assessment/${version}/smoking-type`)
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
  const errors = []

  if (!step) {
    res.redirect(`/risk-assessment/${version}/smoking-type`)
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
  const errors = []

  if (!step) {
    res.redirect(`/risk-assessment/${version}/smoking-type`)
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
  const errors = []

  if (!step) {
    res.redirect(`/risk-assessment/${version}/smoking-type`)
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
  const errors = []

  if (!step) {
    res.redirect(`/risk-assessment/${version}/smoking-type`)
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
      next: `/risk-assessment/${version}/check-your-answers`,
      back: lastSmokingStep ? getSmokingTypeStepUrl(lastSmokingStep) : `/risk-assessment/${version}/smoking-type`,
      cancel: `/risk-assessment/${version}/`
    }
  })
}

exports.checkYourAnswers_post = (req, res) => {
  res.redirect(`/risk-assessment/${version}/confirmation`)
}

/// ------------------------------------------------------------------------ ///
/// Confirmation
/// ------------------------------------------------------------------------ ///

exports.confirmation_get = (req, res) => {
  res.render(view('confirmation'))
}
