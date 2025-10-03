var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var SeriesExamSchema = new Schema({
    creator : { type : Schema.Types.ObjectId },
    seq : { type : Number },
    code : { type : String },
    status : { 
        type : String,
        enum : [ 'draft' , 'wait_regis' , 'registed' , 'cancel' ],
        default : 'draft' 
    },
    name : { type : String, default : "" },
    created_time : { type : Date, default : Date.now },
    deleted : { type : Boolean, default : false },
    his_user : { type : String },// Hospital User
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
},{ collection : 'series_exam' ,strict : 'throw' })

SeriesExamSchema.pre('validate',function(next){
    console.log("validate ??? ")
    var self = this;
    var arrStatus = [ 'draft' , 'wait_regis' , 'registed' , 'cancel' ];
    if (!arrStatus.includes(self.status))
        return next(new Error("Status invalid"))

    next();
})

SeriesExamSchema.pre('update',function(next){
    var self = this;
    var setCond = self._update["$set"];
    var arrStatus = [ 'draft' , 'wait_regis' , 'registed' , 'cancel' ];
    if (setCond.status  && !arrStatus.includes(setCond.status ))
        return next(new Error("Status invalid"))
    next();
})

module.exports = mongoose.model('series_exam',SeriesExamSchema)
