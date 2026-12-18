const { getDateOfBirth } = require('./eligibility')
const { url } = require('./settings')

function summaryRows (pages, answers) {
  const rows = []
  function add (id, label, value) {
    rows.push({
      key: { text: label },
      value,
      actions: {
        items: [{ text: 'Change', href: url(id) + '?change=true', visuallyHiddenText: label }]
      }
    })
  }

  for (const page of pages) {
    if (page.id === 'accept-terms') continue
    const [{ type, input, items, answerKey }] = page.questions
    const answer = answers[answerKey]
    if (type === 'date') {
      add(page.id, input.label, { text: getDateOfBirth(answers).toLocaleDateString('en-GB', { dateStyle: 'long' }) })
    } else if (type === 'multiple') {
      const selected = items.filter(item => answer.includes(item.value))
      const list = selected.map(item => `<li>${item.text}</li>`).join('')
      add(page.id, input.label, selected[0].behaviour === 'exclusive'
        ? { text: selected[0].text }
        : { html: `<ul class="nhsuk-list nhsuk-list--bullet">${list}</ul>` })
    } else {
      const option = items.find(item => item.value === answer)
      add(page.id, input.label, { text: option?.text || answer })
      const conditional = option?.conditionalInput
      if (conditional) add(page.id, conditional.label, { text: answers[conditional.answerKey] })
    }
  }
  return rows
}

module.exports = { summaryRows }
