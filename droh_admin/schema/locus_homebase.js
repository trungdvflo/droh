/**
 * Created by Admin on 3/15/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var HomeBaseSchema = new Schema({
    name: String,
    address: String,
    lat: String,
    lng: String,
    status: {
        type: String,
        enum: ["ENABLE", "DISABLE", "DELETE"],
        default: "ENABLE"
    },
    default: {
        type: Boolean,
        default: false
    },
    team: {type: Schema.Types.ObjectId, ref: 'locus_team'},
    locus_meta: {},
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    }
},{ collection : 'locus_homebase' });

module.exports = HomeBaseSchema;
