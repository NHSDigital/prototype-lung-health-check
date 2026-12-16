const version = 'v4_2'
const path = `/risk-assessment/${version}`
const viewPath = `risk-assessment/${version}/views`

const view = (template) => {
  return `${viewPath}/${template}`
}

const locals = {
  version,
  path,
  viewPath
}

module.exports = {
  locals,
  path,
  version,
  view,
  viewPath
}
