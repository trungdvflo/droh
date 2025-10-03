/**
 * Created by Admin on 3/29/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var imageSchema = new Schema({
    name : String,
    url : String,
    physical_path : String,
    type : Number,
    image_type : {
        type : String,
        enum : ['avatar', 'diploma', 'practice_certificate', 'gift_tet2020']
    },
    created_time : {
        type : Date,
        default : Date.now()
    },
    modified_time : {
        type : Date,
        default : Date.now()
    },
    deleted : Number,
    newType : {
        type : String,
        default : ""
    },
    created_by : {
        type : Schema.Types.ObjectId
    }
},{ collection : 'images' });
module.exports = imageSchema;