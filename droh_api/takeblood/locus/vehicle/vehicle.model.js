/**
 * Created by Admin on 3/15/2017.
 */
var Helper = require('../../../helper/helper');
var LogDebug = require('../../../helper/log_debug');
var CustomError = require('../../../helper/custom_error');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var LocusVehicleSchema = new Schema({
    vehicle_name: String,
    high_thresh: String,
    vehicle_type: String,
    locus_meta:{},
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

const Model = mongoose.model(
  "locus_vehicle",
  LocusVehicleSchema
);

module.exports = {
    Model,
    GetCurrent: async () => {
        try{
            let vehicle = await Model
                            .findOne({
                                default: true,
                                "locus_meta.id": {$ne: null}
                            })
                            .sort({create_time: -1}
                            );
            if(!vehicle){
                throw new CustomError("ProblemData","vi", "Chưa cài đặt phương tiện");
            }
            return vehicle;
        }catch(ex){
            throw new CustomError(ex);
        }
    }
}