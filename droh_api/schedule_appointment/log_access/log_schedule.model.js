var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var SchemaMiddleware = require("../../helper/schema_middleware");
var LogScheduleSchema= new Schema({
    user : { type : Schema.Types.ObjectId },
    source : {
        type : String,
        enum : [ 'hong_duc' , 'ung_buou' , 'nhi_dong' , 'drkhoa']
    },
    appoint_date : { type : Date },
    time : { type : String },
    exam_area : { type : Schema.Types.ObjectId },
    created_time: { type: Date, default: Date.now },
    modified_time: { type: Date, default: Date.now }
},{ collection : 'log_schedule' })

//Middle ware
SchemaMiddleware.pre(LogScheduleSchema);
module.exports = mongoose.model('LogSchedule',LogScheduleSchema)