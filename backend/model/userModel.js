const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    name : String,
    email : String,
    phone : String,
    image : String,
    public_id : String
})

module.exports = mongoose.model('users',userSchema)