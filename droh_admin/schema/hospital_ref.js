/**
 * Created by Admin on 6/5/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var hospitalRefSchema = new Schema({
    name : String,
    description : String,
    status : Number,
    created_time : Date,
    modified_time : Date,
    deleted : Number
})

module.exports = hospitalRefSchema;

