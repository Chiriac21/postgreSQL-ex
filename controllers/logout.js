const { User } = require('../models')

const jwt = require('jsonwebtoken')
const { SECRET } = require('../util/config')
const Session = require('../models/session')
const { tokenExtractor, checkSessionValidity } = require('../util/middleware')

const router = require('express').Router()

router.delete('/', tokenExtractor, checkSessionValidity, async (req, res, next) => {
  try {
    if (!req.token) {
      return res.status(401).json({ error: 'token missing' })
    }

    await Session.destroy({
      where: { token: req.token }
    })

    res.status(204).end()
    next()
  } catch (error) {
    next(error)
  }
})

module.exports = router