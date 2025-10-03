
/**
 * Created by Admin on 5/29/2017.
 */

var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var InvoiceSrv = require('../service/invoice');
var InvoiceModel = mongoose.model('Invoice', require('./invoice'));
var InvoiceService = require('../service/invoice');

var appointmentSchema = new Schema({
    description: String,
    doctor: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "user"
    },
    patient: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "user"
    },
    phone: String,
    location: {
        address: String,
        province: new Schema({
            province_id: Number,
            code: {
                type: String
            },
            vi_name: String,
            en_name: String
        }, { _id: false }),
        district: new Schema({
            district_id: Number,
            vi_name: String,
            en_name: String
        }, { _id: false }),
        ward: new Schema({
            ward_id: Number,
            auto_suggest_code: String,
            vi_name: String,
            en_name: String
        }, { _id: false }),
    },
    reason: String,
    note: String,
    first_name: String,
    last_name: String,
    status: {
        type: Number,
        default: 1
    },
    deleted: Number,
    payment_type: Number,
    amount: Number,
    discount: Number,
    total: Number,
    total_credit: Number,
    money_per_credit: Number,
    seq: Number,
    code: String,
    appointment_time: {
        type: Date,
        required: true
    },
    end_time: Date,
    created_time: {
        type: Date,
        default: Helper.GetCurrentDate()
    },
    modified_time: {
        type: Date,
        default: Helper.GetCurrentDate()
    },
    doctor_refer: {
        speciality: {
            type: Schema.Types.ObjectId,
            ref: "speciality"
        },
        note: String
    },
    hasPaidInvoice: {
        type: Boolean,
        default: false
    },
    invoice: {
        type: Schema.Types.ObjectId
    },
    isDoctorCancel : {
        type : Boolean,
        default : false
    }
}, { collection: 'appointments' })


appointmentSchema.post('save', function (doc, next) {
    if (doc && doc.status == 1) {
        try {
            var newInvoice = new InvoiceModel();
            newInvoice.invoiceType = "appointment";
            newInvoice.appointment = doc._id;
            newInvoice.cashType = "out";
            newInvoice.payment = doc.payment_type == 2 && "prepay" || "postpaid";
            newInvoice.creator = newInvoice.user = doc.patient;
            newInvoice.originMoney = newInvoice.totalMoney = doc.amount;
            newInvoice.originCredit = newInvoice.totalCredit = doc.total_credit;
            InvoiceModel.create(newInvoice).then(function (success) {
                doc.constructor.update({ _id: doc._id }, { $set: { invoice: success._id } }).then(function (data) {
                    console.log('updated', data)
                })

                if (success.payment == 'prepay')
                    InvoiceService.PaymentInvoice(success._id).then(function (result) {
                        console.log("result ", result);
                    })

                if (doc.payment_type == 1) {
                        var invoice = InvoiceService.CheckPromotionForInvoice(success).then(function (resultCheckPromotion) {
                            console.log("Result Check Promotion ", resultCheckPromotion)
                        });
                    }
            })
        } catch (ex) {
            console.log(ex);
        }
    }
    next()
})

appointmentSchema.pre('save', function (next) {
    next();
})

appointmentSchema.pre('update', function (next) {
    var self = this;
    var setCond = self._update["$set"];
    var pushCond = self._update["$push"];
    var conditions = self._conditions;
    console.log("setCond,pushCond,conditions ", setCond, pushCond, conditions)
    if (conditions._id && setCond.status && (setCond.status == 3 || setCond.status == 6)) {
        self.model.findOne({ _id: conditions._id }).then(function (appointment) {
            console.log(appointment);
            if (appointment && appointment.status != setCond.status) {
                self.refund = true;
                self._id = appointment._id;
                self.preData = appointment;
            }
            next();
        })
    } else {
        next();
    }
})

appointmentSchema.pre('update', function (next) {
    var self = this;
    var setCond = self._update["$set"];
    var pushCond = self._update["$push"];
    var conditions = self._conditions;
    console.log("setCond,pushCond,conditions ", setCond, pushCond, conditions)
    if (conditions._id && setCond.status && setCond.status == 4) {
        self.model.findOne({ _id: conditions._id }).then(function (appointment) {
            console.log(appointment);
            if (appointment && appointment.status != setCond.status) {
                self.complete = true;
                self._id = appointment._id;
                self.preData = appointment;
            }
            next();
        })
    } else {
        next();
    }
})

