const { getAge, getDateOfBirth, isEligibleForScanAge } = require('../../../risk-assessment/v4_4/lib/eligibility')

function outsideAgeRange (answers) {
  return answers.dateOfBirth && !isEligibleForScanAge(getDateOfBirth(answers))
}

function smokingSpan (answers) {
  const end = answers.smokingStatus === 'quit' ? answers.quitAge : getAge(getDateOfBirth(answers))
  return end - answers.startAge
}

function result (answers) {
  if (outsideAgeRange(answers)) return 'age'
  if (answers.smokingType.includes('none') || answers.smokingStatus === 'few') return 'smoking'

  const years = smokingSpan(answers) - (answers.breaks === 'yes' ? answers.yearsStopped : 0)
  return years >= 30 ? 'higher' : 'lower'
}

module.exports = { getAge, getDateOfBirth, outsideAgeRange, smokingSpan, result }
