/**
 * Created by Admin on 3/15/2017.
 */
var Helper = require('../../../helper/helper');
var LogDebug = require('../../../helper/log_debug');
var CustomError = require('../../../helper/custom_error');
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

const Model = mongoose.model(
  "locus_homebase",
  HomeBaseSchema
);

module.exports = {
    Model,
    GetCurrent: async () => {
        try{
            let homebase = await Model
                            .findOne({
                                status: "ENABLE", 
                                default: true,
                                "locus_meta.id": {$ne: null}
                            })
        
            if(!homebase){
                throw new CustomError("ProblemData","vi", "Chưa cài đặt homebase");
            }
            return homebase;
        }catch(ex){
            throw new CustomError(ex);
        }
    }
}