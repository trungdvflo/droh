/**
 * Created by Admin on 7/18/2017.
 */
try {
    var Helper = require('../helper/helper');
    var mongoose = require('mongoose');
    var Schema = mongoose.Schema;
    var OnePaySchema = new Schema({
        access_key: {
            type: String,
            default: ""
        },
        transId: {
            type: String,
            default: ""
        },
        transRef: {
            type: String,
            default: ""
        },
        serial: {
            type: String,
            default: ""
        },
        pin: {
            type: String,
            default: ""
        },
        type: {
            type: String,
            default: ""
        },
        amount: {
            type: Number
        },
        status: {
            type: Number,
            default: 1
        },
        description: {
            type: String,
            default: ""
        },
        status_1pay: {
            type: String,
            default: ""
        },
        created_time: {
            type: Date,
            default: Helper.GetCurrentDate()
        },
        modified_time: {
            type: Date,
            default: Helper.GetCurrentDate()
        },
        deleted : Number
    },{ collection : '1pay_payment' })

}catch (ex){
    Helper.ConsoleLog(ex);
}

module.exports = OnePaySchema;