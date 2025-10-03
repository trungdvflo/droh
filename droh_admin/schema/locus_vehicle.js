/**
 * Created by Admin on 3/15/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var LocusVehicle = new Schema({
    vehicle_name: String,
    high_thresh: String,
    vehicle_type: String,
    locus_meta: {},
    default: {
        type: Boolean,
        default: false
    },
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    }
},{ collection : 'locus_vehicle' });

module.exports = LocusVehicle;

