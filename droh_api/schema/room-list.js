/**
 * Created by Admin on 4/16/2017.
 */
/**
 * Created by Admin on 3/27/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName: "",
    fileName: "room-list",
    type: "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var roomSchema = new Schema({
    from: {
        type: Schema.Types.ObjectId,
        ref: "user"
    },
    to: {
        type: Schema.Types.ObjectId,
        ref: "user"
    },
    room: Number,
    status: Number,
    last_message_time: Date,
    created_time: Date,
    modified_time: Date,
    deleted: Number
}, { _v: false, collection: "rooms-chat" });


var InvoiceModel = mongoose.model('Invoice', require('./invoice'));

roomSchema.pre('findOneAndUpdate', async function (next) {
    console.log("post findOneAndUpdate");
    console.log(this.getQuery()._id)
    var self = this;
    var id = self.getQuery()._id || null;
    var conditions = self._conditions;
    var payForChat = cash_info.chat.cash_in || 12;
    console.log(id);
    if (!id) return next();
    if (conditions.status != 2) return next();
    InvoiceModel.findOne({
        chat: id,
        status: "new",
        invoiceType: "chat",
        cashType: "in"
    }).then(function (result) {
        if (!result) {
            if(toUser){
                this.constructor.findOne({_id : id}).then(function(toUser){
                    var newInvoice = new InvoiceModel();
                    newInvoice.invoiceType = "chat";
                    newInvoice.cashType = "in";
                    newInvoice.chat = id;
                    newInvoice.originCredit = payForChat;
                    newInvoice.totalCredit = payForChat;
                    newInvoice.originMoney = payForChat;
                    newInvoice.totalMoney = payForChat;
                    newInvoice.user = newInvoice.creator = toUser._id
                    InvoiceModel.create(newInvoice).then(function (result) {
                        console.log(result);
                        next();
                    }).catch(function (err) {
                        next(err);
                    });
                })
            }else{
                next();
            }
           
        } else {
            next();
        }
    }).catch(function (err) {
        console.log(err);
        var error = new Error('problem with data');
        next(error);
    })
})

module.exports = roomSchema;