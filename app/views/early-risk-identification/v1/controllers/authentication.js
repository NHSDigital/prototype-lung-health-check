const { sharedView, url } = require('../lib/settings')

exports.signIn_get = (req, res) => {
  res.render(sharedView('authentication/sign-in'), { actions: { next: url('sign-in') } })
}

exports.securityCode_get = (req, res) => {
  res.render(sharedView('authentication/security-code'), { actions: { next: url('security-code') } })
}

// Both screens simulate NHS login. Discard anything the kit auto-stored.
exports.signIn_post = (req, res) => {
  delete req.session.data.authentication
  res.redirect(url('security-code'))
}

exports.securityCode_post = (req, res) => {
  delete req.session.data.authentication
  res.redirect(url('sign-in-agreement'))
}

exports.signInAgreement_get = (req, res) => {
  res.render(sharedView('authentication/sign-in-agreement'), {
    actions: { accept: url('sign-in-agreement'), decline: url('sign-in-agreement-declined') }
  })
}

exports.signInAgreement_post = (req, res) => {
  res.locals.data.answers.agreed = true
  res.redirect(url('accept-terms'))
}

exports.signInAgreementDeclined_get = (req, res) => {
  res.render(sharedView('authentication/sign-in-agreement-declined'), { actions: { back: url('start-page') } })
}
