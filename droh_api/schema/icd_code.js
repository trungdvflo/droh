/**
 * Created by Admin on 6/28/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require("mongoose");
var Schema = mongoose.Schema;
var IcdSchema = new Schema({
    code : {
        type : String,
        require : true
    },
    description : {
        type : String,
        require : true
    },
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
},{ collection : 'icd_codes' })

module.exports = IcdSchema;

