/**
 * Created by Admin on 8/23/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var OHCardHelper = require('../helper/oh_card');
var logModel = {
    funcName: "",
    fileName: "config",
    type: "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var ohCardSchema = new Schema({
    lot_number: {
        type: Number,
        required: true
    },
    lot_code: {
        type: String,
        required: true
    },
    serial: {
        type: String,
        requried: true
    },
    seq: {
        type: Number,
        required: true
    },
    code: {
        type: String,
        required: true
    },
    pin: {
        type: String
    },
    hash: {
        type: String
    },
    money: {
        type: Number
    },
    credit: {
        type: Number
    },
    money_per_credit: {
        type: Number
    },
    status: {
        type: Number
    },
    hashed: {
        type: Number,
        default: 0
    },
    deleted: {
        type: Number
    },
    created_time: {
        type: Date,
        default: Helper.GetCurrentDate()
    },
    modified_time: {
        type: Date,
        default: Helper.GetCurrentDate()
    },
    use_time: {
        type: Date
    },
    invoice: {
        type: Schema.Types.ObjectId
    },
    user: {
        type: Schema.Types.ObjectId
    }
}, { collection: 'oh_card' })

var InvoiceModel = mongoose.model('Invoice', require('./invoice'));
ohCardSchema.pre('update', function (next) {
    var InvocieService = require('../service/invoice');
    var self = this;
    var setCond = self._update["$set"];
    var pushCond = self._update["$push"];
    var conditions = self._conditions;
    console.log("setCond,pushCond,conditions ", setCond, pushCond, conditions)
    if (conditions._id && setCond.status && setCond.status == 2 && setCond.user) {
        self.model.findOne({ _id: conditions._id }).then(function (ohCard) {
            console.log("ohCard ", ohCard)
            if (ohCard && ohCard.status != 2) {
                self._id = ohCard._id;
                self.preData = ohCard;
                self.paid = true;
                createInvoiceForOHCard(self._id, self.model,setCond.user).then(function (invoice) {
                    InvocieService.PaymentInvoice(invoice).then(function (result) {
                        setCond.invoice = invoice._id
                        next();
                    }).catch(function (err) {
                        next(err);
                    })
                })
            }

            //next();
        })
    } else
        next()
})

var createInvoiceForOHCard = function (ohCardId, ohCardModel,userCashIn) {
    return new Promise(function (resolve, reject) {
        ohCardModel.findOne({ _id: ohCardId }).then(function (ohCard) {
            if (userCashIn)
                ohCard.user = userCashIn
            if (!ohCard || !ohCard.user) {
                reject("Not found user");
                return;
            }

            var newInvoice = new InvoiceModel();
            newInvoice.invoiceType = "oh_card";
            newInvoice.ohSerial = ohCard.serial;
            newInvoice.cashType = "in";
            newInvoice.payment = "prepay";
            newInvoice.creator = newInvoice.user = ohCard.user;
            newInvoice.originMoney = newInvoice.totalMoney = ohCard.money;
            newInvoice.originCredit = newInvoice.totalCredit = ohCard.credit;
            InvoiceModel.create(newInvoice).then(function (result) {
                resolve(result);
            }).catch(function (err) {
                console.log(err);
                reject(err);
            })
        })
    })
}

ohCardSchema.post('update', function (doc, next) {
    var InvocieService = require('../service/invoice');
    var self = this;
    console.log("doc ", doc);
    console.log("self.paid,", self.paid)
    next()
    // if (self.paid) {
    //     createInvoiceForOHCard(self._id,self.model).then(function(invoice){
    //         self.model.update({_id : self._id},{
    //             $set : {
    //                 invoice : invoice._id
    //             }
    //         }).then(function(result){
    //             console.log(result)
    //         }).catch(function(err){
    //             console.log(err);
    //         })

    //         InvocieService.PaymentInvoice(invoice).then(function(result){
    //             next();
    //         }).catch(function(err){
    //             next(err);
    //         })
    //     })
    // } else {
    //     next()
    // }
})

module.exports = ohCardSchema;






