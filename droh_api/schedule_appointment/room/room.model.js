const mongoose = require('mongoose');
const Schema = mongoose.Schema;
var SchemaMiddleware = require("../../helper/schema_middleware");
let roomSchema = new Schema({
    name : { type : String, default : "" },
    active : { type : Boolean },
    exam_area : { type : Schema.Types.ObjectId  },
    shift : [ { type : Number  } ], // Ca làm việc 
    created_time : { type : Date , default : Date.now },
    modified_time : { type : Date, default : Date.now },
    nhi_dong : { type : Object }, // ext : nhi_dong : { num : '502' }
    ung_buou : { type : Object },
    hong_duc : { type : Object }, 
    view_type : { type : String , enum : ['private','public'] },
    view_for : [ { type : String }] // view fow source : 'ung_buou' , 'nhi_dong'
},{ collection : 'appointment_rooms' })

//Middle ware
SchemaMiddleware.pre(roomSchema);

module.exports = mongoose.model('ApppontmentRooms',roomSchema);