/**
 * Created by Admin on 3/15/2017.
 */
var Helper = require('../../../helper/helper');
var OHHelper = require("../../../helper/oh_card");
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var LocusBatchSchema = new Schema({
    batch_date : {
        type : String,
        required : true
    },
    code: {
        type: String,
        uppercase: true,
        trim: true
    },
    seq: Number,
    status : {
        type : String,
        enum : [ 'NEW' , 'SENT' , 'PLANED', 'CANCEL'],
        default : 'NEW'
    },
    note: String,
    homebase: {type: Schema.Types.ObjectId, ref: 'locus_homebase'},
    team: {type: Schema.Types.ObjectId, ref: 'locus_team'},
    tasks: [Schema.Types.ObjectId],
    plans: [Schema.Types.ObjectId],
    tours: [Schema.Types.ObjectId],
    remove_tasks:[Schema.Types.ObjectId],
    created_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    },
    modified_time : {
        type : Date,
        default : Helper.GetCurrentDate()
    }
},{ collection : 'locus_batch' });

LocusBatchSchema.pre('save', function(next) {
    var self = this;
    if (!self.isNew) {
        return next();
    }
    OHHelper.GenCodeBySeq("locus_batch", "seq", "LOBA", function(err, result) {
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

const Model = mongoose.model(
  "locus_batch",
  LocusBatchSchema
);



module.exports = {
    Model
}


