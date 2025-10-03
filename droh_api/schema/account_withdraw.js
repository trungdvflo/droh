var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var AccountWithdrawSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: "user" },
    atm: Number,
    visa_master: Number,
    cash: Number,
    created_time: { type : Date , default : Date.now },
    modified_time: { type : Date },
}, { collection: 'account_withdraw' });

module.exports = AccountWithdrawSchema;