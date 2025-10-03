var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var SchemaMiddleware = require("../../helper/schema_middleware");
var mapingWardSchema = new Schema({
    droh_id : { type : Number },
    other_id_map : { type : Number },
    source : {
        type : String,
        enum : ['hong_duc', 'nhi_dong', 'ung_buou']
    },
    created_time: { type: Date, default: Date.now },
    modified_time: { type: Date, default: Date.now }
},{ collection : 'map_ward_other' })

//Middle ware
SchemaMiddleware.pre(mapingWardSchema);

module.exports = mongoose.model('MapingWard',mapingWardSchema);