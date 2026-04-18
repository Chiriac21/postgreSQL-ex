const jwt = require('jsonwebtoken')
const { SECRET } = require('../util/config');
const { Session, User } = require('../models');

const tokenExtractor = (req, res, next) => {
  const authorization = req.get('authorization')
  if(authorization && authorization.toLowerCase().startsWith('bearer ')){
    try{
        req.token = authorization.substring(7)
      req.decodedToken = jwt.verify(authorization.substring(7), SECRET);
    }catch(error){
      return res.status(401).json({ error: 'token invalid' })
    }
  }
  else {
    return res.status(401).json({ error: 'token missing' })
  }
  next()
}

const checkSessionValidity = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.decodedToken.id)
        const session = await Session.findOne({
        where: { token: req.token },
        })

        if (!session) {
        return res.status(401).json({ error: 'session expired or invalid' })
        }

        if (!user || user.disabled) {
        return res.status(401).json({ error: 'user disabled' })
        }
        req.user = user
        next()
    } catch(error){
        next(error)
    }
}

module.exports = {
    tokenExtractor,
    checkSessionValidity
}