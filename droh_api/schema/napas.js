/**
 * Created by Admin on 5/14/2017.
 */
try{
    var Helper = require('../helper/helper');
    var logger = require('../helper/logger');
    var logModel = {
        funcName : "",
        fileName : "paraclinical",
        type : "model"
    }
    var logObj = "";
    var mongoose = require('mongoose');
    var Schema =  mongoose.Schema;
    var napasSchema = new Schema({
        user : {
            type : Schema.Types.ObjectId,
        },
        invoice : {
            type : Schema.Types.ObjectId
        },
        vpc_version : Number,
        vpc_locale : String,
        vpc_command : String,
        vpc_merchant : String,
        vpc_merchatxnref : String,
        vpc_amount : Number,
        vpc_currencycode : String,
        vpc_cardtype : String,
        vpc_orderinfo : String,
        vpc_responsecode : Number,
        vpc_transactionno : Number,
        vpc_batchno : Number,
        vpc_acqresponsecode : Number,
        vpc_message : String,
        vpc_additionaldata : String,
        vpc_securehash : String,
        vpc_return : String,
        type : Number,
        created_time : Date,
        modified_time : Date,
        deleted : Number
    },{ collection : 'napas_payment' })

    var InvoiceModel = mongoose.model('Invoice',require('./invoice'));
    napasSchema.pre('update',function(next){
        var self = this;
        var setCond = self._update["$set"];
        var pushCond = self._update["$push"];
        var condtions = self._conditions;
        console.log("setCond,pushCond,condtions ",setCond,pushCond,condtions)
        if(condtions._id && setCond.type && setCond.type == 2){
            // Create Invoice and Pay
            this.model.findOne({_id : condtions._id }).then(function(napas){
                console.log("napas ",napas);
                if(!napas){
                    return next(new Error('Not found napas id',condtions._id));
                }

                if(napas.type == 1){
                    // Request merchant naspas success
                    self._id = condtions._id;
                    self.paid = true;
                    self.statusRollback = napas.status;
                    self.preDate = napas;
                }

                next()
            })
        }else{
            next();
        }
    })

    var CreateInvoiceFromNapas = function(napasId,napasModel){
        return new Promise(function(resolve,reject){
            napasModel.findOne({_id : napasId}).then(function(napas){
                if(napas.type == 2){
                    var newInvoice = new InvoiceModel();
                    newInvoice.invoiceType = "napas";
                    newInvoice.napas = napas._id;
                    newInvoice.cashType = "in";
                    newInvoice.payment = "prepay";
                    newInvoice.creator = newInvoice.user = napas.user;
                    newInvoice.originMoney = newInvoice.totalMoney = napas.vpc_amount/100;
                    newInvoice.originCredit = newInvoice.totalCredit = newInvoice.totalMoney/cash_info.money_per_credit;
                    InvoiceModel.create(newInvoice).then(function (result) {
                        resolve(result);
                    }).catch(function (err) {
                        console.log(err);
                        reject(err);
                    })
                }else{
                    reject(new Error("status invalid "));
                }
            }).catch(function(err){
                console.log(err)
                reject(err);
            })
        });
    }

    napasSchema.post('update',function(doc,next){
        var invoiceService = require('../service/invoice')
        var self = this;
        var model = this.model;
        console.log("self.paid ",self.paid);
        if(self.paid){
            CreateInvoiceFromNapas(self._id,model).then(function(invoice){
                if(!invoice){
                    return next(new Error('can not create invoice'));
                }

                model.update({_id : self._id},{
                     $set : { invoice : invoice._id }
                }).then(function(updateResult){
                    console.log("updateResult ",updateResult);
                }).catch(function(err){
                    console.log(err);
                })

                invoiceService.PaymentInvoice(invoice._id).then(function(result){
                    console.log(" invoiceService.PaymentInvoice ",result)
                    next();
                }).catch(function(err){
                    next(err);
                })
            }).catch(function(err){
                next(err);
            })
        }else{
            next();
        }
    })

    module.exports = napasSchema;

}catch (ex){
    Helper.ConsoleLog(ex)
}
