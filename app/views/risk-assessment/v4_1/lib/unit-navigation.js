const { prototypePath } = require('./question-renderer')

/**
 * Resolve the back link for weight pages based on the height unit answered.
 *
 * @param {Object} req - Express request object.
 * @returns {string} Back link URL.
 */
const getHeightBack = (req) => {
  const { answers } = req.session.data

  return answers?.height?.imperial ? `${prototypePath}/height-imperial` : `${prototypePath}/height-metric`
}

/**
 * Resolve the back link after weight pages based on the weight unit answered.
 *
 * @param {Object} req - Express request object.
 * @returns {string} Back link URL.
 */
const getWeightBack = (req) => {
  const { answers } = req.session.data

  return answers?.weight?.imperial ? `${prototypePath}/weight-imperial` : `${prototypePath}/weight-metric`
}

/**
 * Resolve the next weight page after height, preserving an existing unit choice.
 *
 * @param {Object} req - Express request object.
 * @param {string} defaultUnit - Unit to use when no weight unit has been chosen.
 * @returns {string} Next weight page URL.
 */
const getWeightNext = (req, defaultUnit) => {
  const { answers } = req.session.data

  if (answers?.weight?.imperial) {
    return `${prototypePath}/weight-imperial`
  }

  if (answers?.weight?.metric) {
    return `${prototypePath}/weight-metric`
  }

  return `${prototypePath}/weight-${defaultUnit}`
}

module.exports = {
  getHeightBack,
  getWeightBack,
  getWeightNext
}
