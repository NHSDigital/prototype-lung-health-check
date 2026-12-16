const NHSPrototypeKit = require('nhsuk-prototype-kit')

// Local dependencies
const config = require('./app/config')
const sessionDataDefaults = require('./app/data/session-data-defaults')
const filters = require('./app/filters')
const locals = require('./app/locals')
const routes = require('./app/routes')

const entryPoints = [
  'app/assets/sass/main.scss',
  'app/assets/javascript/*.js'
]

function init () {
  return NHSPrototypeKit.init({
    serviceName: config.serviceName,
    buildOptions: {
      entryPoints
    },
    viewsPath: 'app/views/',
    routes,
    locals,
    filters,
    sessionDataDefaults
  })
}

if (require.main === module) {
  init().then(prototype => prototype.start(config.port))
}

module.exports = init
