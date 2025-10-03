var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var templateSchema = new Schema({
    template : {
        type : String,
        default : ""
    },
    active : { type : Boolean },
    user : { type :  Schema.Types.ObjectId  },
    modified_time : {
        type : Date,
        default : Date.now
    },
    created_time : {
        type : Date,
        default : Date.now
    }
},{ collection : 'template_question' })

module.exports = templateSchema;