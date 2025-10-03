/**
 * Created by Admin on 6/9/2017.
 */
/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var companyInfoSchema = new Schema({
    name : String,
    address : String,
    phone : String,
    website : String,
    email : String,
    status : Number,
    created_time : Date,
    modified_time : Date,
    deleted : Number
},{ collection : 'company_info' })

module.exports = companyInfoSchema;