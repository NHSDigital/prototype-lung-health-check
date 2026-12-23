const fs = require('node:fs')
const path = require('node:path')
const yaml = require('js-yaml')

const pagesFile = path.join(__dirname, '../data/pages.yaml')
const questionsFile = path.join(__dirname, '../data/questions.yaml')
let cachedPages
let lastModified

// Keep unvalidated input out of the prototype kit's automatic session storage.
function buildQuestion (question, isPageHeading) {
  const { id, answerKey, input = {}, options = [] } = question
  const name = `_answers[${answerKey}]`
  return {
    ...question,
    input: {
      ...input,
      name,
      id,
      isPageHeading,
      hintParam: input.hint && { text: input.hint },
      items: input.items?.map(part => ({
        ...part,
        id: `${answerKey}-${part.answerKey}`,
        name: `${name}[${part.answerKey}]`
      }))
    },
    items: options.map(option => ({
      text: option.label,
      value: option.value,
      divider: option.divider,
      hint: option.hint && { text: option.hint },
      behaviour: option.exclusive ? 'exclusive' : undefined,
      conditionalInput: option.conditionalInput && {
        ...option.conditionalInput,
        name: `_answers[${option.conditionalInput.answerKey}]`
      }
    }))
  }
}

function getPages () {
  const modified = [pagesFile, questionsFile].map(file => fs.statSync(file).mtimeMs).join(':')
  if (modified === lastModified) return cachedPages

  const { questions } = yaml.load(fs.readFileSync(questionsFile, 'utf8'))
  const { pages } = yaml.load(fs.readFileSync(pagesFile, 'utf8'))
  cachedPages = pages.map(page => {
    if (!page.questions) return page

    const question = questions.find(item => item.id === page.questions[0])
    if (!question || page.questions.length !== 1) {
      throw new Error(`Expected one question from questions.yaml for page "${page.id}"`)
    }
    return {
      ...page,
      heading: page.heading || { title: question.input.label },
      questions: [buildQuestion(question, !page.heading)]
    }
  })
  lastModified = modified
  return cachedPages
}

function getQuestionPages () {
  return getPages().filter(page => page.questions)
}

function getPage (id) {
  return getPages().find(page => page.id === id)
}

module.exports = { getPage, getQuestionPages }
