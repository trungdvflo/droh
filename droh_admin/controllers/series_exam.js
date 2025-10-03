var Helper = require('../helper/helper');
var ErrUtil = require('../error_code');
var SeriesExamModel = require('../models/series_exam');
var paraclinicalModel = require('../models/paraclinical');
var profileModel = require('../models/profile');
var UserModel = require('../models/user');
var OrderModel = require('../models/order');
var InvoiceModel = require('../models/invoice');
var mongoose = require('mongoose');

module.exports = {
    List: async function (req, res, next) {
        try {
            var query = req.query;
            var opts = Helper.DefaultListOption(query);
            var cond = {
                deleted: { $ne: true },
            }


            if (query.status) {
                cond["status"] = query.status
            }


            if (query.locked) {
                cond["locked"] = query.locked
            }


            if (query.list_his_user) {
                cond["his_user"] = { [Helper.MONGO_OPERATION.IN]: query.list_his_user };
            }


            if (query.from) {
                if (!cond["$and"])
                    cond["$and"] = [];

                cond["$and"].push({ created_time: { $gte: new Date(query.from) } });
            }


            if (query.to) {
                if (!cond["$and"])
                    cond["$and"] = [];

                cond["$and"].push({ created_time: { $lte: new Date(query.to) } });
            }
            var data = await SeriesExamModel.Model.find(cond)
                .sort(opts.sort)
                .skip(opts.offset)
                .limit(opts.limit)

            var listIdUser = []

            if (data) {
                if (query.select_id) {
                    var selected = await SeriesExamModel.Model.findOne({ _id: query.select_id })
                    if (selected)
                        data.push(selected);
                }

                data.forEach(item => {
                    listIdUser.push(item.creator);
                });
            }




            data = JSON.parse(JSON.stringify(data));
            var users = await UserModel.Model.find({ _id: { $in: listIdUser } });
            console.log("users == ", users);
            data = data.map(item => {
                users.forEach((ele) => {
                    console.log("ele._id", ele._id);
                    console.log("item.creator ", item.creator);

                    if (ele._id.toString() == item.creator.toString()) {
                        console.log("test ")
                        item.creator = ele;
                    }

                });

                return item;
            })
            console.log("data ", data);
            var count = await SeriesExamModel.Model.count(cond);
            Helper.successHandler(res, true, 200, { count: count, list: data })
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
        }
    },
    FindByID: async function (req, res, next) {
        try {
            var params = req.params;
            if (!params || !params.id)
                return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

            var data = await SeriesExamModel.Model.findById(params.id);
            if (!data)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('IdInvalid', 'en'));


            console.log("data._id ", data._id)
            var orders = await OrderModel.Model.aggregate()
                .match({
                    serial_exam: data._id
                })
                .lookup({
                    from: 'users',
                    localField: 'user',
                    foreignField: '_id',
                    as: 'user'
                })
                .unwind({ path: '$user', preserveNullAndEmptyArrays: true })
                .lookup({
                    from: 'paraclinical',
                    localField: 'paraclinicals',
                    foreignField: '_id',
                    as: 'paraclinicals'
                })
                .lookup({
                    from: 'profiles',
                    localField: 'profile',
                    foreignField: '_id',
                    as: 'profile'
                })
                .unwind({ path: '$profile', preserveNullAndEmptyArrays: true })

                .lookup({
                    from: 'health_service',
                    localField: 'service',
                    foreignField: '_id',
                    as: 'service'
                })
                .unwind({ path: '$service', preserveNullAndEmptyArrays: true })
                .lookup({
                    from: 'invoices',
                    localField: 'invoice',
                    foreignField: '_id',
                    as: 'invoice'
                })
                .lookup({
                    from: 'invoice_items',
                    localField: 'invoice.inv_items',
                    foreignField: '_id',
                    as: 'inv_items'
                })
                .unwind({ path: '$invoice', preserveNullAndEmptyArrays: true })
                .project({
                    _id: 1,
                    code: 1,
                    order_status: 1,
                    profile: 1,
                    // 'profile.last_name' : 1,
                    // 'profile.first_name' : 1,
                    // 'profile.name' : 1,
                    // 'profile.his_profile' : 1,
                    'paraclinicals': 1,
                    'inv_items': 1,
                    'user.username': 1,
                    'invoice': 1,
                    'service': 1,
                    'source': 1
                })

            // console.log("order ===",orders);
            var report = {
                count_order: orders.length,
                count_cancel: 0,
                count_wait_regis: 0,
                amount: 0
            }
            orders.forEach(item => {
                if (item.order_status == 'cancel')
                    report.count_cancel++;
                else if (item.order_status != 'registed') {
                    report.amount += item.invoice.totalMoney || 0;
                    report.count_wait_regis++;
                } else {
                    report.amount += item.invoice.totalMoney || 0;
                }
            })
            orders = orders || [];
            data = JSON.parse(JSON.stringify(data));
            data.orders = orders;
            data.report = report;

            Helper.successHandler(res, true, 200, data);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
        }
    },
    Create: async function (req, res, next) {
        try {
            var user = req.user;
            var data = req.body.one_health_msg;
            if (!data || !user)
                return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

            data.creator = user._id;
            data.his_user = user.his_user;

            var created = await SeriesExamModel.Model.create(data);
            if (!created)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));

            return Helper.successHandler(res, true, 200, created);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
        }
    },
    UpdateById: async function (req, res, next) {
        try {

            var params = req.params;
            var data = req.body.one_health_msg;
            var user = req.user;
            console.log("data == ", data);
            if (!params || !data || !params.id)
                return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

            if (data._id)
                delete data._id;

            var orders = await OrderModel.Model.find({ code: { $in: data.list } });
            orders = orders || [];
            var profileIds = [];
            var listIDs = [];
            var listDraft = [];
            var listWait = []
            var listInvs = []
            //console.log('orders ',orders);
            orders.forEach(item => {
                listIDs.push(item._id);
                listInvs.push(item.invoice);
                if (item.order_status == 'draft')
                    listDraft.push(item._id);

                if (item.order_status == 'wait_regis')
                    listWait.push(item._id)

                if (item.profile)
                    profileIds.push(item.profile)
            })

            var serialExam = await SeriesExamModel.Model.findById(params.id)
            console.log('serialExam ', serialExam);
            if (serialExam.status == 'wait_regis' && data.status == 'draft')
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('StatusInvalid', 'en'))
            // if (serialExam.status == data.status)
            //     delete data.status;

            // registed not update

            console.log('data ', data);
            if (data.status == 'registed')
                return Helper.successHandler(res, true, 200, {});


            if (data.status == 'wait_regis') {
                console.log('listIDs ', listIDs)
                console.log('listDraft ', listDraft);
                var profiles = await profileModel.Model.find({ _id: profileIds });
                for (var i = 0; i < profiles.length; i++) {
                    var profile = profiles[i];
                    if (!serialExam.source || serialExam.source == 'hong_duc')
                        if (!profile.his_profile || !profile.his_profile.patient_code || profile.his_profile.patient_code == "")
                            return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('HaveProfileNoPatientCode', 'en'));
                        else if (serialExam.source == 'drkhoa') {
                            if (!profile.drkhoa || !profile.drkhoa.patient_code || profile.drkhoa.patient_code == "")
                                return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('HaveProfileNoPatientCode', 'en'));
                        }
                }
                data.locked = true;
                // Update Order Status 
                var orderAddSerial = await OrderModel.Model.update({ _id: { $in: listIDs } }, { $set: { serial_exam: params.id } }, { multi: true })
                var orderDraft = await OrderModel.Model.update({ _id: { $in: listDraft } }, { $set: { status: 2, user_confirm: user._id, confirm_time: new Date } }, { multi: true })
                if (orderDraft) {
                    for (var i = 0; i < listInvs.length; i++) {
                        var updateInv = await InvoiceModel.Model.update({ _id: listInvs[i], payment: 'postpaid' },
                            { $set: { status: 'paid', modified_time: new Date() } },
                            { multi: true }
                        )

                        console.log("updateInv  ", updateInv)
                    }

                }
                console.log("orderAddSerial ", orderAddSerial)
                if (!orderDraft)
                    return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));


            } else if (data.status == 'cancel') {
                var orderAddSerial = await OrderModel.Model.update({ _id: { $in: listIDs } }, { $set: { serial_exam: params.id } }, { multi: true })
                var orderDraft = await OrderModel.Model.update({ _id: { $in: listDraft } }, { $set: { status: 4 } }, { multi: true })
                var orderWait = await OrderModel.Model.update({ _id: { $in: listWait } }, { $set: { status: 4 } }, { multi: true })
                var updateInv = await InvoiceModel.Model.update({ _id: { $in: listInvs }, payment: 'postpaid' },
                    { $set: { status: 'cancel', modified_time: new Date() } },
                    { multi: true }
                )
                var paraclinical = await paraclinicalModel.Model.update({ order: { $in: listIDs } }, { $set: { paraclinical_status: 'cancel' } })


                if (!orderDraft || !orderWait)
                    return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));

            } else if (data.status == 'draft') {
                console.log('listIDs ', listIDs);
                var orderAddSerial = await OrderModel.Model.update({ _id: { $in: listIDs } }, { $set: { serial_exam: params.id } }, { multi: true });
                console.log("orderAddSerial ", orderAddSerial);
            }

            var updated = await SeriesExamModel.Model.update({ _id: params.id }, { $set: data });
            console.log('updated ', updated);

            return Helper.successHandler(res, true, 200, {});

            // if(!updated)
            //     return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','en'));
            // Helper.successHandler(res,true,200,updated);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
        }
    },
    RemoveOrder: async function (req, res, next) {
        try {
            var data = req.body.one_health_msg;
            // list Id of order
            if (!data || !data.list)
                return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

            data.list = data.list.map(item => mongoose.Types.ObjectId(item))
            var orders = await OrderModel.Model.aggregate([
                {
                    $match: { _id: { $in: data.list } }
                },
                {
                    $lookup: {
                        from: "series_exam",
                        localField: "serial_exam",
                        foreignField: "_id",
                        as: "serial_exam"
                    }
                },
                {
                    $unwind: { path: "$serial_exam", preserveNullAndEmptyArrays: true }
                },
                {
                    $match: {
                        "serial_exam.locked": { $ne: true },
                        $or: [
                            { "serial_exam.status": "draft" },
                            { "serial_exam.status": "wait_regis" }
                        ]
                    }
                }
            ]);

            console.log("orders  ", orders);
            if (!orders || orders.length == 0)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));


            var listIds = []
            orders.forEach(order => {
                listIds.push(order._id);
            })
            var updated = await OrderModel.Model.update({ _id: { $in: listIds } }, {
                $set: {
                    serial_exam: null,
                    modified_time: new Date()
                },
            }, { multi: true })

            console.log("updatey ", updated)
            if (!updated)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));

            Helper.successHandler(res, true, 200, updated);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
        }
    }
}
