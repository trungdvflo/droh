/**
 * Created by Admin on 7/18/2017.
 */
try {
    var Helper = require('../helper/helper');
    var mongoose = require('mongoose');
    var Schema = mongoose.Schema;
    var OnePaySchema = new Schema({
        user: {
            type: Schema.Types.ObjectId,
            required: true
        },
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
        rate: {
            type: Number,
            default: 1
        },
        totalCredit: {
            type: Number,
            default: 0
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
        deleted: Number,
        invoice : {
            type : Schema.Types.ObjectId
        }
    }, { collection: '1pay_payment' })
    // 

    var InvoiceModel = mongoose.model("Invoice", require('./invoice'));
    OnePaySchema.pre('update', function (next) {
        var self = this;
        var setCond = self._update["$set"] || {};
        var conditions = self._conditions || {};
        var pushCond = self._update["$push"] || {};
        console.log("setCond,conditions,pushCond ", setCond, conditions, pushCond);
        if (conditions.transRef && setCond.status && setCond.status == 2) {
            self.model.findOne({transRef : conditions.transRef }).then(function (doc) {
                console.log("doc ",doc);
                if (doc.status < 2) {
                    self.statusRollback = doc.status;
                    self._id = doc._id;
                    self.paid = true;
                }
                next()


            }).catch(function (err) {
                console.log(err)
                next(err);
            })
        } else {
            next();
        }
    })


    var createInvoiceAndPayment = function (onePayId, OnePayModel) {
        return new Promise(function (resolve, reject) {
            OnePayModel.findOne({ _id : onePayId }).then(function (doc) {
                var newInvoice = new InvoiceModel();
                newInvoice.invoiceType = "one_pay";
                newInvoice.onePay = doc._id;
                newInvoice.cashType = "in";
                newInvoice.payment = "prepay";
                newInvoice.creator = newInvoice.user = doc.user;
                newInvoice.originMoney = newInvoice.totalMoney = doc.totalCredit * cash_info.money_per_credit;
                newInvoice.originCredit = newInvoice.totalCredit = doc.totalCredit;
                InvoiceModel.create(newInvoice).then(function (result) {
                    resolve(result);
                }).catch(function (err) {
                    throw err;
                })
            }).catch(function (err) {
                console.log(err);
                reject(err);
            })
        })
    }

    OnePaySchema.post('update', function (doc, next) {
        var InvoiceService = require('../service/invoice')
        var self = this;
        var model = this.model;
        console.log("self.paid ",self.paid);
        if (self.paid) {
            createInvoiceAndPayment(self._id,model).then(function(invoice){
                InvoiceService.PaymentInvoice(invoice._id).then(function(result){
                    model.update({_id : self._id },{
                        $set : {
                            invoice : invoice._id
                        }
                    }).then(function(result){
                        console.log(result);
                        next();
                    }).catch(function(err){
                        console.log(err);
                        next()
                    })
                }).catch(function(err){
                    console.log(err);
                    next();
                })
            }).catch(function(err){
                console.log(err);
                next();
            })
        }else{
            next();
        }
    })
} catch (ex) {
    Helper.ConsoleLog(ex);
}

module.exports = OnePaySchema;