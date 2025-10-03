/**
 * Created by Admin on 4/29/2017.
 */
try{
    var Helper = require('../helper/helper');
    var mongoose = require('mongoose');
    var Schema =  mongoose.Schema;
    var likeHisSchema = new Schema({
        patient : {
            type : Schema.Types.ObjectId,
            ref : "user"
        },
        question : {
            type : Schema.Types.ObjectId,
            ref: "question_answer"
        },
        status : Number,
        created_time : Date,
        modified_time : Date,
        deleted : Number
    },{ collection : 'like_his' })

}catch (ex){
    Helper.ConsoleLog(ex);
}

module.exports = likeHisSchema;
