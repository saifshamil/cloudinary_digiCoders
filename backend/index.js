
const dotenv = require('dotenv').config()
const express = require('express')
const cors = require('cors')
const connectDB = require('./Config/db')
const app = express()
app.use(cors())
app.use(express.json())

const userRouter = require('./routes/userRoute')
app.use('/api/user',userRouter)

const port = process.env.PORT || 3000

const startServer = async () => {
  try {
    await connectDB()
    app.listen(port, () => {
      console.log(`Server is Running on Port ${port}`)
    })
  } catch (error) {
    process.exitCode = 1
  }
}

startServer()
