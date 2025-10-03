const mongoose = require('mongoose');
const Schema = mongoose.Schema;
var VoiceOtpSchema = new Schema({
    message : { type: String,default : "" },
    phones : [],
    provider_mobile : { type : String }, // Nhà mạng
    created_time : { type : Date , default : Date.now },
    modified_time : { type : Date, default : Date.now },
    status : { type : String, enum : ['create','sent','fail'], default : 'create' },
    provider : {type : String },
    error : { type : Object },
    message_id : { type : String }, // Id send to provider,
    provider_resp : { type : Object } // provider response
},{ collection : 'voice_otp' })

module.exports = VoiceOtpSchema