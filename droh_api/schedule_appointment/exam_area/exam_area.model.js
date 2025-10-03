var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var SchemaMiddleware = require("../../helper/schema_middleware");
var examAreaSchema = new Schema({
    seq : { type : Number },
    code : { type : String },
    name : { type : String },
    active : { type : Boolean, default : false  },
    deleted : { type : Boolean, default : false },
    created_time: { type: Date, default: Date.now },
    modified_time: { type: Date, default: Date.now },
    update : [
        {
            time : { type : Date },
            user : { type : Schema.Types.ObjectId }
        }
    ],
    view_type : { type : String , enum : ['public', 'private' ] , default : 'public' }, // If public show with every hospital , private just show with view_for field
    view_for : [],// include source key to view FE
    ung_buou : { type : String , default : "" }, // Ung buou ID,
    nhi_dong : { type : String, default : "" }, // Nhi Dong ID
    hong_duc : { type : String, default : "" }, // Hong Duc ID,
    drkhoa : { type : String, default: "" }, // DrKhoa 
    speciality : { type : String }
},{ collection : 'exam_area' })

//Middle ware
SchemaMiddleware.pre(examAreaSchema);

module.exports = mongoose.model('ExamArea',examAreaSchema);

