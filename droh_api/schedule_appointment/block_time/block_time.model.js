var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var SchemaMiddleware = require("../../helper/schema_middleware");
var blockTimeSchema = new Schema({
    num : { type : Number },
    offset : { type : Number },
    created_time: { type: Date, default: Date.now },
    modified_time: { type: Date, default: Date.now }
},{ collection : 'blocks_time' })

/*
Ext 
num = 1,
offet = 60 min 
-> time = 0:00 am - 1:00 am 
*/
//Middle ware
SchemaMiddleware.pre(blockTimeSchema);

module.export = mongoose.model('BlockTime',blockTimeSchema);