const router = require('express').Router()
const { Sequelize } = require('sequelize')
const { Blog, User, ReadingList } = require('../models')
const { tokenExtractor, checkSessionValidity } = require('../util/middleware')

router.post('/', async (req, res, next) => {
  try {
    if(!req.body.userId || !req.body.blogId)
        return res.status(400).json({ error: "User or blog id is missing" })

    const user = await User.findByPk(req.body.userId)
    const blog = await Blog.findByPk(req.body.blogId)

    if (!user || !blog) {
      return res.status(404).json({ error: "User or blog not found" })
    }
    const isAlreadyAdded = await ReadingList.findOne({
        where: {
            userId: user.id,
            blogId: blog.id
        }
    })

    if(isAlreadyAdded)
       return res.status(400).json({ error: "Blog already added" }) 

    const reading = await ReadingList.create({
      userId: user.id,
      blogId: blog.id
    })

    res.status(201).json(reading)

  } catch (error) {
    next(error)
  }
})

router.put('/:id', tokenExtractor, checkSessionValidity, async (req, res, next) => {
  try {
    const isElementExistent = await ReadingList.findByPk(req.params.id)

    if(!isElementExistent)
        return res.status(404).json({ error: "Non-existent entry" })

    const readingElement = await ReadingList.findOne({
        where:{
            id: req.params.id,
            userId: req.decodedToken.id
        }
    })

    if (!readingElement) {
      return res.status(401).json({ error: "Blog was not found or it was created by another user" })
    }

    readingElement.read = req.body.read;
    await readingElement.save()
    res.status(201).json(readingElement)
  } catch (error) {
    next(error)
  }
})


module.exports = router