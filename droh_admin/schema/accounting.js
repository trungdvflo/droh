/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');


var Schema = mongoose.Schema;
var AccounttingSchema = new Schema({
    confirm_user: { type: Schema.Types.ObjectId, ref: "user" },
    invoices : [{ type: Schema.Types.ObjectId, ref: "invoices" }],
    code : { type: String },
    seq : { type: Number },
    type: { type: String, enum : ["revenue","expenditure","accreditative_mb_bank","accreditative_vcb_bank"] },
    export_time : { type : Date },
    created_time: { type : Date , default : Date.now },
    modified_time: { type : Date },
    deleted: { type : Number ,  default : 0 }
}, { collection: 'accountings' });

module.exports = AccounttingSchema;