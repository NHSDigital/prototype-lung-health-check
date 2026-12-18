const shared = require('../../../risk-assessment/v4_4/lib/settings')

const version = 'v1'
const path = `/early-risk-identification/${version}`
const view = name => `early-risk-identification/${version}/views/${name}`
const url = id => `${path}/${id}`

// The shared login and question templates resolve their own includes via viewPath.
const locals = { version, path, viewPath: shared.viewPath }

module.exports = { locals, url, view, sharedView: shared.view }
