/**
 * Created by Admin on 3/15/2017.
 */
var Helper = require('../../../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var LocusTourSchema = new Schema({
    plan:{type: Schema.Types.ObjectId, ref: "locus_plan"}
    batch:{type: Schema.Types.ObjectId, ref: "locus_batch"}
    shipper:{type: Schema.Types.ObjectId, ref: "users"}
    tasks: [Schema.Types.ObjectId],
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    }
},{ collection : 'locus_tour' });

const Model = mongoose.model(
  "locus_tour",
  LocusTourSchema
);

module.exports = {
    Model
}


