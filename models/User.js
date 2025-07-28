const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose');

const userSchema = new mongoose.Schema({
    role: {
        type: String,  
        required: true,
        enum: ['farmer', 'manager', 'salesRep'] 
    },
    firstName: {
        type: String,
        required: true
    },
    lastName: {
        type: String,
        required: true
    },
    gender: {
        type: String,  
        required: true,
        enum: ['male', 'female'] 
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    phone: {
        type: String,
        required: true,
        unique: true
    },
    age: {
        type: Number
    
    },
    nin: {
        type: String
        
    },
    recommenderName: {
        type: String
       
    },
    recommenderNIN: {
        type: String
       
    },
    address: {
        type: String
        
    },
    experience: {
        type: Number
        
    }
});

userSchema.plugin(passportLocalMongoose, {
    usernameField: 'email'
});

module.exports = mongoose.model('User', userSchema);
