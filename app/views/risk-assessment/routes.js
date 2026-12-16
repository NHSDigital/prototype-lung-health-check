const express = require('express')
const router = express.Router()

router.use('/v1', require('./v1/routes'))
router.use('/v2', require('./v2/routes'))
router.use('/v3', require('./v3/routes'))
router.use('/v4', require('./v4/routes'))
router.use('/v4_1', require('./v4_1/routes'))
router.use('/v4_2', require('./v4_2/routes'))
router.use('/v4_3', require('./v4_3/routes'))
router.use('/v4_4', require('./v4_4/routes'))

module.exports = router
