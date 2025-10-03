/**
 * Created by Admin on 6/9/2017.
 */
/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var DeliveryInfoSchema = new Schema({
    prescription : {
        ref : "prescription",
        type : Schema.Types.ObjectId
    },
    address  : String,
    first_name : String,
    last_name : String,
    seq : Number,
    code : {
        type : String,
        //required : true,
        uppercase : true,
        trim : true,
        //unique: true
    },
    mobile : {
        type : String,
        require : true
    },
    province : new Schema({
        province_id : Number,
        vi_name : String,
        en_name : String,
        code : Number
    }),
    district : new Schema({
        district_id : Number,
        province_id : Number,
        vi_name : String,
        en_name : String
    }),
    ward  : new Schema({
        ward_id : Number,
        district_id : Number,
        auto_suggest_code : String,
        vi_name : String,
        en_name : String
    }),
    status : {
        type : Number,
        default : 2
    },
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    deleted : Number
},{ collection : 'delivery_info' })

module.exports = DeliveryInfoSchema;