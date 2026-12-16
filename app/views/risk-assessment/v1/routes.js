// External dependencies
const express = require('express')
const router = express.Router()

/// //////////////
// Prototype 1 //
/// //////////////

router.post('/relatives-with-cancer-answer', (request, response) => {
  const relativesHaveCancer = request.session.data.relativesHaveCancer
  const smokedRegularly = request.session.data.smokedRegularly

  if (relativesHaveCancer === 'Yes') {
  // If relatives had cancer, ask about their age first
    response.redirect('/risk-assessment/v1/relatives-age-when-diagnosed')
  } else if (relativesHaveCancer === 'No') {
  // No relatives with cancer, route based on smoking status
    if (smokedRegularly === 'Yes-currently') {
      response.redirect('/risk-assessment/v1/how-old-when-started-smoking')
    } else if (smokedRegularly === 'Yes-usedToRegularly') {
      response.redirect('/risk-assessment/v1/how-old-when-started-smoking')
    } else {
    // Fallback to original logic if smoking status unclear
      response.redirect('/risk-assessment/v1/do-you-smoke-now')
    }
  } else {
    response.redirect('/risk-assessment/v1/relatives-with-cancer')
  }
})

router.post('/relatives-age-answer', (request, response) => {
  const smokedRegularly = request.session.data.smokedRegularly

  if (smokedRegularly === 'Yes-currently') {
    response.redirect('/risk-assessment/v1/how-old-when-started-smoking')
  } else if (smokedRegularly === 'Yes-usedToRegularly') {
    response.redirect('/risk-assessment/v1/how-old-when-started-smoking')
  } else {
    // Fallback
    response.redirect('/risk-assessment/v1/do-you-smoke-now')
  }
})

router.get('/start-journey', (request, response) => {
  delete request.session.data
  response.redirect('/risk-assessment/v1/eligibility-have-you-ever-smoked')
})

router.post('/smokedRegularlyAnswer', (request, response) => {
  const smokedRegularly = request.session.data.smokedRegularly
  if (smokedRegularly === 'Yes-currently') {
    response.redirect('/risk-assessment/v1/eligibility-what-is-your-date-of-birth')
  } else if (smokedRegularly === 'Yes-usedToRegularly') {
    response.redirect('/risk-assessment/v1/eligibility-what-is-your-date-of-birth')
  } else if (smokedRegularly === 'Yes-usedToFewTimes') {
    response.redirect('/risk-assessment/v1/drop-out-never-smoked')
  } else if (smokedRegularly === 'No') {
    response.redirect('/risk-assessment/v1/drop-out-never-smoked')
  } else {
    response.redirect('/risk-assessment/v1/eligibility-have-you-ever-smoked')
  }
})

router.post('/smokeNowAnswer', (request, response) => {
  const smokeNow = request.session.data.smokeNow
  if (smokeNow === 'Yes') {
    response.redirect('/risk-assessment/v1/current-smoker-how-many-years')
  } else if (smokeNow === 'No') {
    response.redirect('/risk-assessment/v1/former-smoker-when-quit-smoking')
  } else {
    response.redirect('/risk-assessment/v1/do-you-smoke-now')
  }
})

router.post('/who-should-not-use-answer', (request, response) => {
  const smokeNow = request.session.data.canYouContinue
  if (smokeNow === 'Yes') {
    response.redirect('/risk-assessment/v1/what-is-your-height')
  } else if (smokeNow === 'No') {
    response.redirect('/risk-assessment/v1/drop-out-bmi')
  } else {
    response.redirect('/risk-assessment/v1/who-should-not-use-this-online-service')
  }
})

router.post('/whatDoYouSmokeAnswer', (request, response) => {
  let selectedTobacco = request.session.data.whatSmokeNow

  // Ensure it's an array (single selection becomes array)
  if (!Array.isArray(selectedTobacco)) {
    selectedTobacco = selectedTobacco ? [selectedTobacco] : []
  }

  // Define page mapping in order (matches checkbox order)
  const tobaccoPages = [
    { value: 'Cigarettes', page: 'tobacco-how-many-cigarettes-per-day' },
    { value: 'Rolled cigarettes', page: 'tobacco-rolled-cigarettes-how-many-grams' },
    { value: 'Pipe', page: 'tobacco-pipe-how-many-bowls' },
    { value: 'Cigars', page: 'tobacco-what-size-cigars-do-you-smoke' },
    { value: 'Hookah', page: 'tobacco-hookah-and-shisha' }
  ]

  // Create queue of pages to visit
  const pagesToVisit = []
  tobaccoPages.forEach(function (tobacco) {
    if (selectedTobacco.includes(tobacco.value)) {
      pagesToVisit.push(tobacco.page)
    }
  })

  // Store the queue in session
  request.session.data.tobaccoPageQueue = pagesToVisit
  request.session.data.currentTobaccoPageIndex = 0

  // Redirect to first page or check answers if no pages
  if (pagesToVisit.length > 0) {
    response.redirect('/risk-assessment/v1/' + pagesToVisit[0])
  } else {
    response.redirect('/risk-assessment/v1/check-your-answers')
  }
})

