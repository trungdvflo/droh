/**
 * Created by Admin on 3/15/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var TeamSchema = new Schema({
    name: String,
    description: String,
    status: {
        type: String,
        enum: ["ACTIVE", "DEACTIVE", "DELETE"],
        default: "DEACTIVE"
    },
    default: {
        type: Boolean,
        default: false
    },
    locus_meta:{},
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    }
},{ collection : 'locus_team' });

module.exports = TeamSchema;
