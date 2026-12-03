const mongoose = require("mongoose");

const donorSchema = new mongoose.Schema({

  name:{
    type:String,
    required:true
  },

  mobile:{
    type:String,
    required:true,
    unique:true,
    trim:true,
    match:/^\d{10}$/
  },

  email:{
    type:String,
    required:true,
    unique:true,
    trim:true,
    lowercase:true
  },

  otpHash:{
    type:String,
    default:""
  },

  otpExpires:{
    type:Date,
    default:null
  },

  otpLastSentAt:{
    type:Date,
    default:null
  },

  otpAttempts:{
    type:Number,
    default:0
  }

}, { timestamps:true });

module.exports =
mongoose.model("Donor", donorSchema);
