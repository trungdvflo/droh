/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var groupUserSchema = new Schema({
    role : {
        type : Schema.Types.ObjectId,
        ref : "role"
    },
    name : String,
    description : String,
    status : Number,
    created_time : Date,
    modified_time : Date,
    deleted : Number
},{ collection : 'group_users' })

module.exports = groupUserSchema;

