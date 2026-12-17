const User = require('../model/userModel')
const cloudinary = require('../Config/cloudinary')

exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().sort({ _id: -1 })
        res.status(200).json(users)
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: 'Server Error', error })
    }
}

exports.createUser = async (req,res)=>{
    try{
        const {name,email,phone} = req.body
        if(!req.file) {
           return res.status(400).json({ msg : 'please upload an image'})
        }
        const result = await cloudinary.uploader.upload(req.file.path,{
            folder : 'users'
        })
        const user = await User.create({
            name,
            email,
            phone,
            image : result.secure_url,
            public_id : result.public_id
        })
        res.status(201).json({msg : 'User Created Successfully...',user})
    }catch(error) {
        console.log(error);
        res.status(500).json({msg : "Server Error",error})
    }
}

exports.updateUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
        if (!user) {
            return res.status(404).json({ msg: 'User not found' })
        }

        const { name, email, phone } = req.body
        user.name = name ?? user.name
        user.email = email ?? user.email
        user.phone = phone ?? user.phone

        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: 'users'
            })
            if (user.public_id) {
                await cloudinary.uploader.destroy(user.public_id)
            }
            user.image = result.secure_url
            user.public_id = result.public_id
        }

        await user.save()
        res.status(200).json({ msg: 'User updated successfully', user })
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: 'Server Error', error })
    }
}

exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
        if (!user) {
            return res.status(404).json({ msg: 'User not found' })
        }

        if (user.public_id) {
            await cloudinary.uploader.destroy(user.public_id)
        }
        await user.deleteOne()
        res.status(200).json({ msg: 'User deleted successfully' })
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: 'Server Error', error })
    }
}