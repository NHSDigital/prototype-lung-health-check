const { getQuestionPages } = require('./question-pages')
const { validateQuestion } = require('./question-validator')
const { outsideAgeRange } = require('./eligibility')

// Keep the order in pages.yaml for navigation, validation and Check your answers.
function journey (answers, questionPages = getQuestionPages()) {
  const pages = []
  for (const page of questionPages) {
    if (page.id === 'quit-smoking' && answers.smokingStatus !== 'quit') continue
    pages.push(page)
    if (page.id === 'date-of-birth' && outsideAgeRange(answers)) break
    if (page.id === 'smoking-type' && answers.smokingType?.includes('none')) break
    if (page.id === 'smoking-status' && answers.smokingStatus === 'few') break
  }
  return pages
}

function nextMissing (pages, answers) {
  const missing = pages.find(page => validateQuestion(page.questions[0], answers))
  return missing?.id || 'check-your-answers'
}

// An edit can hide later questions or make an age or break length invalid.
function updateAnswers (answers, submitted) {
  Object.assign(answers, submitted)
  const questionPages = getQuestionPages()
  const pages = journey(answers, questionPages)
  for (const page of questionPages) {
    const [question] = page.questions
    if (!pages.includes(page) || validateQuestion(question, answers)) {
      delete answers[question.answerKey]
    }
  }
  if (answers.breaks !== 'yes') delete answers.yearsStopped
  return pages
}

module.exports = { journey, nextMissing, updateAnswers }
