/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');


var Schema = mongoose.Schema;
var accountSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "user"
    },
    balance : Number,
    creditBeforeChangeVND : Number,
    timeChangeCreditToVND : Date,
    balanceBeforeChangePointToVND : Number,
    isChangePointToVND : Boolean,
    isChangePoint : {
        type : Boolean,
        default : false
    },
    isChangeVND : {
        type : Boolean,
        default : false
    },
    creditBeforeChangePoint : Number,
    timeChangeCreditToPoint : Date,
    point : {
        type : Number,
        default : 0
    },
    current_payment : {
        type : Schema.Types.ObjectId,
        ref : "payment_his"
    },
    pendingPayments: [{
        type: Schema.Types.ObjectId,
        ref: "payment_his"
    }],
    created_time: Date,
    modified_time: Date,
    deleted: Number
}, { collection: 'accounts' });

module.exports = accountSchema