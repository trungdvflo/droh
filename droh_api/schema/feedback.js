/**
 * Created by Admin on 5/17/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var feedbackSchema = new Schema({
    user : {
        type : Schema.Types.ObjectId,
        ref : "user"
    },
    content : String,
    status : Number,
    created_time : Date,
    modified_time : Date
},{ collection : 'feedbacks' })

module.exports = feedbackSchema;