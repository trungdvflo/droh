/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
// type = 1 : admin , type = 2 : doctor , type =3 : patent, type =4 : staff
var roleSchema = new Schema({
    name : String,
    description : String,
    type : Number,
    status : Number,
    created_time : Date,
    modified_time : Date,
    deleted : Number
}, { collection : 'roles' })

module.exports = roleSchema;

