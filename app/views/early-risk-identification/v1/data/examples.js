// Keep example ages stable when the page index is used in later years.
function exampleAnswers (example) {
  const dateOfBirth = { day: '1', month: '1', year: String(new Date().getFullYear() - 60) }
  const basic = { acceptTerms: 'yes', dateOfBirth }
  const smoker = { ...basic, smokingType: ['cigarettes', 'pipes'] }

  switch (example) {
    case 'age':
      return { ...basic, dateOfBirth: { ...dateOfBirth, year: String(new Date().getFullYear() - 50) } }
    case 'never':
      return { ...basic, smokingType: ['none'] }
    case 'few':
      return { ...smoker, smokingStatus: 'few' }
    case 'current':
      return { ...smoker, smokingStatus: 'current', startAge: '35', breaks: 'no' }
    case 'quit':
      return { ...smoker, smokingStatus: 'quit', startAge: '15', quitAge: '56', breaks: 'yes', yearsStopped: '5' }
  }
}

module.exports = { exampleAnswers }
