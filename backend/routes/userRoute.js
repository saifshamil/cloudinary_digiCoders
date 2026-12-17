const express = require('express')
const { createUser, getUsers, updateUser, deleteUser } = require('../controller/userController')
const upload = require('../middlewere/upload')
const router = express.Router()

router.get('/', getUsers)
router.post('/create', upload.single('image'), createUser)
router.put('/:id', upload.single('image'), updateUser)
router.delete('/:id', deleteUser)

module.exports = router

