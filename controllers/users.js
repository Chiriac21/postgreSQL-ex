const { User, Blog, ReadingList } = require('../models')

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

router.get('/:id', async (req, res) => {
    const where = {}

    if(req.query.read){
        where.read = req.query.read === "true"
    }

  const user = await User.findByPk(req.params.id, {
    attributes: { exclude: ['id', 'createdAt', 'updatedAt'] },
    include: {
        model: Blog,
        as: 'readings',
        attributes: ['id', 'url', 'title', 'author', 'likes', 'year'],
        through: {
            as: 'readinglists',
            attributes: ['read', 'id'],
            where
        },
        
    }
  })

  if (user) {
    res.json(user)
  } else {
    res.status(404).end()
  }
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