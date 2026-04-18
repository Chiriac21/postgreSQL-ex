const router = require('express').Router()
const jwt = require('jsonwebtoken')
const { Op } = require('sequelize')
const { SECRET } = require('../util/config')
const { Blog, User } = require('../models')

const tokenExtractor = (req, res, next) => {
  const authorization = req.get('authorization')
  if(authorization && authorization.toLowerCase().startsWith('bearer ')){
    try{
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


router.get('/', async (req, res) => {
    let where = {}

    if(req.query.search){
        where =     
        {
        [Op.or]: [
            {
            title: {
                [Op.iLike]: req.query.search
            }
            },
            {
            author: {
                [Op.iLike]: req.query.search
            }
            }
        ]
        }
    }

    const blogs = await Blog.findAll({
    attributes: { exclude: ['userId'] },
    include: {
      model: User,
      attributes: ['name']
    },
    where,
    order:[
        ['likes', 'DESC']
    ]
  })
    if(blogs)
        res.json(blogs)
    else
        res.status(404).end()
})

router.post('/', tokenExtractor, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.decodedToken.id)
    const blog = await Blog.create({...req.body, userId: user.id})
    res.json(blog)
  } catch(error) {
    next(error)
  }
})

router.delete('/:id', tokenExtractor, async (req, res) => {
    const blog = await Blog.findOne({
        where:{
            id: req.params.id,
            userId: req.decodedToken.id
        }
    })
    if(blog) {
        await blog.destroy()
        res.status(200).end()
    }
    else {
        res.status(404).end()
    }
})

router.put('/:id', async (req, res, next) => {
    try{
        const blog = await Blog.findByPk(req.params.id)
        
        if(!blog){
            return res.status(404).end()
        }
        
        blog.likes = req.body.likes
        await blog.save()
        res.json(blog)
    } catch (error){
        next(error)
    }
})

module.exports = router