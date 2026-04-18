const { User } = require('../models')

const jwt = require('jsonwebtoken')
const { SECRET } = require('../util/config')
const Session = require('../models/session')

const router = require('express').Router()

router.post('/', async (req, res) => {
    const body = req.body

    const user = await User.findOne({
        where: {
            username: body.username
        }
    })

    const isPasswordCorrect = body.password === 'secret';
    
    if(!(user && isPasswordCorrect)){
        return res.status(401).json({
            error: 'invalid username or password'
        }) 
    }
    
    if (user.disabled) {
      return res.status(401).json({ error: 'user account is disabled' })
    }

    const userToken = {
        username: user.username,
        id: user.id
    }

    const token = jwt.sign(userToken, SECRET)

    const session = await Session.create({
        token: token,
        userId: user.id
    })

    if(!session){
        return res.status(401).json({
            error: 'session could not be created'
        }) 
    }
    res
    .status(200)
    .send({token, username: user.username, name: user.name})
})

module.exports = router