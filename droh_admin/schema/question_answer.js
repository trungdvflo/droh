/**
 * Created by Admin on 3/20/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var userSchema =  new Schema({
    id  : Schema.Types.ObjectId,
    first_name : String,
    last_name : String
},{_id : false});

var imageSchema = new Schema({
    id : Schema.Types.ObjectId,
    type : Number,
    url : String
},{_id : false})
var QuestionAnswerSchema = new Schema({
    question : {
        type : String,
        required : true
    },
    question_time : { type : Date ,  default : Date.now()},
    sender : {
        type  : Schema.Types.ObjectId,
        ref : "user"
    },
    distributor : {
        type  : Schema.Types.ObjectId,
        ref : "user"
    },
    replier : {
        type  : Schema.Types.ObjectId,
        ref : "user"
    },
    status : {
        type : Number,
        required : true
    },
    speciality : {
        type : Schema.Types.ObjectId,
        ref : "speciality"
    },
    answer : { type : String },
    answer_time : { type : Date },
    modified_status_time : { type : Date },
    created_time : {
        type : Date,
        default : Date.now
    },
    modified_time : {
        type : Date,
        default : Date.now
    },
    images : [ {
        type : Schema.Types.ObjectId,
        ref : "image"
    }],
    likes : Number,
    people_like : [ {
        type : Schema.Types.ObjectId,
        ref : "user"
    }],
    people_rate : [ {
        type : Schema.Types.ObjectId,
        ref : "user"
    }],
    deleted : Number,
    note : String,
    hide_newfeeds : {
        type : Boolean,
        default : false
    },
    reason : {
        type : String,
        default : ""
    },
    private : {
        type : Boolean,
        default : false
    },
    suggest_speciality : [
        {
            _id :  Schema.Types.ObjectId,
            rate : Number
        }
    ]
}, { versionKey : false, collection : "question_answer" } );
QuestionAnswerSchema.index({answer : 'text', question: 'text'});

module.exports = QuestionAnswerSchema;