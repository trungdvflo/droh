/**
 * Created by Admin on 3/15/2017.
 */
var Helper = require('../../../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var LocusPlanSchema = new Schema({
    code: {
        type: String,
        uppercase: true,
        trim: true
    },
    seq: Number,
    batch:{type: Schema.Types.ObjectId, ref: "locus_batch"},
    tasks: [Schema.Types.ObjectId],
    remove_tasks:[Schema.Types.ObjectId],
    tours: [Schema.Types.ObjectId],
    shippers:[Schema.Types.ObjectId],
    status : {
        type : String,
        enum : [ 'NEW' , 'RECEIVED' , 'PLANNING', 'PLANNED', 'FROZEN', 'ASSIGNING'],
        default : 'NEW'
    },
    locus_meta:{},
    locus_plan_id: String,
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    }
},{ collection : 'locus_plan' });

const Model = mongoose.model(
  "locus_plan",
  LocusPlanSchema
);

var OHHelper = require("../../../helper/oh_card");
LocusPlanSchema.pre('save', function(next) {
    var self = this;
    if (!self.isNew) {
        return next();
    }
    OHHelper.GenCodeBySeq("locus_plan", "seq", "LOPL", function(err, result) {
        if (err) {
            next(err);
            return;
        }
        if (result) {
            self.code = result.code;
            self.seq = result.seq;
            next();
        } else {
            var error = new Error("Gen code error");
            next(error);
        }
    });
});

module.exports = {
    Model
}