router.post('/dateOfBirthAnswer', (request, response) => {
  const day = request.session.data.dateOfBirth.day
  const month = request.session.data.dateOfBirth.month
  const year = request.session.data.dateOfBirth.year

  // Check if all fields are provided
  if (!day || !month || !year) {
    return response.redirect('/risk-assessment/v1/eligibility-what-is-your-date-of-birth')
  }

  // Calculate age
  const birthDate = new Date(year, month - 1, day) // month is 0-indexed
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }

  // Check age eligibility (55-74 for lung health checks)
  if (age < 55 || age > 74) {
    return response.redirect('/risk-assessment/v1/drop-out-age')
  }

  // If eligible, show the smoking question page
  response.render('risk-assessment/v1/task-list')
})

router.post('/whatDidYouSmokeAnswer', (request, response) => {
  let selectedTobacco = request.session.data.whatDidSmoke

  // Ensure it's an array (single selection becomes array)
  if (!Array.isArray(selectedTobacco)) {
    selectedTobacco = selectedTobacco ? [selectedTobacco] : []
  }

  // Define page mapping for former smokers (same pages, different route name)
  const tobaccoPages = [
    { value: 'Cigarettes', page: 'tobacco-how-many-cigarettes-per-day' },
    { value: 'Rolled cigarettes', page: 'tobacco-rolled-cigarettes-how-many-grams' },
    { value: 'Pipe', page: 'tobacco-pipe-how-many-bowls' },
    { value: 'Cigars', page: 'tobacco-what-size-cigars-do-you-smoke' },
    { value: 'Hookah', page: 'tobacco-hookah-and-shisha' }
  ]

  // Create queue of pages to visit
  const pagesToVisit = []
  tobaccoPages.forEach(function (tobacco) {
    if (selectedTobacco.includes(tobacco.value)) {
      pagesToVisit.push(tobacco.page)
    }
  })

  // Store the queue in session
  request.session.data.tobaccoPageQueue = pagesToVisit
  request.session.data.currentTobaccoPageIndex = 0

  // Redirect to first page or check answers if no pages
  if (pagesToVisit.length > 0) {
    response.redirect('/risk-assessment/v1/' + pagesToVisit[0])
  } else {
    response.redirect('/risk-assessment/v1/check-your-answers')
  }
})

router.post('/tobacco-next', (request, response) => {
  const queue = request.session.data.tobaccoPageQueue || []
  let currentIndex = request.session.data.currentTobaccoPageIndex || 0

  // Move to next page
  currentIndex++
  request.session.data.currentTobaccoPageIndex = currentIndex

  // Check if more pages in queue
  if (currentIndex < queue.length) {
    response.redirect('/risk-assessment/v1/' + queue[currentIndex])
  } else {
    // All tobacco pages completed, go to check answers
    response.redirect('/risk-assessment/v1/check-your-answers')
  }
})
router.post('/ageStartedSmokingAnswer', (request, response) => {
  const smokedRegularly = request.session.data.smokedRegularly

  if (smokedRegularly === 'Yes-currently') {
    response.redirect('/risk-assessment/v1/have-you-ever-stopped-smoking')
  } else if (smokedRegularly === 'Yes-usedToRegularly') {
    response.redirect('/risk-assessment/v1/former-smoker-when-quit-smoking')
  } else {
    // Fallback
    response.redirect('/risk-assessment/v1/how-old-when-started-smoking')
  }
})

router.post('/tobaccoHookahSessionAnswer', (request, response) => {
  let hookahSession = request.session.data.hookahSession

  // If hookahSession is a string (single selection), convert to array
  if (typeof hookahSession === 'string') {
    hookahSession = [hookahSession]
  }

  // Check what was selected and route accordingly
  if (hookahSession && hookahSession.includes('In a group session') && hookahSession.includes('By myself')) {
    // Both selected - go to group first, then individual
    response.redirect('/risk-assessment/v1/tobacco-hookah-how-much-group')
  } else if (hookahSession && hookahSession.includes('In a group session')) {
    // Only group selected
    response.redirect('/risk-assessment/v1/tobacco-hookah-how-much-group')
  } else if (hookahSession && hookahSession.includes('By myself')) {
    // Only individual selected
    response.redirect('/risk-assessment/v1/tobacco-how-much-by-yourself')
  } else {
    // Nothing selected or error - continue to next tobacco type
    response.redirect('/risk-assessment/v1/tobacco-next')
  }
})

router.post('/tobaccoHookahGroupToIndividual', (request, response) => {
  let hookahSession = request.session.data.hookahSession

  // Convert to array if needed
  if (typeof hookahSession === 'string') {
    hookahSession = [hookahSession]
  }

  // If both were selected and user just completed group, go to individual
  if (hookahSession && hookahSession.includes('By myself')) {
    response.redirect('/risk-assessment/v1/tobacco-how-much-by-yourself')
  } else {
    // Otherwise continue to next tobacco type
    response.redirect('/risk-assessment/v1/tobacco-next')
  }
})
module.exports = router
