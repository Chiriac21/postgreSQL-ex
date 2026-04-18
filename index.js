const { Blog, User, ReadingList, Session } = require('./models');
const express = require('express')
const app = express();

const jwt = require('jsonwebtoken')
const { SECRET } = require('./util/config')

const {PORT} = require('./util/config')
const { connectToDatabase } = require('./util/db')

const blogsRouter = require('./controllers/blogs')
const usersRouter = require('./controllers/users')
const loginRouter = require('./controllers/login')
const authorsRouter = require('./controllers/authors');
const readingRouter = require('./controllers/readinglists')
const logoutRouter = require('./controllers/logout')

const errorHandler = (error, req, res, next) => {
  if (error.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: error.errors.map(e => e.message)
    })
  }

  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      error: error.errors.map(e => e.message)
    })
  }

  if (error.name === 'SequelizeDatabaseError') {
    return res.status(400).json({ error: error.message })
  }

  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'invalid token' })
  }

  if (error.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'token expired' })
  }

  next(error)
}

app.use(express.json())

app.use('/api/blogs', blogsRouter)
app.use('/api/users', usersRouter)
app.use('/api/login', loginRouter)
app.use('/api/authors', authorsRouter)
app.use('/api/readinglists', readingRouter)
app.use('/api/logout', logoutRouter)

app.post('/api/reset', async (req, res) => {
  
  await Session.destroy({
    where: {}
  })

  await ReadingList.destroy({
    where: {}
  })

  await Blog.destroy({
    where: {}
  })

  await User.destroy({
    where: {}
  })
  res.status(201).end()
})

app.get('/', (req, res) => {
  res.status(200).end()
})

app.use(errorHandler);

const start = async () => {
    await connectToDatabase()
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`)
    })
}

start()
