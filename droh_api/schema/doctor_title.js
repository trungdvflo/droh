/**
 * Created by Admin on 5/30/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var doctorTitleSchema = new Schema({
    name : String,
    description : String,
    status : Number,
    created_time : Date,
    modified_time : Date
},{ collection : 'doctor_titles' })

module.exports = doctorTitleSchema;
