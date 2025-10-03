/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var GroupHealthServiceSchema = new Schema({
    name: String,
    description: String,
    seq: Number,
    code: {
        type: String,
        //required : true,
        uppercase: true,
        trim: true,
        //unique: true
    },
    status: Number,
    deleted: Number,
    icon: {
        type: Schema.Types.ObjectId,
        ref: "image"
    },
    created_time: {
        type: Date,
        default: Helper.GetCurrentDate()
    },
    modified_time: {
        type: Date,
        default: Helper.GetCurrentDate()
    }
}, { collection: 'group_health_service' })

module.exports = GroupHealthServiceSchema;

