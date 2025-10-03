var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var SeriesExamSchema = new Schema({
    creator : { type : Schema.Types.ObjectId },
    seq : { type : Number },
    code : { type : String },
    status : { type : String , enum : [ 'draft' , 'wait_regis' , 'registed' , 'cancel' ], default : 'draft' },
    name : { type : String, default : "" },
    created_time : { type : Date, default : Date.now },
    modified_time : {
        type : Date,
        default : Date.now
    } ,
    deleted : { type : Boolean, default : false },
    locked : { type : Boolean, default : false },
    his_user : { type : String },// History User
    update : [
        {
            time : { type : Date  },
            update_by : { type : Schema.Types.ObjectId }
        }
    ],
    source : {
        type : String,
        enum : ['hong_duc','drkhoa'],
        default : 'hong_duc'
    }
},{ collection : 'series_exam' })

module.exports = SeriesExamSchema;