appointmentSchema.post("update", function (doc, next) {
    var self = this;
    console.log("self.refund ", self.refund)
    if (self.refund) {
        self.model.findOne({ _id: self._id }).then(function (appointment) {
            CreateInvoiceCancelAppointment(appointment)
            next();
        }).catch(function (err) {
            next(err);
        })
    } else {
        next()
    }
})

appointmentSchema.post("update", function (doc, next) {
    var self = this;
    console.log("self.complete ", self.complete)
    if (self.complete) {
        self.model.findOne({ _id: self._id }).then(function (appointment) {
            CreateInvoiceForDoctor(appointment)
            next();
        }).catch(function (err) {
            next(err);
        })
    } else {
        next()
    }
})

function CreateInvoiceForDoctor(appointment) {
    if (appointment.payment_type == 2) {
        InvoiceModel.findOne({ _id : appointment.invoice }).then(function (inv) {
            if (inv) {
                // Check Rule 
                var newInvoice = new InvoiceModel();
                newInvoice.invoiceType = "appointment";
                newInvoice.appointment = appointment._id;
                newInvoice.invoiceRefund = inv._id;
                newInvoice.cashType = "in";
                newInvoice.payment = "prepay";
                newInvoice.creator = newInvoice.user = appointment.doctor;
                newInvoice.originMoney = newInvoice.totalMoney = inv.originCredit;
                newInvoice.originCredit = newInvoice.totalCredit = inv.originMoney;
                // Check Rate refund 
                if (appointment.status == 4) {
                    newInvoice = CheckCompleteDoctor(appointment, newInvoice);
                    InvoiceModel.create(newInvoice).then(function (success) {
                        console.log("success ===",success)
                        InvoiceService.PaymentInvoice(success._id).then(function (result) {
                            console.log('test', result)
                        })
                    })
                }
            }
        })
    }
}

function CheckCompleteDoctor(appointment, invoice) {
    var default_rate = 0.8;
    var credit_success = invoice.originCredit;
    if (cash_info.appointment) {
        if (cash_info.appointment.complete) {
            default_rate = cash_info.appointment.complete;
        }
    }
    credit_success = Math.floor(credit_success * default_rate)
    invoice.totalCredit = credit_success
    invoice.totalMoney = credit_success
    return invoice
}

function CheckTimeToRefund(appointment, invoice) {
    var defaultPatientCancel = {
        limit: 30,
        rate: 0.5
    }

    if (cash_info && cash_info.appointment && cash_info.appointment.patient_cancel) {
        var patient_cancel = cash_info.appointment.patient_cancel
        if (patient_cancel.limit) {
            defaultPatientCancel.limit = patient_cancel.limit;
        }

        if (patient_cancel.rate) {
            defaultPatientCancel.rate = patient_cancel.rate;
        }
    }

    var total_credit = invoice.totalCredit;
    var total_money = invoice.totalMoney;
    var currentDate = Helper.GetCurrentDate();
    var offsetTime = currentDate.getTime() - appointment.created_time.getTime();
    var expired = 0;
    // Check limit time 
    offsetTime = offsetTime - (defaultPatientCancel.limit * 60 * 1000); // mili sec
    if (offsetTime > 0) {
        total_credit = Math.floor(defaultPatientCancel.rate * parseFloat(total_credit));
        total_money = Math.floor(defaultPatientCancel.rate * parseFloat(total_money));
        expired = 1;
    }

    invoice.totalCredit = total_credit
    invoice.totalMoney = total_money
    return invoice
}

function CreateInvoiceCancelAppointment(appointment) {
    InvoiceModel.findOne({ appointment: appointment._id, payment: 'prepay' }).then(function (inv) {
        if (inv) {
            // Check Rule 
            var newInvoice = new InvoiceModel();
            newInvoice.invoiceType = "refund_appointment";
            newInvoice.appointment = appointment._id;
            newInvoice.invoiceRefund = inv._id;
            newInvoice.cashType = "in";
            newInvoice.payment = "prepay";
            newInvoice.creator = newInvoice.user = appointment.patient;
            newInvoice.originMoney = newInvoice.totalMoney = inv.totalMoney;
            newInvoice.originCredit = newInvoice.totalCredit = inv.totalCredit;
            // Check Rate refund 
            if (appointment.status == 3 && !appointment.isDoctorCancel) {
                newInvoice = CheckTimeToRefund(appointment, newInvoice);
            }


            InvoiceModel.create(newInvoice).then(function (success) {
                InvoiceService.PaymentInvoice(success._id).then(function (result) {
                    console.log('test', result)
                })
            })
        }
    })
};



module.exports = appointmentSchema;

