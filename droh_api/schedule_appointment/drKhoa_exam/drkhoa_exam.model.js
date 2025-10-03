var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var SchemaMiddleware = require("../../helper/schema_middleware");
var drkhoaExamSchema = new Schema({
    code : { type : String },
    name : { type : String, default : "" },
    service_price : { type : Number, default :0 },
    insurance_price : { type : Number, default : 0 },
    created_time : { type : Date , default : Date.now },
    modified_time : {  type : Date , default : Date.now }
},{ collection : 'drkhoa_exams' });

//Middle ware
SchemaMiddleware.pre(drkhoaExamSchema);

module.exports = mongoose.model('drKhoaExam',drkhoaExamSchema);
