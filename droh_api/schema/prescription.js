/**
 * Created by Admin on 4/23/2017.
 */
try {
    var Helper = require('../helper/helper');
    var logger = require('../helper/logger');
    var logModel = {
        funcName: "",
        fileName: "prescription",
        type: "model"
    }
    var logObj = "";
    var mongoose = require('mongoose');
    var Schema = mongoose.Schema;
    var prescriptionSchema = new Schema({
        doctor: {
            type: Schema.Types.ObjectId,
            ref: "user"
        },
        patient: {
            type: Schema.Types.ObjectId,
            ref: 'user',
        },
        prescription: [new Schema({
            drug: {
                drug_material_id: Number,
                proprietary_name: String,
                original_name: String,
                price: Number,
                code: String,
                insurance_name: String,
                code_insurance: String
            },
            total_quantity: Number,
            days: Number,
            how_use: {
                morning: {
                    quantity: Number,
                    note: ""
                },
                afternoon: {
                    quantity: Number,
                    note: ""
                },
                evening: {
                    quantity: Number,
                    note: ""
                },
                night: {
                    quantity: Number,
                    note: ""
                }
            },
            unit: String,
            other_use: String,
            usage: String,
            note: String
        })],
        diagnose: String,
        summary_note: String,
        created_time: Date,
        modified_time: Date,
        type: Number,
        status: Number,//1,2 : Mới tạo, 3, 4 => Đã XN, 5 => 'Chờ giao hàng', 6 => 'Thành công', 7 =>  Hủy , 8 => Hoàn thành
        total: Number,
        total_credit: Number,
        delivery_fee: Number,
        money_per_credit: Number,
        icd10: [{
            code: {
                type: String
            },
            description: String
        }],
        room: {
            type: Schema.Types.ObjectId,
            ref: "room-list"
        },
        call_history: {
            type: Schema.Types.ObjectId,
            ref: "call_history"
        },
        order_ticket_id: String,
        order_code: String,
        order_status: String,
        payment_type: {
            type: Number
        },
        refund: [{
            type: Schema.Types.ObjectId,
            ref: "payment_his"
        }],
        deleted: Number,
        seq: Number,
        code: String,
        hasPaidInvoice: {
            type: Boolean,
            default: false
        },
        invoice: {
            type: Schema.Types.ObjectId
        },
        is_sync_by : { 
            type : String,
            enum: ["hong_duc", "dr_khoa"]
        },
        is_active: {    
            type: Boolean,
            default: true
        },
        his_prescription_meta: {},
        delivery :{   type: Schema.Types.ObjectId }
    }, { versionKey: false, collection: 'prescriptions' });
    prescriptionSchema.pre("save", function (next) {
        var self = this;
        if (self.isNew) {
            self.wasNew = true;
        }
        next();
    })

    var InvoiceModel = mongoose.model('Invoice', require('./invoice'));
    var createPrescription = function (doc) {
        console.log("create invoice Prescription")
        return new Promise(function (resolve, reject) {
            try {
                var newInvoice = new InvoiceModel();
                newInvoice.invoiceType = "prescription";
                newInvoice.prescription = doc._id;
                newInvoice.cashType = "out";
                newInvoice.payment = "prepay";
                newInvoice.creator = newInvoice.user = doc.patient;
                newInvoice.originMoney = newInvoice.totalMoney = doc.total;
                newInvoice.originCredit = newInvoice.totalCredit = doc.total_credit;
                InvoiceModel.create(newInvoice).then(function (result) {
                    resolve(result);
                }).catch(function (err) {
                    throw err;
                })
            } catch (ex) {
                console.log(ex);
                reject(ex);
            }
        })
    }

    var UpdateInvoiceByInvoiceType = function (invoice, model) {
        console.log("update invoice Prescription")
        return new Promise(function (resolve, reject) {
            try {
                model.update({ _id: invoice.prescription }, {
                    $set: {
                        invoice: invoice._id
                    }
                }).then(function (result) {
                    resolve(result);
                }).catch(function (err) {
                    throw err;
                })
            } catch (ex) {
                console.log(ex);
                reject(ex);
            }
        })
    }

    var RollBack = function (id, model) {
        return new Promise(function (resolve, reject) {
            try {
                model.update({ _id: id }, {
                    $set: {
                        deleted: 1
                    }
                }).then(function (result) {
                    resolve(result);
                }).catch(function (err) {
                    throw err;
                })
            } catch (ex) {
                console.log(ex);
                reject(ex);
            }
        })
    }


    var RollBackStatus = function (id, statusRollback, model) {
        return new Promise(function (resolve, reject) {
            try {
                model.update({ _id: id }, {
                    $set: {
                        status: statusRollback
                    }
                }).then(function (result) {
                    resolve(result);
                }).catch(function (err) {
                    throw err;
                })
            } catch (ex) {
                console.log(ex);
                reject(ex);
            }
        })
    }


    var RecallFunction = function (func) {
        return new Promise(function (resolve, reject) {
            try {
                func.then(function (result) {
                    console.log("Recall success")
                }).catch(function (err) {
                    throw err;
                })
            } catch (ex) {
                console.log(ex);
                reject(ex);
            }
        })
    }

    var RefundPrescription = function (prescriptionId, prescriptionModel) {
        var InvoiceService = require('../service/invoice');
        var PaymentModel = require('../models/payment_his');
        console.log("refund presctiption");
        return new Promise(function (resolve, reject) {
            try {
                prescriptionModel.findOne({ _id: prescriptionId }).then(function (prescription) {
                    if (!prescription) {
                        throw new Error('Prescription not found id', prescriptionId);
                        return;
                    }

                    InvoiceModel.findById(prescription.invoice).then(function (invoice) {
                        if (!invoice) {
                            throw new Error('Invoice not found id ', prescription.invoice);
                            return;
                        }

                        if (invoice.payment == "prepay") {
                            var refundInvoice = new InvoiceModel();
                            refundInvoice.invoiceType = "refund_prescription";
                            refundInvoice.prescription = prescription._id;
                            refundInvoice.cashType = "in";
                            refundInvoice.payment = "prepay";
                            refundInvoice.checkPromotion = true;
                            refundInvoice.invoiceRefund = invoice._id
                            refundInvoice.creator = refundInvoice.user = invoice.user;
                            refundInvoice.originMoney = refundInvoice.totalMoney = invoice.totalMoney;
                            refundInvoice.originCredit = refundInvoice.totalCredit = invoice.totalCredit;
                            refundInvoice.isRefund = true;
                            InvoiceModel.create(refundInvoice).then(function (newInvoice) {
                                InvoiceService.PaymentInvoice(newInvoice._id).then(function (payHis) {
                                    resolve(payHis);
                                    console.log("prescription.order_code ", prescription.order_code, prescription.order_status, prescription.order_status)
                                    if (prescription.order_code && prescription.order_status && prescription.order_status == "canceled") {
                                        //prescriptionModel.update()
                                        prescriptionModel.update({ _id: prescription._id }, {
                                            $push: {
                                                refund: payHis._id
                                            }
                                        }).then(function (result) {
                                            console.log("Update refund payhis success");
                                        }).catch(function (err) {
                                            console.log("Update refund id payment to prescription ", prescription._id);
                                        })
                                    }
                                }).catch(function (err) {
                                    console.log("throw 1")
                                    reject(err);
                                })
                            }).catch(function (err) {
                                console.log("throw 2")
                                reject(err);
                            })
                        } else {
                            throw new Error("Can not refund with order prepay");
                            return;
                        }
                    }).catch(function (err) {
                        console.log("throw 3")
                        reject(err);
                    })

                }).catch(function (error) {
                    console.log("throw 4")
                    reject(error);
                })
            } catch (ex) {
                console.log("Reject ===")
                console.log(ex);
                reject(ex);
            }
        })
    }
    // Refund Prescription 
    prescriptionSchema.pre('update', function (next) {
        try {
            console.log("pre update prescription call");
            var self = this;
            var setCond = self._update["$set"] || {};
            var pushCond = self._update["$push"] || {};
            var conditions = self._conditions || {};
            console.log("setCond,conditions,pushCond ",setCond, conditions, pushCond);
            if (setCond.status && conditions._id) {
                this.model.findOne({ _id: conditions._id }).then(function (doc) {
                    if (doc)
                        console.log("doc status", doc.status);
                    self.statusRollback = doc.status;
                    self._id = conditions._id
                    if (doc && (doc.status == 1 || doc.status == 2) && setCond.status == 3) {
                        self.paid = true;
                        self._id = conditions._id
                        self.invoiceId = doc.invoice
                        console.log("Set self ", self);
                    }

                    if (doc && doc.payment_type == 1 && (doc.status == 3 || doc.status == 5 || doc.status == 7) && setCond.status == 8) {
                        self.paid = true;
                        self.isRefund = true;
                        self._id = conditions._id
                        console.log("Set self refund", self);
                    }

                    if (doc && doc.status != 4 && setCond.status == 4) {
                        self.changePostPay = true;
                        self._id = conditions._id;
                        self.invoiceId = doc.invoice
                    }

                    next();
                }).catch(function (err) {
                    console.log("pre update prescription findOne error ", err);
                    throw err;
                })
            } else if (conditions._id && pushCond.refund) {
                console.log("Update refund on prescription")
                this.model.findOne({ _id: conditions._id }).then(function (doc) {
                    self.statusRollback = doc.status;
                    self._id = doc._id;
                    self.hasRefuncPayment = true;
                    next();
                })
            } else {
                next();
            }


        } catch (ex) {
            console.error("pre update prescription error ", ex);
            next(ex);
        }
    })
    // Service 
    var UpdateRefundToPha = function (prescription) {
        var PaymentModel = require('../models/payment_his');
        var PrescriptionService = require('../service/prescription');
        return new Promise(function (resolve, reject) {

            PaymentModel.Model.findById(prescription.refund).then(function (payment) {
                PrescriptionService.UpdateRefund(prescription, payment).then(function (result) {
                    if (result.success !== true) {
                        reject(new Error("Update Status to PHA fail"));
                        return;
                    }

                    console.log("result from PHA ", result);

                    resolve(result);
                })
            }).catch(function (err) {
                reject(err);
            })
        }).catch(function (err) {
            reject(err);
        })
    }

    prescriptionSchema.post('update', function (doc, next) {
        try {
            console.log("post update prescription call");
            var InvoiceService = require('../service/invoice');
            var self = this;
            var model = this.model;
            if (self.paid) {
                if (!self.isRefund) {
                    console.log("self.paid ", self.paid)
                    // Call Payment success will next
                    InvoiceService.PaymentInvoice(self.invoiceId).then(function (invoice) {
                        console.log("post update");
                        next();
                    }).catch(function (err) {
                        next(err);
                    })
                } else {
                    RefundPrescription(self._id, this.model).then(function (result) {
                        console.log("Refund success")
                        console.log("result ", result);
                        next();
                    }).catch(function (err) {
                        console.log(err);
                        RollBackStatus(self._id, self.statusRollback, self.model).then(function (result) {
                            console.log("Roll back status succes !!");
                        })
                        next(err);
                    })
                }
            } else {
                console.log("self.hasRefuncPayment ", self.hasRefuncPayment);
                if (self.hasRefuncPayment) {
                    //
                    this.model.findOne({ _id: self._id }).then(function (prescription) {
                        if (prescription.status == 8 && prescription.order_status == Constant.CANCELED && prescription.payment_type == 1)
                            UpdateRefundToPha(prescription).then(function (result) {
                                model.update({ _id: self._id }, {
                                    $set: {
                                        order_status: Constant.REFUNDED
                                    }
                                }).then(function (result) {
                                    console.log("Update order status refund");
                                    console.log("result ", result)
                                    next();
                                }).catch(function (err) {
                                    next(err);
                                })
                            }).catch(function (err) {
                                console.log(err);
                                next(err);
                            })
                    })

                } else {
                    next();
                }

            }
        } catch (ex) {
            console.log("post update prescription error ", ex);
            if (self._id && self.statusRollback < 5)
                RollBackStatus(self._id, self.statusRollback, doc.constructor).then(function (result) {
                    console.log("Roll back status succes !!");
                })
                    .catch(function (ex) {
                        console.log(ex);
                    })
            next(ex);
        }
    })

    // Update Prescription Post Paid;
    prescriptionSchema.post('update', function (doc, next) {
        var self = this;
        if (self.changePostPay) {
            InvoiceModel.findOne({ _id: self.invoiceId, status: { $ne: 'paid' } }).then(function (invoice) {
                if (!invoice) return next(new Error("Invoice not found"));

                InvoiceModel.update({ _id: self.invoiceId, status: { $ne: 'paid' } }, {
                    $set: {
                        payment: 'postpaid',
                        checkPromotion: false,
                        totalMoney: invoice.originMoney,
                        totalCredit: invoice.originCredit
                    }
                }).then(function (result) {
                    console.log("Invoice update to postpaid ", result);
                    next();
                })
            })

        } else {
            next();
        }
    })
    prescriptionSchema.post("save", function (doc, next) {
        //console.log('test', doc);
        //console.log('test this', this);
        var self = this;
        try {
            if (doc.wasNew) {
                createPrescription(doc).then(function (result) {
                    UpdateInvoiceByInvoiceType(result, doc.constructor).then(function (result) {
                        console.log("Update Success")
                        next();
                    }).catch(function (err) {
                        RollBack(result._id, InvoiceModel)
                        throw err;
                    })
                }).catch(function (err) {
                    RollBack(doc._id, doc.constructor)
                    throw err;
                })

            } else {
                next(); å
            }
        } catch (ex) {
            console.log(ex);
            next(ex);
        }
    })


    module.exports = prescriptionSchema;
} catch (ex) {
    Helper.ConsoleLog(ex);
}
