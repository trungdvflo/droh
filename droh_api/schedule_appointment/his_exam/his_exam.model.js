var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var SchemaMiddleware = require("../../helper/schema_middleware");
var hisExamSchema = new Schema({
    code : { type : String },
    name : { type : String, default : "" },
    service_price : { type : Number, default :0 },
    insurance_price : { type : Number, default : 0 },
    created_time : { type : Date , default : Date.now },
    modified_time : {  type : Date , default : Date.now },
    service_id : { type : String }
},{ collection : 'his_exams' });

//Middle ware
SchemaMiddleware.pre(hisExamSchema);

module.exports = mongoose.model('HisExam',hisExamSchema);
