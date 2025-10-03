const OrderModel = require('../models/order');
const Helper = require('../helper/helper');
const ParaclinicalModel = require('../models/paraclinical');
const InvoiceModel = require('../models/invoice');
const OHCardHelper = require('../helper/oh_card');
const Q = require('q');
const mongoose = require('mongoose')


const RegisterParaclinical = async (paraclinicals, newOrderId, newInvoiceId) => {
    var order = await OrderModel.Model.findById(newOrderId);
    var old_Pars = await ParaclinicalModel.Model.find({
        _id: {
            $in: paraclinicals
        }
    });
    var results = [];
    var promise = [];
    var dfd = Q.defer();
    var cpPars = JSON.parse(JSON.stringify(old_Pars));
    cpPars.forEach(async (o) => {
        var e = JSON.parse(JSON.stringify(o));
        delete e.modified_time;
        delete e.cancel_by;
        delete e._id;
        e.created_time = new Date();
        e.order = newOrderId;
        e.paraclinical_status = 'draft';
        e.status = 1
        e.registerAgain = true;
        e.profile = order.profile;
        promise.push(ParaclinicalModel.CreateWhenRegisterAgain(e, newInvoiceId, o._id).then(function (r) {
            results.push(r._id)
        }))
    })
    Q.all(promise).then(function (success) {
        dfd.resolve(results)
    })
    return dfd.promise;

};
const RegisterInvoice = async (invoiceId, newOrderId) => {

    var inv = await InvoiceModel.Model.findById(invoiceId);
    var _inv = JSON.parse(JSON.stringify(inv));
    _inv.created_time = new Date();
    _inv.status = 'new';
    _inv.order = newOrderId;
    _inv.payment = 'postpaid';
    delete _inv.modified_time;
    delete _inv._id;
    delete _inv.seq;
    delete _inv.code;
    delete _inv.modified_time;
    delete _inv.cancel_by
    _inv.registerAgain = true;
    return await InvoiceModel.Model.create(_inv);
}


const RegisterAgain = async (req, res, next) => {
    var id = req.params.orderId;
    var old_order = await OrderModel.Model.findById(mongoose.Types.ObjectId(id))
    var _bkOD = JSON.parse(JSON.stringify(old_order));
    var strs = '_id status order_status seq cancel_by his_verify created_time modified_time update updated_time code invoice paraclinicals hasPaidInvoice'.split(' ')
    for (var i = 0; i < strs.length; i++) {
        delete _bkOD[strs[i]]
    };
    OHCardHelper.GenCodeBySeq('order', 'seq', 'SV', async function (err, codeInfo) {
        _bkOD.code = codeInfo.code;
        _bkOD.seq = codeInfo.seq;
        _bkOD.created_time = new Date();
        _bkOD.order_status = 'draft';
        _bkOD.registerAgain = true;
        _bkOD.payment_type = 1;
        var new_order = await OrderModel.Model.create(_bkOD);
        var invoice = await RegisterInvoice(old_order.invoice, new_order._id);
        new_order.invoice = invoice._id;
        RegisterParaclinical(old_order.paraclinicals, new_order._id, invoice._id).then(async function (paraclinicals) {
            new_order.paraclinicals = paraclinicals
            var results = await OrderModel.Model.findOneAndUpdate({
                _id: new_order._id
            }, {
                $set: new_order
            }, {
                new: true
            });
            return Helper.successHandler(res, true, 200, results)
        })
    });


}

module.exports = RegisterAgain