var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var smsSchema = new Schema({
    message : { type: String,default : "" },
    phones : [],
    provider_mobile : { type : String }, // Nhà mạng
    created_time : { type : Date , default : Date.now },
    modified_time : { type : Date, default : Date.now },
    status : { type : String, enum : ['unsent','sent','not_sent','fail'], default : 'unsent' },
    provider : {type : String },
    error : { type : Object }
},{ collection : 'sms'})
module.exports = smsSchema;