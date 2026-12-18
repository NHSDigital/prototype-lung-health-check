const { getDateOfBirth, getAge, smokingSpan } = require('./eligibility')

const clean = input => typeof input === 'string' ? input.trim() : ''
const positiveInteger = value => /^\d+$/.test(value) && Number(value) > 0

function readAnswer (question, body) {
  const { answerKey, type } = question
  const value = body[answerKey]

  if (type === 'date') {
    const parts = question.input.items.map(({ answerKey }) => [answerKey, clean(value?.[answerKey])])
    return { [answerKey]: Object.fromEntries(parts) }
  }
  if (type === 'multiple') {
    const selected = [...new Set([].concat(value || []).filter(item => item !== '_unchecked'))]
    return { [answerKey]: question.id === 'accept-terms' ? selected[0] : selected }
  }

  const answer = { [answerKey]: clean(value) }
  const conditional = question.items.find(item => item.value === value)?.conditionalInput
  if (conditional) answer[conditional.answerKey] = clean(body[conditional.answerKey])
  return answer
}

function validateQuestion (question, answers) {
  const { id, input, errors, items } = question
  const value = answers[question.answerKey]
  const error = (key, field = id) => ({ text: errors[key].text, href: '#' + field })
  const validOption = choice => items.some(item => item.value && item.value === choice)

  switch (id) {
    case 'date-of-birth': {
      const missing = input.items.find(part => !value?.[part.answerKey])
      if (missing) return error('required', missing.id)
      const date = getDateOfBirth(answers)
      if (!/^\d{1,2}$/.test(value.day) || !/^\d{1,2}$/.test(value.month) || !/^\d{4}$/.test(value.year) || !date) {
        return error('invalid', input.items[0].id)
      }
      if (date > new Date()) return error('future', input.items[0].id)
      break
    }
    case 'smoking-type':
      if (!value?.length || !value.every(validOption)) return error('required')
      if (value.length > 1 && items.some(item => item.behaviour === 'exclusive' && value.includes(item.value))) {
        return error('exclusive')
      }
      break
    case 'started-smoking':
    case 'quit-smoking':
      if (!value) return error('required')
      if (!positiveInteger(value)) return error('invalid')
      if (Number(value) > getAge(getDateOfBirth(answers))) return error('max')
      if (id === 'quit-smoking' && Number(value) < Number(answers.startAge)) return error('min')
      break
    default: {
      if (!validOption(value)) return error('required')
      const conditional = items.find(item => item.value === value).conditionalInput
      if (conditional) {
        const years = answers[conditional.answerKey]
        if (!positiveInteger(years)) return error('invalid', conditional.id)
        if (Number(years) > smokingSpan(answers)) return error('max', conditional.id)
      }
    }
  }
}

module.exports = { readAnswer, validateQuestion }
