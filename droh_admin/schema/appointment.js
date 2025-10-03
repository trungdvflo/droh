/**
 * Created by Admin on 5/29/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var appointmentSchema = new Schema({
    description : String,
    doctor : {
        type : Schema.Types.ObjectId,
        required : true,
        ref : "user"
    },
    patient : {
        type : Schema.Types.ObjectId,
        required : true,
        ref : "user"
    },
    phone : String,
    location : {
        address : String,
        province : new Schema({
            province_id : Number,
            code : {
                type : String
            },
            vi_name : String,
            en_name : String
        },{ _id: false}),
        district : new Schema({
            district_id : Number,
            vi_name : String,
            en_name : String
        },{ _id: false}),
        ward : new Schema({
            ward_id : Number,
            auto_suggest_code : String,
            vi_name : String,
            en_name : String
        },{ _id: false}),
    },
    reason : String,
    note: String,
    first_name : String,
    last_name : String,
    status : {
        type : Number,
        default: 1
    },
    deleted : Number,
    payment_type : Number,
    amount : Number,
    discount : Number,
    total : Number,
    total_credit : Number,
    money_per_credit : Number,
    seq : Number,
    code : String,
    appointment_time : {
        type : Date,
        required : true
    },
    end_time : Date,
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time :  {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    doctor_refer : {
        speciality : {
            type : Schema.Types.ObjectId,
            ref : "speciality"
        },
        note : String
    },
    hasPaidInvoice : {
        type : Boolean,
        default : false
    },
    invoice : {
        type : Schema.Types.ObjectId
    }
},{ collection : 'appointments' })

module.exports = appointmentSchema;

