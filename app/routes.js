// External dependencies
const express = require('express')
const path = require('path')

const router = express.Router()

router.use('/assets/vendor/mermaid', express.static(path.join(__dirname, '..', 'node_modules', 'mermaid', 'dist')))

router.use('/risk-assessment', require('./views/risk-assessment/routes'))
router.use('/early-risk-identification', require('./views/early-risk-identification/routes'))

// Keep shared research links and form submissions from the old URLs working.
const legacyVersion = /^\/(?:risk-assessment\/)?prototype_(v(?:[1-3]|4(?:_[1-4])?))(?=\/|$)/

router.use(legacyVersion, (req, res) => {
  const url = new URL(req.originalUrl, 'http://localhost')
  url.pathname = url.pathname.replace(legacyVersion, '/risk-assessment/$1')

  // Page index links can contain a second versioned URL for the chosen page.
  const returnUrl = url.searchParams.get('returnUrl')
  if (returnUrl && legacyVersion.test(returnUrl)) {
    url.searchParams.set('returnUrl', returnUrl.replace(legacyVersion, '/risk-assessment/$1'))
  }

  res.redirect(307, url.pathname + url.search)
})

module.exports = router
