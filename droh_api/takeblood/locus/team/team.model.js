/**
 * Created by Admin on 3/15/2017.
 */
var Helper = require('../../../helper/helper');
var LogDebug = require('../../../helper/log_debug');
var CustomError = require('../../../helper/custom_error');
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

const Model = mongoose.model(
  "locus_team",
  TeamSchema
);

module.exports = {
    Model,
    GetCurrent: async () => {
        try{
            let team = await Model
                            .findOne({
                                status: "ACTIVE", 
                                default: true,
                                "locus_meta.teamId": {$ne: null}
                            })
                            .sort({create_time: -1}
                            );
            if(!team){
                throw new CustomError("ProblemData","vi", "Chưa cài đặt team");
            }
            return team;
        }catch(ex){
            throw new CustomError(ex);
        }
    }
}