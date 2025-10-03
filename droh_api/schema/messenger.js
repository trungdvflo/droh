/**
 * Created by Admin on 6/19/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var messengerSchema = new Schema({
    message : String,
    sender : {
        type : Schema.Types.ObjectId,
        ref : 'user'
    },
    receiver : {
        type : Schema.Types.ObjectId,
        ref : 'user'
    },
    created_time : {
        type : Date,
        default : Date.now
    },
    modified_time : {
        type : Date,
        default : Date.now
    },
    status : Number,
    room : {
        type : Schema.Types.ObjectId,
        ref : 'room-list'
    },
    deleted : {
        type : Number,
        default : 0
    },
    images : Array
},{ collection : "messenger" })

module.exports = messengerSchema;