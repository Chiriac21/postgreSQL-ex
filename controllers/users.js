const { User, Blog } = require('../models')

const router = require('express').Router()

router.post('/', async (req, res, next) => {
    try{
        const user = await User.create(req.body)
        res.json(user)
    } catch (error){
        next(error)
    }
})

router.get('/', async (req, res) => {
    const users = await User.findAll({    
    include: {
      model: Blog,
      attributes: {
        exclude: ['userId']
      }
    }  
  })
    if(users)
        res.json(users)
    else
        res.status(404).end()
})

router.put('/:username', async (req, res, next) => {
    try{
        const user = await User.findOne({
            where: {
                username: req.params.username
            }
        })
        user.name = req.body.name
        await user.save()
        return res.json(user)
    } catch (error){
        next(error)
    }
})

module.exports = router