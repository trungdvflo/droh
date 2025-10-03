const profileModel = require('../models/profile');
const Helper = require('../helper/helper');
const Config = require('../config/config.json')
const moment = require('moment');
const Constant = require('../constant');
const ErrUtil = require('../error_code');
const UserModel = require('../models/user');
const InvoiceModel = require('../models/invoice');
const mongoose = require('mongoose');
const CONSTANT_HELPER = require('../helper/constantHelper');
const LogDebug = require('../helper/log_debug');
const Logger = require('../helper/log_v3');
const BaseService = require('../helper/base_service');
const GroupModel = require('../models/group_user')

module.exports = {
  GetUserBalanceQuery: async (options) => {
    //let options = Helper.DefaultListOption(query);
    let match = { deleted: { $ne: 1 } }

    let listType = [
      "prescription",
      "paraclinical",
      "service",
      "promotion",
      "call_his",
      "chat",
      "appointment",
      "napas",
      "one_pay",
      "top-up",
      "oh_card",
      "epay_bank",
      "nganluong",
      "oh_foundation",
      "schedule_appointment",
      "debit"
    ]

    let listRefund = [
      "refund_prescription",
      "refund_appointment",
      "refund_paraclinical",
      "refund_service",
      "refund_other",
      "refund_schedule_appointment"
    ]

    let listCashIn = ["napas", "one_pay", "top-up", "oh_card", "epay_bank", "nganluong", "onepay_atm", "onepay_visa"];

    if (options.showall) {
      delete options.offset;
      delete options.limit;
    }

    if (options.userid) match.user = mongoose.Types.ObjectId(options.userid);
    if (options.status) match.status = options.status;
    if (options.invoiceType && options.invoiceType != 'all') match.invoiceType = options.invoiceType;

    if (options.payment && options.payment != 'all') {
      match.payment = options.payment;
    }


    if (options.username_creator) {
      var userFind = await UserModel.Model.findOne({ username: options.username_creator });
      if (userFind) {
        match.user = userFind._id
      } else {
        return Helper.ResponseFormat(res, true, { list: [], count: 0, report: null, report_recharge: null });
      }
    }

    if (options.from) {
      if (match["$and"]) {
        match["$and"].push({
          'created_time': {
            $gte: new Date(options.from)
          }
        })
      } else {
        match["$and"] = [{
          'created_time': {
            $gte: new Date(options.from)
          }
        }]
      }
    }

    if (options.to) {
      if (match["$and"]) {
        match["$and"].push({
          'created_time': {
            $lte: new Date(options.to)
          }
        })
      } else {
        {
          match["$and"] = [{
            'created_time': {
              $lte: new Date(options.to)
            }
          }]
        }
      }
    }


    if (options.report_type) {
      var listFindType = []
      // filter status = paid
      match.status = 'paid';
      if (options.invoiceType && options.invoiceType != 'all')
        if (options.report_type == 'all') {
          if (options.invoiceType != 'all')
            listFindType.push(options.invoiceType)
          var refund = InvTypeRefund(options.invoiceType)
          if (refund != "" && listFindType.indexOf(refund) == -1) {
            listFindType.push(refund)
          }
        } else if (options.report_type == 'refund') {
          var refund = InvTypeRefund(options.invoiceType)
          if (refund != "" && listFindType.indexOf(refund) == -1) {
            listFindType.push(refund)
          }
        } else {
          listFindType.push(options.invoiceType)
        }
      else {
        listType.forEach(item => {
          if (options.report_type == 'all') {
            listFindType.push(item)
            var refund = InvTypeRefund(item)
            if (refund != "" && listFindType.indexOf(refund) == -1) {
              listFindType.push(refund)
            }
          } else if (options.report_type == 'refund') {
            var refund = InvTypeRefund(item)
            if (refund != "" && listFindType.indexOf(refund) == -1) {
              listFindType.push(refund)
            }
          } else {
            listFindType.push(item)
          }
        })
      }

      if (options.invoiceType == 'all_recharge') {
        listFindType = listCashIn;
      }

      if (listFindType.length > 0)
        match.invoiceType = { $in: listFindType }

      if (options.invoiceType === 'recharge')
        match.invoiceType = { $in: listCashIn }

    }

    if (options.debit_type) {
      match['debit_info.type'] = options.debit_type
    }

    if (options.debit_serial) {
      match['debit_info.serial'] = options.debit_serial;
    }

    console.log("match ==================", match);


    return match;
  },
  GetSqlExaminationList: async (condition, query) => {
    return [
      {
        $match: condition
      },
      {
        $sort: { confirm_time: -1 }
      },
      {
        $lookup: {
          from: 'paraclinical',
          localField: '_id',
          foreignField: 'order',
          as: 'paraclinical'
        }
      },
      {
        $unwind: { path: '$paraclinical', preserveNullAndEmptyArrays: true }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: { path: '$user', preserveNullAndEmptyArrays: true }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user_confirm',
          foreignField: '_id',
          as: 'user_confirm'
        }
      },
      {
        $unwind: { path: '$user_confirm', preserveNullAndEmptyArrays: true }
      },
      {
        $lookup: {
          from: 'invoices',
          localField: 'invoice',
          foreignField: '_id',
          as: 'invoice'
        }
      },
      {
        $unwind: { path: '$invoice', preserveNullAndEmptyArrays: true }
      },
      {
        $match: {
          $or: [
            { 'paraclinical.paraclinical_status': 'registed' },
            { 'paraclinical.paraclinical_status': 'done' }
          ]
        }
      },

      {
        $project: {
          _id: 1,
          code: 1,
          status: 1,
          amount: 1,
          created_time: 1,
          confirm_time: 1,
          'user._id': 1,
          'user.username': 1,
          'user.first_name': 1,
          'user.last_name': 1,
          'user.birthday': 1,
          'user.sex': 1,
          'user_confirm._id': "$user_confirm._id",
          'user_confirm.username': "$user_confirm.username",
          'invoice._id': "$invoice._id",
          'invoice.status': "$invoice.status",
          'invoice.code': "$invoice.code",
          'invoice.originCredit': "$invoice.originCredit",
          'invoice.discountCredit': "$invoice.discountCredit",
          'invoice.totalCredit': "$invoice.totalCredit",
          'invoice.payment': "$invoice.payment",
          'patient': "$paraclinical.patient",
          'profile': "$paraclinical.profile",
          'paraclinical.code': "$paraclinical.code",
          'paraclinical.paraclinical_status': "$paraclinical.paraclinical_status",
          'paraclinical.send_patient': "$paraclinical.send_patient",
          'service': "$paraclinical.services"
        }
      },
      {
        $lookup: {
          from: 'profiles',
          localField: 'profile',
          foreignField: '_id',
          as: 'profile'
        }
      },
      {
        $unwind: { path: '$profile' }
      },
      {
        $unwind: { path: '$service' }
      },
      {
        $project: {
          _id: 1,
          'patient_code': '$profile.his_profile.patient_code',
          code: 1,
          amount: 1,
          status: 1,
          created_time: 1,
          confirm_time: 1,
          user: 1,
          user_confirm: 1,
          patient: 1,
          paraclinical: 1,
          invoice: 1,
          'service.paraclinical_status': "$paraclinical.paraclinical_status",
          'service.send_patient': "$paraclinical.send_patient",
          'service.code': 1,
          'service.vi_name': 1,
          'service.en_name': 1,
          'service.normal_price': 1,
          'service.his_price': 1,
          'service.insurance_price': 1,
          'service.insurance_name': 1,
          'service.vi_group_name': 1,
          'service.service_group_id': 1,
          'service.payment_type': 1,
          'service.payment_price': 1,
          'profile.phone': 1,
          'profile.name': 1,
          'profile.code': 1,
          'profile.sex': 1,
          'profile.his_profile': 1
        }
      },
      {
        $group: {
          _id: "$code",
          profile: { $last: "$profile" },
          code: { $last: '$code' },
          user: { $last: "$user" },
          status: { $last: "$status" },
          created_time: { $last: "$created_time" },
          confirm_time: { $last: "$confirm_time" },
          user_confirm: { $last: "$user_confirm" },
          patient: { $last: "$patient" },
          amount: { $last: "$amount" },
          invoice: { $last: "$invoice" },
          services: {
            $push: "$service"
          }

        }
      },
      {
        $skip: query.offset
      },
      {
        $limit: query.limit
      },
      {
        $project: {
          _id: 0
        }
      }
    ];

    //Ma benh nhan
    //Ten benh nhan
    //So dien thoai
    //Dich vu
    //MA SV -
    //Xac nhan - 
    //Gia HIS -
    //Gia OH - 
    //Thanh toan
  },
  GetSqlNewExaminationList: async (condition, query) => {
    let aggregate = [
      { $match: condition },
      { "$lookup": { "from": "users", "localField": "user", "foreignField": "_id", "as": "user" } },
      { "$unwind": { "path": "$user", "preserveNullAndEmptyArrays": true } },
      { "$lookup": { "from": "users", "localField": "user_confirm", "foreignField": "_id", "as": "user_confirm" } },
      { "$unwind": { "path": "$user_confirm", "preserveNullAndEmptyArrays": true } },
      { "$lookup": { "from": "invoices", "localField": "invoice", "foreignField": "_id", "as": "invoice" } },
      { "$unwind": { "path": "$invoice", "preserveNullAndEmptyArrays": true } },
      { "$lookup": { "from": "paraclinical", "localField": "_id", "foreignField": "order", "as": "paraclinical" } },
      { "$unwind": { "path": "$paraclinical", "preserveNullAndEmptyArrays": true } },
      {
        "$match": {
          "$or": [
            { "paraclinical.paraclinical_status": "registed" },
            { "paraclinical.paraclinical_status": "done" }
          ]
        }
      },
      { "$unwind": { "path": "$paraclinical.services" } }
    ];
    if (query.report) {
      aggregate.push(
        { $group: { "_id": "$code", "doc": { "$last": "$$ROOT" }, "services": { $push: "$paraclinical.services" } } }
      )
    } else {
      aggregate.push(
        { $group: { "_id": "$code", "doc": { "$last": "$$ROOT" }, "services": { $push: "$paraclinical.services" } } },
        { $skip: Number(query.offset) },
        { $limit: Number(query.limit) }
      )
    }

    aggregate.push({ $project: { _id: 0, doc: 1, services: 1 } }, { $sort: { confirm_time: -1 } });
    //Ma benh nhan ,Ten benh nhan ,So dien thoai ,Dich vu ,MA SV - ,Xac nhan -  ,Gia HIS - ,Gia OH -  ,Thanh toan
    return aggregate;
  },
  GetSqlExaminationListAll: async (condition, query) => {
    return [
      {
        $match: condition
      },
      {
        $sort: { confirm_time: -1 }
      },
      {
        $lookup: {
          from: 'paraclinical',
          localField: '_id',
          foreignField: 'order',
          as: 'paraclinical'
        }
      },
      {
        $unwind: { path: '$paraclinical', preserveNullAndEmptyArrays: true }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: { path: '$user', preserveNullAndEmptyArrays: true }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user_confirm',
          foreignField: '_id',
          as: 'user_confirm'
        }
      },
      {
        $unwind: { path: '$user_confirm', preserveNullAndEmptyArrays: true }
      },
      {
        $lookup: {
          from: 'invoices',
          localField: 'invoice',
          foreignField: '_id',
          as: 'invoice'
        }
      },
      {
        $unwind: { path: '$invoice', preserveNullAndEmptyArrays: true }
      },
      {
        $match: {
          $or: [
            { 'paraclinical.paraclinical_status': 'registed' },
            { 'paraclinical.paraclinical_status': 'done' }
          ]
        }
      },

      {
        $project: {
          _id: 1,
          code: 1,
          status: 1,
          amount: 1,
          created_time: 1,
          confirm_time: 1,
          'user._id': 1,
          'user.username': 1,
          'user.first_name': 1,
          'user.last_name': 1,
          'user.birthday': 1,
          'user.sex': 1,
          'user_confirm._id': "$user_confirm._id",
          'user_confirm.username': "$user_confirm.username",
          'invoice._id': "$invoice._id",
          'invoice.status': "$invoice.status",
          'invoice.code': "$invoice.code",
          'invoice.originCredit': "$invoice.originCredit",
          'invoice.discountCredit': "$invoice.discountCredit",
          'invoice.totalCredit': "$invoice.totalCredit",
          'invoice.payment': "$invoice.payment",
          'patient': "$paraclinical.patient",
          'profile': "$paraclinical.profile",
          'paraclinical.code': "$paraclinical.code",
          'paraclinical.paraclinical_status': "$paraclinical.paraclinical_status",
          'paraclinical.send_patient': "$paraclinical.send_patient",
          'service': "$paraclinical.services"
        }
      },
      {
        $lookup: {
          from: 'profiles',
          localField: 'profile',
          foreignField: '_id',
          as: 'profile'
        }
      },
      {
        $unwind: { path: '$profile' }
      },
      {
        $unwind: { path: '$service' }
      },
      {
        $project: {
          _id: 1,
          'patient_code': '$profile.his_profile.patient_code',
          code: 1,
          amount: 1,
          status: 1,
          created_time: 1,
          confirm_time: 1,
          user: 1,
          user_confirm: 1,
          patient: 1,
          paraclinical: 1,
          invoice: 1,
          'service.paraclinical_status': "$paraclinical.paraclinical_status",
          'service.send_patient': "$paraclinical.send_patient",
          'service.code': 1,
          'service.vi_name': 1,
          'service.en_name': 1,
          'service.normal_price': 1,
          'service.his_price': 1,
          'service.insurance_price': 1,
          'service.insurance_name': 1,
          'service.vi_group_name': 1,
          'service.service_group_id': 1,
          'service.payment_type': 1,
          'service.payment_price': 1,
          'profile.phone': 1,
          'profile.name': 1,
          'profile.code': 1,
          'profile.sex': 1,
          'profile.his_profile': 1
        }
      },
      {
        $group: {
          _id: "$code",
          profile: { $last: "$profile" },
          code: { $last: '$code' },
          user: { $last: "$user" },
          status: { $last: "$status" },
          created_time: { $last: "$created_time" },
          confirm_time: { $last: "$confirm_time" },
          user_confirm: { $last: "$user_confirm" },
          patient: { $last: "$patient" },
          amount: { $last: "$amount" },
          invoice: { $last: "$invoice" },
          services: {
            $push: "$service"
          }

        }
      },
      {
        $project: {
          _id: 0
        }
      }
    ];

  },
  GetSqlExaminationExport: async (condition, query) => {
    return [
      {
        $match: condition
      },
      {
        $sort: { confirm_time: -1 }
      },
      {
        $lookup: {
          from: 'paraclinical',
          localField: '_id',
          foreignField: 'order',
          as: 'paraclinical'
        }
      },
      {
        $unwind: { path: '$paraclinical', preserveNullAndEmptyArrays: true }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: { path: '$user', preserveNullAndEmptyArrays: true }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user_confirm',
          foreignField: '_id',
          as: 'user_confirm'
        }
      },
      {
        $unwind: { path: '$user_confirm', preserveNullAndEmptyArrays: true }
      },
      {
        $match: {
          $or: [
            { 'paraclinical.paraclinical_status': 'registed' },
            { 'paraclinical.paraclinical_status': 'done' }
          ]
        }
      },
      {
        $lookup: {
          from: "invoice_items",
          localField: "paraclinical._id",
          foreignField: "paraclinical",
          as: "paraclinical.invoice_exam"
        }
      },
      {
        $lookup: {
          from: "invoices",
          localField: "paraclinical.invoice",
          foreignField: "_id",
          as: "paraclinical.invoice"
        }
      },
      {
        $unwind: { path: '$paraclinical.invoice_exam', preserveNullAndEmptyArrays: true }
      },
      {
        $unwind: { path: '$paraclinical.invoice', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          _id: 1,
          code: 1,
          created_time: 1,
          confirm_time: 1,
          his_service_pack_code: 1,
          'user._id': 1,
          'user.username': 1,
          'user.first_name': 1,
          'user.last_name': 1,
          'user_confirm._id': "$user_confirm._id",
          'user_confirm.username': "$user_confirm.username",
          'profile': "$paraclinical.profile",
          'paraclinical.code': "$paraclinical.code",
          'paraclinical.paraclinical_status': "$paraclinical.paraclinical_status",
          'paraclinical.invoice_exam': "$paraclinical.invoice_exam",
          'paraclinical.invoice': "$paraclinical.invoice",
          'service': "$paraclinical.services",
          amount: {
            $cond: [
              "$paraclinical.invoice_exam.amount_total",
              "$paraclinical.invoice_exam.amount_total",
              "$paraclinical.invoice.totalCredit"
            ]
          }
        }
      },
      {
        $lookup: {
          from: 'profiles',
          localField: 'profile',
          foreignField: '_id',
          as: 'profile'
        }
      },
      {
        $unwind: { path: '$profile' }
      },
      {
        $unwind: { path: '$service' }
      },
      {
        $project: {
          _id: 1,
          'patient_code': '$profile.his_profile.patient_code',
          profile: 1,
          user: 1,
          'service.service_group_id': "$service.service_group_id",
          'service.normal_price': "$service.normal_price",
          'service.his_price': "$service.his_price",
          'service.code': "$service.code",
          'service.service_id': "$service.service_id",
          'service.vi_name': "$service.vi_name",
          'order_code': "$code",
          exam_code: "$his_service_pack_code",
          confirm_time: 1,
          user_confirm: 1,
          amount: 1,
        }
      },
      {
        $project: {
          _id: 0
        }
      }
    ];
  },
  GetSqlExaminationReport: (condition) => {
    return [
      {
        $match: condition
      },
      {
        $lookup: {
          from: 'paraclinical',
          localField: '_id',
          foreignField: 'order',
          as: 'paraclinical'
        }
      },
      {
        $match: {
          $or: [
            { 'paraclinical.paraclinical_status': 'registed' },
            { 'paraclinical.paraclinical_status': 'done' }
          ]
        }
      },
      // {
      //     $lookup: {
      //         from: 'profiles',
      //         localField: 'paraclinical.profile',
      //         foreignField: '_id',
      //         as: 'profile'
      //     }
      // },
      // {
      //     $unwind: { path: '$profile'}
      // },
      {
        $lookup: {
          from: 'invoices',
          localField: 'invoice',
          foreignField: '_id',
          as: 'inv_payment'
        }
      },
      {
        $unwind: { path: "$inv_payment", preserveNullAndEmptyArrays: true }
      },
      {
        $group: {
          _id: null,
          origin: {
            $sum: "$inv_payment.originCredit"
          },
          discount: {
            $sum: "$inv_payment.discountCredit"
          },
          total: {
            $sum: "$inv_payment.totalCredit"
          }
        }
      }
    ];
  },
  GetSqlExaminationReportRefund: (condition) => {
    return [
      {
        $match: condition
      },
      {
        $lookup: {
          from: 'paraclinical',
          localField: '_id',
          foreignField: 'order',
          as: 'paraclinical'
        }
      },
      {
        $match: {
          $or: [
            { 'paraclinical.paraclinical_status': 'registed' },
            { 'paraclinical.paraclinical_status': 'done' }
          ]
        }
      },
      {
        $lookup: {
          from: 'invoices',
          localField: 'invoice',
          foreignField: 'invoiceRefund',
          as: 'inv_refund'
        }
      },
      {
        $unwind: { path: "$inv_refund", preserveNullAndEmptyArrays: true }
      },
      {
        $group: {
          _id: null,
          refund: {
            $sum: "$inv_refund.totalCredit"
          }
        }
      }
    ];
  },
  GetSqlExaminationCountOrder: (condition) => {
    return [
      {
        $match: condition
      },
      {
        $lookup: {
          from: 'paraclinical',
          localField: '_id',
          foreignField: 'order',
          as: 'paraclinical'
        }
      },
      // {
      //   $unwind: { path: '$paraclinical', preserveNullAndEmptyArrays: true }
      // },
      {
        $match: {
          $or: [
            { 'paraclinical.paraclinical_status': 'registed' },
            { 'paraclinical.paraclinical_status': 'done' }
          ]
        }
      },
      // {
      //     $lookup: {
      //         from: 'profiles',
      //         localField: 'paraclinical.profile',
      //         foreignField: '_id',
      //         as: 'profile'
      //     }
      // },
      // {
      //     $unwind: { path: '$profile'}
      // },
      // {
      //     $unwind: { path: '$service'}
      // },
      {
        $group: {
          _id: null,
          count_order: {
            $sum: 1
          },
        }
      },
      // {
      //     $group:{
      //         _id: null,
      //         count_order: {$sum: 1},
      //         count_service:{$sum:'$count_service'}
      //     }
      // }
    ];
  },
  GetSqlExaminationCountService: (condition) => {
    return [
      {
        $match: condition
      },
      {
        $lookup: {
          from: 'paraclinical',
          localField: '_id',
          foreignField: 'order',
          as: 'paraclinical'
        }
      },
      {
        $unwind: { path: '$paraclinical', preserveNullAndEmptyArrays: true }
      },
      {
        $match: {
          $or: [
            { 'paraclinical.paraclinical_status': 'registed' },
            { 'paraclinical.paraclinical_status': 'done' }
          ]
        }
      },
      // {
      //     $lookup: {
      //         from: 'profiles',
      //         localField: 'paraclinical.profile',
      //         foreignField: '_id',
      //         as: 'profile'
      //     }
      // },
      // {
      //     $unwind: { path: '$profile'}
      // },
      {
        $unwind: { path: '$service' }
      },
      {
        $group: {
          _id: null,
          count_service: { $sum: 1 },
        }
      }
    ];
  },
  //Promotion
  GetSqlReportPromotonCountReport: (options) => {
    let match = matchQuery(options);

    match = Object.assign(match, { deleted: { $ne: 1 } });

    return match;
  },
  GetSqlReportPromotion: (options) => {
    let match = matchQuery(options);

    match = Object.assign(match, { status: 'paid', deleted: { $ne: null } });

    let aggregate = [{ $match: match }];

    return aggregate;
  },
  GetSqlReportPromotonList: (options) => {
    options = Helper.DefaultListOption(options);

    if (options.export) { options.showall = true; }

    let match = matchQuery(options);

    match = Object.assign(match, { deleted: { $ne: 1 } });

    let aggregateOpt = [{ $match: match }];

    // Default Lookup
    aggregateOpt = aggregateOpt.concat([
      { $lookup: { from: "users", localField: "creator", foreignField: "_id", as: "creator" } },
      { $unwind: { path: "$creator", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "promotion_new", localField: "promotion", foreignField: "_id", as: "promotion" } },
      { $unwind: { path: "$promotion", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "invoices", localField: "invoiceRefund", foreignField: "_id", as: "invoiceRefund" } },
      { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } }
    ])

    if (options.sort) { aggregateOpt.push(Helper.QueryAggregateTemplate("sort", options.sort)) };

    if (options.offset) { aggregateOpt.push(Helper.QueryAggregateTemplate("offset", options.offset)) };

    if (options.limit) { aggregateOpt.push(Helper.QueryAggregateTemplate("limit", options.limit)) };

    return aggregateOpt;
  },
  //COD
  GetSqlReportCod: (options) => {
    let match = matchQuery(options);

    match = Object.assign(match, { status: 'paid', deleted: { $ne: null } });

    let aggregate = [{ $match: match }];
    // aggregate.push(
    //   { $lookup: { from: "invoices", localField: "invoiceRefund", foreignField: "_id", as: "invoiceRefund" } },
    //   { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } }
    // )

    if (CONSTANT_HELPER.INVOICE_LIST_TYPE("COD_HIS_PAYMENT_LIST").indexOf(options.invoiceType) !== -1) {
      aggregate.push(
        { $lookup: { from: "invoices", localField: "_id", foreignField: "invoiceRefund", as: "invoiceRefund" } },
        { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: 0,
            listPayment: { $push: "$$ROOT" },
            listRefund: { $push: "$invoiceRefund" }
          }
        },
        {
          $project: {
            _id: 0,
            list: { $concatArrays: ["$listPayment", "$listRefund"] },
            count: {
              $size: "$listPayment"
            }
          }
        },

      )
    } else {
      aggregate.push(
        { $lookup: { from: "invoices", localField: "invoiceRefund", foreignField: "_id", as: "invoiceRefund" } },
        { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } }
      )
    }

    return aggregate;
  },
  GetSqlReportCodList: (options) => {
    let invoiceTypeQuery = Array.isArray(options.invoiceType) ? (options.invoiceType.length === 1 ? options.invoiceType[0] : "") : (options.invoiceType || "");
    let IsFilterInvType = CONSTANT_HELPER.INVOICE_LIST_TYPE("COD_HIS_PAYMENT_LIST").indexOf(invoiceTypeQuery) !== -1;
    options = Helper.DefaultListOption(options);

    if (options.export) {
      options.showall = true;
      options.invoiceType = Helper.convertUrlArray(options.invoiceType);
    }

    let match = matchQuery(options);

    match = Object.assign(match, { deleted: { $ne: 1 } });

    let aggregateOpt = [{ $match: match }];

    // Default Lookup
    aggregateOpt = aggregateOpt.concat([
      { $lookup: { from: "users", localField: "creator", foreignField: "_id", as: "creator" } },
      { $unwind: { path: "$creator", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "order", localField: "order", foreignField: "_id", as: "order" } },
      { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
    ])

    if (IsFilterInvType) {
      aggregateOpt.push(
        { $lookup: { from: "invoices", localField: "_id", foreignField: "invoiceRefund", as: "invoiceRefund" } },
        { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "users", localField: "invoiceRefund.creator", foreignField: "_id", as: "invoiceRefund.creator" } },
        { $unwind: { path: "$invoiceRefund.creator", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "users", localField: "invoiceRefund.user", foreignField: "_id", as: "invoiceRefund.user" } },
        { $unwind: { path: "$invoiceRefund.user", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "order", localField: "invoiceRefund.order", foreignField: "_id", as: "invoiceRefund.order" } },
        { $unwind: { path: "$invoiceRefund.order", preserveNullAndEmptyArrays: true } }
      )
    } else {
      aggregateOpt.push(
        { $lookup: { from: "invoices", localField: "invoiceRefund", foreignField: "_id", as: "invoiceRefund" } },
        { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } }
      )
    }

    if (options.sort) { aggregateOpt.push(Helper.QueryAggregateTemplate("sort", options.sort)) };

    if (options.offset) { aggregateOpt.push(Helper.QueryAggregateTemplate("offset", options.offset)) };

    if (options.limit) { aggregateOpt.push(Helper.QueryAggregateTemplate("limit", options.limit)) };

    return aggregateOpt;
  },
  //Accounting
  GetSqlReportAccountingList: (options) => {

    options = Helper.DefaultListOption(options);

    if (options.export) {
      options.showall = true;
      options.invoiceType = Helper.convertUrlArray(options.invoiceType);
    }

    let match = matchQuery(options);

    match = Object.assign(match, { deleted: { $ne: 1 } });

    let aggregateOpt = [{ $match: match }];

    // Default Lookup
    aggregateOpt = aggregateOpt.concat([
      { $lookup: { from: "invoices", localField: "invoices", foreignField: "_id", as: "invoices" } },
      { $lookup: { from: "users", localField: "confirm_user", foreignField: "_id", as: "confirm_user" } },
      { $unwind: { path: "$confirm_user", preserveNullAndEmptyArrays: true } }
    ])

    // if (options.inv_code) { aggregateOpt.push({ $match: { 'invoices._id' : options.inv_code } }) }

    if (options.sort) { aggregateOpt.push(Helper.QueryAggregateTemplate("sort", options.sort)) };

    if (options.offset) { aggregateOpt.push(Helper.QueryAggregateTemplate("offset", options.offset)) };

    if (options.limit) { aggregateOpt.push(Helper.QueryAggregateTemplate("limit", options.limit)) };

    return aggregateOpt;
  },
  GetSqlReportAccounting: (options) => {
    let match = matchQuery(options);

    match = Object.assign(match, { deleted: { $ne: 1 } });

    let aggregate = [{ $match: match }];

    aggregate.push(
      { $lookup: { from: "invoices", localField: "invoices", foreignField: "_id", as: "invoices" } },
      { $lookup: { from: "users", localField: "confirm_user", foreignField: "_id", as: "confirm_user" } },
      { $unwind: { path: "$confirm_user", preserveNullAndEmptyArrays: true } },
    )

    if (options.inv_code) { aggregate.push({ $match: { 'invoices._id': options.inv_code } }) }

    return aggregate;
  },
  GetSqlReportAccountingExcel: (options) => {
    let accoutings = Helper.convertUrlArray(options.accoutings);
    let accoutingsObjectId = [];

    accoutings.map(item => { accoutingsObjectId.push(mongoose.Types.ObjectId(item)); });

    let aggregate = [{ $match: { accounting: { $in: accoutingsObjectId } } }];

    aggregate.push(
      { $lookup: { from: "users", localField: "creator", foreignField: "_id", as: "creator" } },
      { $unwind: { path: "$creator", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "invoices", localField: "invoiceRefund", foreignField: "_id", as: "invoiceRefund" } },
      { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "order", localField: "order", foreignField: "_id", as: "order" } },
      { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
    )

    return aggregate;
  },
  //Presciption
  GetSqlReportPresciptionList: (options) => {

    options = Helper.DefaultListOption(options);

    if (options.export) {
      options.showall = true;
      options.invoiceType = Helper.convertUrlArray(options.invoiceType);
    }

    let match = matchQuery(options);

    match = Object.assign(match, { deleted: { $ne: 1 } });

    let aggregateOpt = [{ $match: match }];

    // Default Lookup
    aggregateOpt = aggregateOpt.concat([
      { $lookup: { from: "users", localField: "creator", foreignField: "_id", as: "creator" } },
      { $unwind: { path: "$creator", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "sale_prescriptions", localField: "sale_prescription", foreignField: "_id", as: "sale_prescription" } },
      { $unwind: { path: "$sale_prescription", preserveNullAndEmptyArrays: true } }
    ])

    let matchAfterLookup = { $match: { "sale_prescription.pres_status_new": { $ne: "cancel" } } };

    if (options.payment && options.payment !== 'all') { Object.assign(matchAfterLookup['$match'], { 'sale_prescription.paymentType': options.payment }) };

    if (options.presciption_code) { Object.assign(matchAfterLookup['$match'], { 'sale_prescription.code': options.presciption_code }) };

    if (options.pha_code) { Object.assign(matchAfterLookup['$match'], { 'sale_prescription.his_order_info.order_code': options.pha_code }) };

    aggregateOpt.push(matchAfterLookup);

    // if (Object.keys(matchAfterLookup.$match).length !== 0) {
    // }

    if (options.sort) { aggregateOpt.push(Helper.QueryAggregateTemplate("sort", options.sort)) };

    if (options.offset) { aggregateOpt.push(Helper.QueryAggregateTemplate("offset", options.offset)) };

    if (options.limit) { aggregateOpt.push(Helper.QueryAggregateTemplate("limit", options.limit)) };

    return aggregateOpt;
  },
  GetSqlReportPresciption: (options) => {
    let match = matchQuery(options);
    let matchAfterLookup = { $match: { "sale_prescription.pres_status_new": { $ne: "cancel" } } };

    match = Object.assign(match, { deleted: { $ne: 1 } });

    let aggregate = [{ $match: match }];

    aggregate.push(
      { $lookup: { from: "users", localField: "confirm_user", foreignField: "_id", as: "confirm_user" } },
      { $unwind: { path: "$confirm_user", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "sale_prescriptions", localField: "sale_prescription", foreignField: "_id", as: "sale_prescription" } },
      { $unwind: { path: "$sale_prescription", preserveNullAndEmptyArrays: true } },
    )

    if (options.presciption_code) { Object.assign(matchAfterLookup['$match'], { 'sale_prescription.code': options.presciption_code }) };

    if (options.pha_code) { Object.assign(matchAfterLookup['$match'], { 'sale_prescription.his_order_info.order_code': options.pha_code }) };

    if (options.inv_code) { Object.assign(matchAfterLookup['$match'], { 'invoiceRefunds.code': options.inv_code }) };

    //Push condition after lookup
    if (Object.keys(matchAfterLookup.$match).length !== 0) {
      aggregate.push(matchAfterLookup);
    }

    aggregate.push(
      { $addFields: { isInvoiceRefund: { "$ifNull": ["$invoiceRefund", false] }, } },
      { $project: { isInvoiceRefund: 1, totalCredit: 1 } },
      {
        $group: {
          _id: 0,
          totalInvoice: { $sum: 1 },
          totalPayment: { $sum: { $cond: [{ $eq: ['$isInvoiceRefund', false] }, '$totalCredit', 0] } },
          totalRefund: { $sum: { $cond: [{ $ne: ['$isInvoiceRefund', false] }, '$totalCredit', 0] } }
        }
      },
      {
        $project: {
          _id: 0,
          totalInvoice: 1,
          totalPayment: 1,
          totalRefund: 1,
          totalCreditActuallyCollected: { $subtract: ['$totalPayment', '$totalRefund'] }
        }
      }
    );

    return aggregate;
  },
  //Order
  GetSqlReportOrderStatus: (options) => {
    let match = matchQuery(options);

    match = Object.assign(match, { status: 'paid', deleted: { $ne: null } });

    let aggregate = [{ $match: match }];

    aggregate = aggregate.concat([
      { $lookup: { from: "invoices", localField: "invoiceRefund", foreignField: "_id", as: "invoiceRefund" } },
      { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } }
    ])

    //Sale Prescription
    aggregate.push({ $lookup: { from: "sale_prescriptions", localField: "sale_prescription", foreignField: "_id", as: "sale_prescriptions" } });
    if (options.sale_prescription_code) { aggregate.push({ $match: { 'sale_prescriptions.code': options.sale_prescription_code } }) }
    if (options.his_order_info) { aggregate.push({ $match: { 'sale_prescriptions.his_order_info.order_code': options.his_order_info } }) }
    aggregate.push({ $unwind: { path: "$sale_prescriptions", preserveNullAndEmptyArrays: true } })

    return aggregate;
  },
  //Accounting
  GetSqlReportOrderStatusCountReport: (options) => {
    let match = matchQuery(options);

    match = Object.assign(match, { deleted: { $ne: 1 } });

    let aggregateOpt = [{ $match: match }];

    //Sale Prescription
    aggregateOpt.push({ $lookup: { from: "sale_prescriptions", localField: "sale_prescription", foreignField: "_id", as: "sale_prescriptions" } });
    if (options.sale_prescription_code) { aggregateOpt.push({ $match: { 'sale_prescriptions.code': options.sale_prescription_code } }) }
    if (options.his_order_info) { aggregateOpt.push({ $match: { 'sale_prescriptions.his_order_info.order_code': options.his_order_info } }) }
    aggregateOpt.push({ $unwind: { path: "$sale_prescriptions", preserveNullAndEmptyArrays: true } })

    aggregateOpt.push({ $count: "count" });

    return aggregateOpt;
  },
  GetSqlReportOrderStatusList: (options) => {

    options = Helper.DefaultListOption(options);

    if (options.export) {
      options.showall = true;
      options.invoiceType = Helper.convertUrlArray(options.invoiceType);
    }

    let match = matchQuery(options);

    match = Object.assign(match, { deleted: { $ne: 1 } });

    let aggregateOpt = [{ $match: match }];
    // Default Lookup
    aggregateOpt = aggregateOpt.concat([
      { $lookup: { from: "users", localField: "creator", foreignField: "_id", as: "creator" } },
      { $unwind: { path: "$creator", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "invoices", localField: "invoiceRefund", foreignField: "_id", as: "invoiceRefund" } },
      { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "order", localField: "order", foreignField: "_id", as: "order" } },
      { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
      // { $lookup: { from: "sale_prescriptions", localField: "sale_prescription", foreignField: "_id", as: "sale_prescriptions" } },
      // { $unwind: { path: "$sale_prescriptions", preserveNullAndEmptyArrays: true} }
    ])
    //Sale Prescription
    aggregateOpt.push({ $lookup: { from: "sale_prescriptions", localField: "sale_prescription", foreignField: "_id", as: "sale_prescriptions" } });

    if (options.sale_prescription_code) { aggregateOpt.push({ $match: { 'sale_prescriptions.code': options.sale_prescription_code } }) }

    if (options.his_order_info) { aggregateOpt.push({ $match: { 'sale_prescriptions.his_order_info.order_code': options.his_order_info } }) }

    aggregateOpt.push({ $unwind: { path: "$sale_prescriptions", preserveNullAndEmptyArrays: true } })


    if (options.sort) { aggregateOpt.push(Helper.QueryAggregateTemplate("sort", options.sort)) };

    if (options.offset) { aggregateOpt.push(Helper.QueryAggregateTemplate("offset", options.offset)) };

    if (options.limit) { aggregateOpt.push(Helper.QueryAggregateTemplate("limit", options.limit)) };

    return aggregateOpt;
  },
  /* ---------------------------------- URBox --------------------------------- */
  GetSqlReportUrboxCountReport: (options) => {
    let match = matchQuery(options);

    match = Object.assign(match, { delete: { $ne: 1 }, urBoxVoucher: { $ne: null } });

    let aggregateOpt = [{ $match: match }];

    //Sale Prescription
    aggregateOpt.push(
      { "$unwind": { "path": "$voucher", "preserveNullAndEmptyArrays": true } },
      { "$lookup": { "from": "voucher_types", "localField": "urBoxVoucher.voucherTypeId", "foreignField": "_id", "as": "voucheTypes" } },
    );

    if (options.voucherType) { aggregateOpt.push({ $match: { 'voucheTypes._id': mongoose.Types.ObjectId(options.voucherType) } }) }

    aggregateOpt.push({
      $group: {
        _id: 0,
        total_voucher: { $sum: 1 },
        total_money: { $sum: '$urBoxVoucher.cart.money_total' },
        total_rewards: { $sum: '$urBoxVoucher.rewards' }
      }
    });

    return aggregateOpt;
  },
  GetSqlReportUrboxList: (options) => {

    options = Helper.DefaultListOption(options);

    if (options.export) {
      options.showall = true;
      // options.invoiceType = Helper.convertUrlArray(options.invoiceType);
    }

    let match = matchQuery(options);

    match = Object.assign(match, { delete: false, urBoxVoucher: { $ne: null } });

    let aggregateOpt = [{ $match: match }];

    // Default Lookup
    aggregateOpt = aggregateOpt.concat([
      { "$lookup": { "from": "users", "localField": "buyer", "foreignField": "_id", "as": "buyer" } },
      { "$unwind": { "path": "$buyer", "preserveNullAndEmptyArrays": true } },
      { "$lookup": { "from": "voucher", "localField": "voucher", "foreignField": "_id", "as": "voucher" } },
      { "$unwind": { "path": "$voucher", "preserveNullAndEmptyArrays": true } },
      { "$lookup": { "from": "voucher_types", "localField": "urBoxVoucher.voucherTypeId", "foreignField": "_id", "as": "voucheTypes" } },
      { "$unwind": { "path": "$voucheTypes", "preserveNullAndEmptyArrays": true } },
    ])

    if (options.voucherType) { aggregateOpt.push({ $match: { 'voucheTypes._id': mongoose.Types.ObjectId(options.voucherType) } }) }

    if (options.sort) { aggregateOpt.push(Helper.QueryAggregateTemplate("sort", options.sort)) };

    if (options.offset) { aggregateOpt.push(Helper.QueryAggregateTemplate("offset", options.offset)) };

    if (options.limit) { aggregateOpt.push(Helper.QueryAggregateTemplate("limit", options.limit)) };

    return aggregateOpt;
  },
  /* --------------------------- Schedule Appointment -------------------------- */
  GetSqlReportScheduleAppointmentCount: (options) => {

    let match = matchQuery(options);

    let listInvoiceTypes = [];
    if (options.schedule_appointment_type === 'refund') {
      listInvoiceTypes = ["refund_schedule_appointment"];
    } else {
      listInvoiceTypes = ["schedule_appointment"];
    }

    let aggregateOpt = [{ $match: match }];

    match = Object.assign(match, { invoiceType: { $in: listInvoiceTypes }, status: "paid" });

    aggregateOpt.push(
      { $lookup: { from: "schedule_appointments", localField: "schedule_appointment_id", foreignField: "_id", as: "schedule_appointment_id" } },
      { $unwind: { path: "$schedule_appointment_id", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "invoice_items", localField: "_id", foreignField: "invoice", as: "item" } },
      { $unwind: { path: "$item", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "invoices", localField: "_id", foreignField: "invoiceRefund", as: "invoiceRefund" } },
      { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } }
    );

    let matchScheduleAppointment = { "schedule_appointment_id.status": { "$in": ["registed", "done", "refund", "expire"] } };
    // let matchScheduleAppointment = { };
    if (options.patient_code_schedule_appointment) {
      matchScheduleAppointment["schedule_appointment_id.patient_code"] = options.patient_code_schedule_appointment;
    }

    if (options.schedule_appointment_source) {
      matchScheduleAppointment["schedule_appointment_id.source"] = options.schedule_appointment_source;
    }

    if (matchScheduleAppointment) { aggregateOpt.push({ $match: matchScheduleAppointment }) }

    /* ---------------------------------- GROUP --------------------------------- */
    let group = {
      _id: 0,
      total: { $sum: 1 },
      total_amount: { $sum: '$originCredit' },
      total_discount: { $sum: '$discountCredit' },
      total_payment: { $sum: '$totalCredit' },
      total_refund: { $sum: { $cond: [{ $eq: ["$invoiceRefund.status", "paid"] }, '$invoiceRefund.totalCredit', 0] } },
      total_exam_price: { $sum: '$item.amount_origin' }
    }

    aggregateOpt.push({ $group: group });

    return aggregateOpt;
  },
  GetSqlReportScheduleAppointmentList: (options) => {
    options = Helper.DefaultListOption(options);
    // options.sort = { created_time: 1 };
    delete options.sort;
    let listInvoiceTypes = [];
    if (options.export) {
      options.showall = true;
      // options.invoiceType = Helper.convertUrlArray(options.invoiceType);
    }

    let match = matchQuery(options);

    if (!options.code) {
      if (options.schedule_appointment_type === 'refund') {
        listInvoiceTypes = ["refund_schedule_appointment"];
      } else {
        listInvoiceTypes = ["schedule_appointment"];
      }
    }

    if (listInvoiceTypes.length) {
      match = Object.assign(match, { invoiceType: { $in: listInvoiceTypes }, status: "paid" });
    }

    let aggregateOpt = [{ $match: match }];

    // Default Lookup
    aggregateOpt = aggregateOpt.concat([
      { $lookup: { from: "schedule_appointments", localField: "schedule_appointment_id", foreignField: "_id", as: "schedule_appointment_id" } },
      { $unwind: { path: "$schedule_appointment_id", preserveNullAndEmptyArrays: true } },
    ])

    let matchScheduleAppointment = { "schedule_appointment_id.status": { "$in": ["registed", "done", "refund", "expire"] } };
    // let matchScheduleAppointment = {  };
    if (options.patient_code_schedule_appointment) {
      matchScheduleAppointment["schedule_appointment_id.patient_code"] = options.patient_code_schedule_appointment;
    }

    if (options.schedule_appointment_source) {
      matchScheduleAppointment["schedule_appointment_id.source"] = options.schedule_appointment_source;
    }

    if (matchScheduleAppointment) { aggregateOpt.push({ $match: matchScheduleAppointment }) }

    aggregateOpt.push(
      { $lookup: { from: "users", localField: "creator", foreignField: "_id", as: "creator" } },
      { $unwind: { path: "$creator", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "invoice_items", localField: "_id", foreignField: "invoice", as: "item" } },
      { $unwind: { path: "$item", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "invoices", localField: "_id", foreignField: "invoiceRefund", as: "invoiceRefund" } },
      { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'profiles', localField: 'schedule_appointment_id.profile', foreignField: '_id', as: 'profile' } },
      { $unwind: { path: '$profile', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'exam_area', localField: 'schedule_appointment_id.exam_area', foreignField: '_id', as: 'exam_area' } },
      { $unwind: { path: '$exam_area', preserveNullAndEmptyArrays: true } },

      { $lookup: { from: "users", localField: "invoiceRefund.creator", foreignField: "_id", as: "invoiceRefund.creator" } },
      { $unwind: { path: "$invoiceRefund.creator", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "invoiceRefund.user", foreignField: "_id", as: "invoiceRefund.user" } },
      { $unwind: { path: "$invoiceRefund.user", preserveNullAndEmptyArrays: true } }
    )

    if (options.sort) { aggregateOpt.push(Helper.QueryAggregateTemplate("sort", options.sort)) };

    if (options.offset) { aggregateOpt.push(Helper.QueryAggregateTemplate("offset", options.offset)) };

    if (options.limit) { aggregateOpt.push(Helper.QueryAggregateTemplate("limit", options.limit)) };

    if (options.export) {
      aggregateOpt.push(
        {
          $addFields: {
            appoint_date_timezone: { $add: ["$schedule_appointment_id.appoint_date", 7 * 60 * 60000] },
            created_time_timezone: { $add: ["$created_time", 7 * 60 * 60000] },
            schedule_appointment_created_time_timezone: { $add: ["$schedule_appointment_id.created_time", 7 * 60 * 60000] },
            "created_time_timezone_invoice_refund": { "$add": ["$created_time", 25200000] },
          }
        },
        {
          $project: {
            "_id": 0,
            "code": 1,
            "invoiceType": 1,
            /* --------------------------------- INVOICE -------------------------------- */
            "originCredit": "$originCredit",
            'discountCredit': '$discountCredit',
            'totalCredit': '$totalCredit',
            'exam_price': '$item.amount_origin',
            /* --------------------------------- USER -------------------------------- */
            'cus_username': '$user.username',
            'cus_name': { $concat: ['$user.last_name', ' ', '$user.first_name'] },
            /* --------------------------------- PROFILE -------------------------------- */
            'cus_sex': { $cond: [{ $eq: ["$profile.sex", "male"] }, "Nam", "Nữ"] },
            "sex": { $cond: [{ $eq: ["$profile.sex", "male"] }, "Nam", "Nữ"] },
            /* --------------------------------- CREATOR -------------------------------- */
            "user_name": "$creator.username",
            // 'creator_sex': { $cond: [{ $eq: ["$creator.sex", "male"] }, "Nam", "Nữ"] },
            /* --------------------------------- TIME -------------------------------- */
            'created_time': { $dateToString: { format: "%d/%m/%Y", date: '$created_time_timezone' } },
            'appoint_date': { $dateToString: { format: "%d/%m/%Y %H:%M", date: '$appoint_date_timezone' } },
            'exam_date': { $dateToString: { format: "%d/%m/%Y %H:%M", date: '$schedule_appointment_created_time_timezone' } },
            /* --------------------------------- schedule_appointment_id -------------------------------- */
            "appoint_code": '$schedule_appointment_id.code',
            "appoint_source": '$schedule_appointment_id.source',
            "patient_code": '$schedule_appointment_id.patient_code',
            'source': '$schedule_appointment_id.source',
            /* --------------------------------- INVOICE REFUND -------------------------------- */
            'refund_code': { $cond: [{ $ne: ['$invoiceRefund', null] }, '$invoiceRefund.code', ''] },
            'refund': '$invoiceRefund.totalCredit',
            'invoiceRefund.invoiceType': '$invoiceRefund.invoiceType',
            'invoiceRefund.code': '$invoiceRefund.code',
            'invoiceRefund.originCredit': '$invoiceRefund.originCredit',
            'invoiceRefund.totalCredit': '$invoiceRefund.totalCredit',
            'invoiceRefund.exam_price': '$invoiceRefund.item.amount_origin',
            'invoiceRefund.cus_username': '$invoiceRefund.user.username',
            'invoiceRefund.cus_name': { $concat: ['$invoiceRefund.user.last_name', ' ', '$user.first_name'] },
            'invoiceRefund.cus_sex': { $cond: [{ $eq: ["$invoiceRefund.user.sex", 1] }, "Nam", "Nữ"] },
            'invoiceRefund.created_time': { $dateToString: { format: "%d/%m/%Y", date: '$created_time_timezone_invoice_refund' } },
            'invoiceRefund.appoint_date': { $dateToString: { format: "%d/%m/%Y %H:%M", date: '$appoint_date_timezone' } },
            'invoiceRefund.exam_date': { $dateToString: { format: "%d/%m/%Y %H:%M", date: '$schedule_appointment_created_time_timezone' } },
            /* --------------------------------- EXAM AREA -------------------------------- */
            'exam_area': '$exam_area.name',
            'his_service_code': { $let: { vars: { exam_areas: { "$arrayElemAt": [{ $objectToArray: "$exam_area" }, 10] }, }, in: "$$exam_areas.v" } }
          }
        }
      )
    }

    return aggregateOpt;
  },
  /* --------------------------- Chat -------------------------- */
  GetSqlReportChatList: (options) => {
    options = Helper.DefaultListOption(options);

    if (options.export) { options.showall = true; }

    let match = matchQuery(options);

    let aggregateOpt = [{ $match: match }];

    // Default Lookup

    aggregateOpt.push(
      { $lookup: { from: 'users', localField: 'to', foreignField: '_id', as: 'to_test' } },
      { $unwind: { path: '$to_test' } },
      { $match: { 'to_test.type': 2 } },
      { $lookup: { from: 'invoices', localField: '_id', foreignField: 'chat', as: 'invoices' } },
      { $unwind: { path: "$invoices" } },
      { $match: { 'invoices.status': 'paid' } },
      {
        $group: {
          _id: "$_id",
          "from": { $last: "$from" },
          "to": { $last: "$to" },
          "created_time": { $last: "$created_time" },
          "payment": { $sum: { $cond: [{ $eq: ["$invoices.cashType", "out"] }, "$invoices.totalCredit", 0] } },
          "promotion": { $sum: { $cond: [{ $eq: ["$invoices.cashType", "out"] }, "$invoices.discountCredit", 0] } },
          "doctor_recieve": { $sum: { $cond: [{ $eq: ["$invoices.cashType", "in"] }, "$invoices.totalCredit", 0] } }
        }
      },
      { $lookup: { from: 'users', localField: 'from', foreignField: '_id', as: 'from' } },
      { $unwind: { path: '$from' } },
      { $lookup: { from: 'users', localField: 'to', foreignField: '_id', as: 'to' } },
      { $unwind: { path: '$to' } },
      {
        $project: {
          _id: 0,
          "patient_username": "$from.username",
          "patient_name": { $concat: ["$from.last_name", ' ', "$from.first_name"] },
          "patient_sex": { $cond: [{ $eq: ["$from.sex", 1] }, "Nam", "Nữ"] },
          "doctor_username": "$to.username",
          "doctor_name": { $concat: ["$to.last_name", ' ', "$to.first_name"] },
          "doctor_sex": { $cond: [{ $eq: ["$to.sex", 1] }, "Nam", "Nữ"] },
          "created_time": { $add: ["$created_time", 7 * 60 * 60000] },
          "payment": 1,
          "promotion": 1,
          "doctor_recieve": 1,
          "cash_in": { $subtract: ["$payment", { $add: ["$promotion", "$doctor_recieve"] }] },
        }
      },
      {
        $project: {
          _id: 0,
          "patient_username": 1,
          "patient_name": 1,
          "patient_sex": 1,
          "doctor_username": 1,
          "doctor_name": 1,
          "doctor_sex": 1,
          "payment": 1,
          "promotion": 1,
          "doctor_recieve": 1,
          "cash_in": { $subtract: ["$payment", { $add: ["$promotion", "$doctor_recieve"] }] },
          "created_time": { $dateToString: { format: "%m/%d/%Y", date: "$created_time" } },
        }
      }
    )

    return aggregateOpt;
  },
  GetSqlReportCallList: (options) => {
    options = Helper.DefaultListOption(options);

    if (options.export) { options.showall = true; }

    let match = matchQuery(options);

    let aggregateOpt = [{ $match: match }];

    // Default Lookup
    aggregateOpt.push(
      { $lookup: { from: 'users', localField: 'to', foreignField: '_id', as: 'to_test' } },
      { $unwind: { path: '$to_test' } },
      { $match: { 'to_test.type': 2 } },
      { $lookup: { from: 'invoices', localField: '_id', foreignField: 'callHistory', as: 'invoices' } },
      { $unwind: { path: "$invoices" } },
      { $match: { 'invoices.status': 'paid' } },
      {
        $group: {
          _id: "$_id",
          "from": { $last: "$from" },
          "to": { $last: "$to" },
          "created_time": { $last: "$created_time" },
          "duration": { $last: { $convert: { input: "$duration", to: "string" } } },
          "payment": { $sum: { $cond: [{ $eq: ["$invoices.cashType", "out"] }, "$invoices.totalCredit", 0] } },
          "promotion": { $sum: { $cond: [{ $eq: ["$invoices.cashType", "out"] }, "$invoices.discountCredit", 0] } },
          "doctor_recieve": { $sum: { $cond: [{ $eq: ["$invoices.cashType", "in"] }, "$invoices.totalCredit", 0] } }
        }
      },
      { $lookup: { from: 'users', localField: 'from', foreignField: '_id', as: 'from' } },
      { $unwind: { path: '$from' } },
      { $lookup: { from: 'users', localField: 'to', foreignField: '_id', as: 'to' } },
      { $unwind: { path: '$to' } },
      {
        $project: {
          _id: 0,
          "patient_username": "$from.username",
          "patient_name": { $concat: ["$from.last_name", ' ', "$from.first_name"] },
          "duration": 1,
          "patient_sex": { $cond: [{ $eq: ["$from.sex", 1] }, "Nam", "Nữ"] },
          "doctor_username": "$to.username",
          "doctor_name": { $concat: ["$to.last_name", ' ', "$to.first_name"] },
          "doctor_sex": { $cond: [{ $eq: ["$to.sex", 1] }, "Nam", "Nữ"] },
          "created_time": { $add: ["$created_time", 7 * 60 * 60000] },
          "payment": 1,
          "promotion": 1,
          "doctor_recieve": 1,
          "cash_basis": { $subtract: ["$payment", { $add: ["$promotion", "$doctor_recieve"] }] },
        }
      },
      {
        $project: {
          _id: 0,
          "patient_username": 1,
          "patient_name": 1,
          "patient_sex": 1,
          "doctor_username": 1,
          "doctor_name": 1,
          "doctor_sex": 1,
          "payment": 1,
          "promotion": 1,
          "doctor_recieve": 1,
          "cash_basis": { $subtract: ["$payment", { $add: ["$promotion", "$doctor_recieve"] }] },
          "created_time": { $dateToString: { format: "%m/%d/%Y", date: "$created_time" } },
          "duration": 1,
        }
      }
    )

    return aggregateOpt;
  },

  GetSqlReportInvoiceAllCount: (options) => {
    options = Helper.DefaultListOption(options);

    if (options.export) { options.showall = true; }

    let match = matchQuery(options);
    let defaultCondition = { status: "paid" };
    let conditionQuery = { ...match, ...defaultCondition };

    let aggregateOpt = [{ $match: conditionQuery }];

    // Default Lookup
    aggregateOpt.push(
      { $lookup: { from: "order", localField: "order", foreignField: "_id", as: "order" } },
      { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "health_service", localField: "order.service", foreignField: "_id", as: "service" } },
      { $unwind: { path: "$service", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      { $unwind: { path: "$service.services", preserveNullAndEmptyArrays: true } },
      {
        $count: "total"
      }
    )

    return aggregateOpt;
  },

  GetSqlReportInvoiceALl: (options, offset, limit) => {
    options = Helper.DefaultListOption(options);

    if (options.export) { options.showall = true; }

    let match = matchQuery(options);
    let defaultCondition = { status: "paid" };
    let conditionQuery = { ...match, ...defaultCondition };

    let aggregateOpt = [{ $match: conditionQuery }];

    // Default Lookup
    aggregateOpt.push(
      { $lookup: { from: "order", localField: "order", foreignField: "_id", as: "order" } },
      { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "health_service", localField: "order.service", foreignField: "_id", as: "service" } },
      { $unwind: { path: "$service", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      { $unwind: { path: "$service.services", preserveNullAndEmptyArrays: true } },
      { $skip: offset },
      { $limit: limit },
      {
        $project: {
          _id: 0,
          "TransactionID": "$_id",
          "CreatedDate": { $dateToString: { format: "%d/%m/%Y", date: { $add: ["$created_time", 7 * 60 * 60000] } } },
          "Code": "$code",
          "Service ID": { $ifNull: ["$service._id", ""] },
          "Service Name": { $ifNull: ["$service.title", ""] },
          "Type 2": {
            $cond: [
              { $eq: ["$invoiceType", "service"] },
              {
                $switch: {
                  branches: [
                    { case: { $eq: ['normal', '$order.categoryType'] }, then: 'Dịch vụ bình thường' },
                    { case: { $eq: ['examination', '$order.categoryType'] }, then: 'Gói khám' },
                    { case: { $eq: ['take_blood', '$order.categoryType'] }, then: 'Lấy máu' },
                    { case: { $eq: ['out_hospital', '$order.categoryType'] }, then: 'Ngoại viện' },
                    { case: { $eq: ['request_paraclinical', '$order.categoryType'] }, then: 'Cận lâm sàng' },
                    { case: { $eq: ['prescription', '$order.categoryType'] }, then: 'Bán thuốc qua toa' },
                  ],
                  default: ''
                }
              },
              {
                $switch: {
                  branches: [
                    { case: { $eq: ['prescription', '$invoiceType'] }, then: 'Toa thuốc' },
                    { case: { $eq: ['paraclinical', '$invoiceType'] }, then: 'Cận lâm sàn' },
                    { case: { $eq: ['service', '$invoiceType'] }, then: 'Dịch vụ' },
                    { case: { $eq: ['appointment', '$invoiceType'] }, then: 'Lịch khám' },
                    { case: { $eq: ['chat', '$invoiceType'] }, then: 'Chat' },
                    { case: { $eq: ['call_his', '$invoiceType'] }, then: 'Gọi thoại' },
                    { case: { $eq: ['top-up', '$invoiceType'] }, then: 'Top up' },
                    { case: { $eq: ['one_pay', '$invoiceType'] }, then: 'Nạp thẻ cào' },
                    { case: { $eq: ['napas', '$invoiceType'] }, then: 'Nạp thẻ ATM/Visa' },
                    { case: { $eq: ['oh_card', '$invoiceType'] }, then: 'Nạp OH Card' },
                    { case: { $eq: ['epay_bank', '$invoiceType'] }, then: 'Nạp thẻ Epay' },
                    { case: { $eq: ['nganluong', '$invoiceType'] }, then: 'Nạp thẻ bằng tài khoản Ngân lượng' },
                    { case: { $eq: ['oh_foundation', '$invoiceType'] }, then: 'Nạp thẻ DR.OH' },
                    { case: { $eq: ['schedule_appointment', '$invoiceType'] }, then: 'đặt lịch khám bệnh viện' },
                    { case: { $eq: ['refund_schedule_appointment', '$invoiceType'] }, then: 'Hoàn tiền đặt lịch khám bệnh viện' },
                    { case: { $eq: ['refund_prescription', '$invoiceType'] }, then: 'Hoàn tiền toa thuốc' },
                    { case: { $eq: ['refund_paraclinical', '$invoiceType'] }, then: 'Hoàn tiền cận lâm sàn' },
                    { case: { $eq: ['refund_service', '$invoiceType'] }, then: 'Hoàn tiền dịch vụ' },
                    { case: { $eq: ['refund_appointment', '$invoiceType'] }, then: 'Hoàn tiền lich khám' },
                    { case: { $eq: ['refund_other', '$invoiceType'] }, then: 'Hoàn tiền khác' },
                    { case: { $eq: ['lixi', '$invoiceType'] }, then: 'Lì xì' },
                    { case: { $eq: ['debit', '$invoiceType'] }, then: 'Trừ tiền' },
                    { case: { $eq: ['promotion', '$invoiceType'] }, then: 'Khuyến mãi' },
                    { case: { $eq: ['his_thuho_ngoaitru', '$invoiceType'] }, then: 'Thu hộ ngoại trú' },
                    { case: { $eq: ['his_tamung_noitru', '$invoiceType'] }, then: 'Tạm ứng nội trú' },
                    { case: { $eq: ['refund_from_his', '$invoiceType'] }, then: 'Hoàn tiền từ his' },
                    { case: { $eq: ['onepay_atm', '$invoiceType'] }, then: 'Onepay Atm' },
                    { case: { $eq: ['onepay_visa', '$invoiceType'] }, then: 'Onepay Visa' },
                    { case: { $eq: ['his_thuho_toathuoc', '$invoiceType'] }, then: 'Thu hộ toa thuốc' },
                    { case: { $eq: ['refund_his_thuho_toathuoc', '$invoiceType'] }, then: 'Hoàn tiền thu hộ toa thuốc' },
                    { case: { $eq: ['refund_his_tamung_noitru', '$invoiceType'] }, then: 'Hoàn tiền tạm ứng nội trú' },
                    { case: { $eq: ['refund_his_thuho_ngoaitru', '$invoiceType'] }, then: 'Hoàn tiền tạm ứng ngsoại trú' }
                  ],
                  default: ''
                }
              }
            ]

          },
          "Tên bệnh viện": {
            $switch: {
              branches: [
                { case: { $eq: ['hong_duc', '$order.source'] }, then: 'Hồng Đức' },
                { case: { $eq: ['ung_buou', '$order.source'] }, then: 'Ung Bướu' },
                { case: { $eq: ['drkhoa', '$order.source'] }, then: 'Dr Khoa' },
              ],
              default: ''
            }
          },
          "GMV": "$totalCredit",
          "Item ID": {
            $cond: [
              { $ne: [{ $ifNull: ["$service.services", "Invalid Value"] }, "Invalid Value"] },
              "$service.services.service_id",
              ""
            ]
          },
          "Item Code": {
            $cond: [
              { $ne: [{ $ifNull: ["$service.services", "Invalid Value"] }, "Invalid Value"] },
              "$service.services.code",
              ""
            ]
          },
          "Item name": {
            $cond: [
              { $ne: [{ $ifNull: ["$service.services", "Invalid Value"] }, "Invalid Value"] },
              "$service.services.vi_name",
              ""
            ]
          },
          "User ID": "$user._id",
          "Username": "$user.username",
          "COGS": "0"
        }
      }
    )

    return aggregateOpt;
  },

  GetSqlExportUser: (options) => {
    options = Helper.DefaultListOption(options);

    if (options.export) { options.showall = true; }

    let match = matchQuery(options);

    let aggregateOpt = [{ $match: match }];

    // Default Lookup
    aggregateOpt.push(
      {
        $project: {
          _id: 0,
          'User ID': "$_id",
          'Username': "$username",
          'Name': { $concat: ["$last_name", " ", "$first_name"] },
          'Gender': {
            $cond: [
              { $eq: [{ $ifNull: ["$sex", "Emty"] }, "Emty"] },
              "Không xác định",
              { $cond: [{ $eq: ["$sex", 1] }, "Nam", "Nữ"] }
            ]
          },
          'Age': {
            $cond: [
              {
                $eq: [
                  { $ifNull: ["$birthday", "Emty"] }, "Emty"]
              },
              "",
              { $subtract: [{ $year: new Date() }, { $year: "$birthday" }] },
            ]
          },
          'Email': "$email",
          'Device Id': "$device_id",
          'RegisteredDate': { $dateToString: { format: "%d/%m/%Y", date: { $add: ["$created_time", 7 * 60 * 60000] } } },
        }
      }
    )

    return aggregateOpt;
  },
  /* ---------------------------------- URBox --------------------------------- */
  //Refund
  RefundCheckList: async (list) => {
    let listIdsInv = [];
    list.forEach(item => {
      if (item.invoice && item.invoice._id)
        listIdsInv.push(item.invoice._id)
    })

    let invRefund = await InvoiceModel.Model.find({ invoiceRefund: { $in: listIdsInv } });

    if (list && list.length > 0) {
      list = JSON.parse(JSON.stringify(list));
    }

    list.forEach(item => {
      let refund = invRefund.filter(i => (i.invoiceRefund && i.invoiceRefund.toString() == item.invoice._id.toString()));

      item.invoice.refund_code = []
      item.invoice.refund_amount = 0
      if (refund.length > 0) {
        refund.forEach(j => {
          item.invoice.refund_code.push(j.code)
          item.invoice.refund_amount += j.totalCredit;
        })
      }
    })

    list.forEach(item => {
      item.invoice.cash_basic = item.invoice.totalCredit - item.invoice.refund_amount;
    });

    return list;
  },
  //Recharge
  GetSqlReportRecharge: (options) => {
    options = Helper.DefaultListOption(options);

    let match = matchQuery(options);

    match = Object.assign(match, { status: 'paid', deleted: { $ne: null } });

    console.log('match GetReportRecharge  ==', JSON.stringify(match));
    let aggregate = [
      { $match: match },
      {
        $group: {
          _id: null, napas: { $sum: { $cond: [{ $eq: ["$invoiceType", "napas"] }, "$totalCredit", 0] } },
          one_pay: { $sum: { $cond: [{ $eq: ["$invoiceType", "one_pay"] }, "$totalCredit", 0] } },
          top_up: { $sum: { $cond: [{ $eq: ["$invoiceType", "top-up"] }, "$totalCredit", 0] } },
          oh_card: { $sum: { $cond: [{ $eq: ["$invoiceType", "oh_card"] }, "$totalCredit", 0] } },
          epay_bank: { $sum: { $cond: [{ $eq: ["$invoiceType", "epay_bank"] }, "$totalCredit", 0] } },
          nganluong: { $sum: { $cond: [{ $eq: ["$invoiceType", "nganluong"] }, "$totalCredit", 0] } }
        }
      }
    ]
    return aggregate;
  },
  /* ----------------------------------- OTP ---------------------------------- */
  GetSqlReportOtpListExport: (options) => {

    options = Helper.DefaultListOption(options);

    if (options.export) {
      options.showall = true;
    }

    let match = matchQuery(options);

    let aggregateOpt = [{ $match: match }];

    if (options.sort) { aggregateOpt.push(Helper.QueryAggregateTemplate("sort", options.sort)) };

    if (options.offset) { aggregateOpt.push(Helper.QueryAggregateTemplate("offset", options.offset)) };

    if (options.limit) { aggregateOpt.push(Helper.QueryAggregateTemplate("limit", options.limit)) };

    return aggregateOpt;
  },
  GetSqlReportOtpList: (options) => {

    options = Helper.DefaultListOption(options);

    if (options.export) { options.showall = true; }

    let match = matchQuery(options);

    let aggregateOpt = [{ $match: match }];

    aggregateOpt.push(
      {
        $group: {
          _id: 0,
          provider: { $last: "$provider" },
          create: { $sum: { $cond: [{ $eq: ["$status", "create"] }, 1, 0] } },
          sent: { $sum: { $cond: [{ $eq: ["$status", "sent"] }, 1, 0] } },
          fail: { $sum: { $cond: [{ $eq: ["$status", "fail"] }, 1, 0] } }
        }
      }
    )

    return aggregateOpt;
  },
  GetSqlReportOtp: (options) => {
    let match = matchQuery(options);

    match = Object.assign(match, { status: 'paid' });

    let aggregate = [{ $match: match }];

    aggregate.push(
      { $lookup: { from: "invoices", localField: "invoiceRefund", foreignField: "_id", as: "invoiceRefund" } },
      { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } }
    )

    return aggregate;
  },
  /* ---------------------------------- URBox --------------------------------- */
  GetQueryUserAccountBalance: (options) => {
    let aggregate = [];
    let listQuery = [
      {
        $project: {
          _id: 1,
          username: 1,
          last_name: 1,
          first_name: 1,
          code: 1,
          created_time: 1,
          sex: 1,
          email: 1,
          birthday: 1,
          "account.balance": 1,
          "invoices.totalCredit": 1
        }
      }
    ]

    options = Helper.DefaultListOption(options);

    if (options.export) { options.showall = true; }

    let match = matchQuery(options);

    match = Object.assign(match);

    if (match && Object.keys(match).length > 0) {
      aggregate.push({ $match: match });
    }

    aggregate.push(
      { $lookup: { from: "accounts", localField: "_id", foreignField: "user", as: "account" } },
      { $unwind: { path: "$account", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "invoices", localField: "_id", foreignField: "user", as: "invoices" } }
    )

    if (options.limit) { listQuery.push({ $skip: options.offset }, { $limit: options.limit }, { $sort: options.sort }) }

    if (options.page == 1 && !options.export) {
      aggregate.push({
        $facet: {
          list: listQuery,
          report: [
            {
              $group: {
                _id: 0,
                total_doctor: { $sum: { $cond: [{ $eq: ["$type", 2] }, 1, 0] } },
                total_customer: { $sum: { $cond: [{ $eq: ["$type", 3] }, 1, 0] } },
                total_staff: { $sum: { $cond: [{ $eq: ["$type", 4] }, 1, 0] } },
                total_balance: {
                  $sum: {
                    $ifNull: [
                      { $cond: [{ $in: [{ $type: "$account.balance" }, ["double", "long", "int"]] }, { $convert: { input: "$account.balance", to: "long" } }, 0] },
                      0
                    ]
                  }
                },
              },
            },
          ]
        },

      })
    } else {
      aggregate = aggregate.concat(listQuery);
    }

    return aggregate;
  },
  GetTotalAccountBlance: (options) => {
    let aggregate = [];

    let match = matchQuery(options);

    match = Object.assign(match);

    if (match && Object.keys(match).length > 0) {
      aggregate.push({ $match: match });
    }

    aggregate.push({ $count: "total" });

    return aggregate;
  },
  /* --------------------------- Takeblood --------------------------- */
  GetSqlReportTakebloodList: (options) => {
    options.invoiceType = CONSTANT_HELPER.INVOICE_TYPE_TAKE_BLOOD;
    options = Helper.DefaultListOption(options);

    if (options.export) {
      options.showall = true;
      // options.invoiceType = Helper.convertUrlArray(options.invoiceType);
    }

    let match = matchQuery(options);

    match = Object.assign(match, { deleted: { $ne: 1 }, status: "paid" });

    let aggregateOpt = [{ $match: match }];

    // Default Lookup
    aggregateOpt = aggregateOpt.concat([
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "creator", foreignField: "_id", as: "creator" } },
      { $unwind: { path: "$creator", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "order", localField: "order", foreignField: "_id", as: "order" } },
      { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "order.takeblood_info.shipper", foreignField: "_id", as: "shipper" } },
      { $unwind: { path: "$shipper", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "invoices", localField: "_id", foreignField: "invoiceRefund", as: "invoiceRefund" } },
      { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "invoiceRefund.user", foreignField: "_id", as: "invoiceRefund.user" } },
      { $unwind: { path: "$invoiceRefund.user", preserveNullAndEmptyArrays: true } },
    ])

    let matchAfterLookup = { $match: {} };
    Object.assign(matchAfterLookup['$match'], { 'order.categoryType': "take_blood" });

    if (options.inv_code) { Object.assign(matchAfterLookup['$match'], { 'invoiceRefund.code': options.inv_code }) };
    if (options.order_code) { Object.assign(matchAfterLookup['$match'], { 'order.code': options.order_code }) };
    if (options.order_user_confirm) { Object.assign(matchAfterLookup['$match'], { 'order.user_confirm': options.order_user_confirm }) };
    if (options.order_batchDate) {
      Object.assign(
        matchAfterLookup['$match'],
        {
          $and: [
            { "order.takeblood_info.date_appointment": { $gte: new Date(options.order_batchDate) } },
            { "order.takeblood_info.date_appointment": { $lt: new Date((new Date(options.order_batchDate)).getTime() + 1000 * 60 * 60 * 24) } }
          ]
        }
      )
    };

    if (options.order_shipper) { Object.assign(matchAfterLookup['$match'], { 'order.takeblood_info.shipper': options.order_shipper }) };

    if (Object.keys(matchAfterLookup.$match).length !== 0) {
      aggregateOpt.push(matchAfterLookup);
    }

    if (options.sort) { aggregateOpt.push(Helper.QueryAggregateTemplate("sort", options.sort)) };

    if (options.offset) { aggregateOpt.push(Helper.QueryAggregateTemplate("offset", options.offset)) };

    if (options.limit) { aggregateOpt.push(Helper.QueryAggregateTemplate("limit", options.limit)) };

    return aggregateOpt;
  },
  GetSqlReportTakeblood: (options) => {
    options.invoiceType = "service";
    let match = matchQuery(options);
    let matchAfterLookup = { $match: {} };

    match = Object.assign(match, { deleted: { $ne: 1 } });

    let aggregate = [{ $match: match }];

    aggregate.push(
      { $lookup: { from: "order", localField: "order", foreignField: "_id", as: "order" } },
      { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "invoices", localField: "_id", foreignField: "invoiceRefund", as: "invoiceRefund" } },
      { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } }
    )

    Object.assign(matchAfterLookup['$match'], { 'order.categoryType': "take_blood" })

    if (options.inv_code) { Object.assign(matchAfterLookup['$match'], { 'invoiceRefund.code': options.inv_code }) };
    if (options.order_code) { Object.assign(matchAfterLookup['$match'], { 'order.code': options.order_code }) };
    if (options.order_user_confirm) { Object.assign(matchAfterLookup['$match'], { 'order.user_confirm': options.order_user_confirm }) };
    if (options.order_batchDate) {
      Object.assign(
        matchAfterLookup['$match'],
        {
          $and: [
            { "order.takeblood_info.date_appointment": { $gte: new Date(options.order_batchDate) } },
            { "order.takeblood_info.date_appointment": { $lt: new Date((new Date(options.order_batchDate)).getTime() + 1000 * 60 * 60 * 24) } }
          ]
        }
      )
    };

    if (options.order_shipper) { Object.assign(matchAfterLookup['$match'], { 'order.takeblood_info.shipper': options.order_shipper }) };

    //Push condition after lookup
    if (Object.keys(matchAfterLookup.$match).length !== 0) {
      aggregate.push(matchAfterLookup);
    }

    aggregate.push(
      {
        $group: {
          _id: 0,
          totalInvoice: { $sum: 1 },
          totalPayment: { "$sum": { "$cond": [{ "$eq": [{ $ifNull: ["$invoiceRefund", "false"] }, "false"] }, "$totalCredit", 0] } },
          totalRefund: { "$sum": { "$cond": [{ "$ne": [{ $ifNull: ["$invoiceRefund", "false"] }, "false"] }, "$totalCredit", 0] } },
        }
      },
      {
        $project: {
          _id: 0,
          totalInvoice: 1,
          totalPayment: 1,
          totalRefund: 1,
          totalCreditActuallyCollected: { $subtract: ['$totalPayment', '$totalRefund'] }
        }
      }
    );

    return aggregate;
  },
  /* --------------------------- Cashier Topup Report --------------------------- */
  CashierTopupReport: (options) => {
    options.invoiceType = CONSTANT_HELPER.CASH_IN;

    options = Helper.DefaultListOption(options);

    if (options.export) { options.showall = true; }

    let match = matchQuery(options);

    match = Object.assign(match, { deleted: { $ne: 1 }, status: "paid", "payment": "prepay" });

    let aggregateOpt = [{ $match: match }];

    // Default Lookup
    aggregateOpt = aggregateOpt.concat([
      { $lookup: { from: "invoices", localField: "debit_by", foreignField: "_id", as: "debit_by" } },
      { $unwind: { path: "$debit_by", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: "$creator",
          total_credit: {
            $sum: { $cond: [{ $eq: ["$invoiceType", "top-up"] }, "$totalCredit", 0] }
          },
          total_debit_top_up: {
            $sum: { $cond: [{ $eq: ["$debit_by.invoiceType", "debit"] }, "$debit_by.totalCredit", 0] }
          },
          total_debit_withdraw: {
            "$sum": { "$cond": [{ "$eq": ["$debit_info.type", "withdraw"] }, "$totalCredit", 0] }
          }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "creator"
        }
      },
      {
        $unwind: { path: "$creator", preserveNullAndEmptyArrays: true }
      },

    ])

    if (options.cashier_group) {
      aggregateOpt.push({ $match: { 'creator.group': mongoose.Types.ObjectId(options.cashier_group) } })
    }

    return aggregateOpt;
  },
  /* --------------------------- Cod General Report --------------------------- */
  CodGeneralReport: (options) => {
    // options.invoiceType = CONSTANT_HELPER.CASH_IN;

    options = Helper.DefaultListOption(options);

    if (options.export) { options.showall = true; }

    let match = matchQuery(options);

    match = Object.assign(match, { deleted: { $ne: 1 }, status: "paid", "payment": "prepay" });

    let aggregateOpt = [{ $match: match }];
    let matchTopupWidthdraw = {};
    let matchCod = {
      invoiceType: { $in: ["his_thuho_ngoaitru", "his_tamung_noitru", "his_thanhtoan_xuatvien", "his_thuho_toathuoc"] }
    };

    if (options.thuho_source_cod) {
      matchCod["thuho_source"] = options.thuho_source_cod;
    }

    if (options.cashiers && options.cashiers.length !== 0) {
      matchTopupWidthdraw.creator = { $in: options.cashiers }
    }

    // Default Lookup
    aggregateOpt = aggregateOpt.concat([
      {
        $facet: {
          cod: [
            { $match: matchCod },
            { "$lookup": { "from": "invoices", "localField": "_id", "foreignField": "invoiceRefund", "as": "invoiceRefund" } },
            { "$unwind": { "path": "$invoiceRefund", "preserveNullAndEmptyArrays": true } },
            {
              $group: {
                _id: "$invoiceType",
                total_credit: { $sum: "$totalCredit" },
                total_refund: { $sum: "$invoiceRefund.totalCredit" }
              }
            }
          ],
          top_up_width_draw: [
            {
              $match: matchTopupWidthdraw
            },
            {
              $group: {
                _id: "$creator",
                topup_cash: {
                  $sum: {
                    $cond: [
                      { $eq: ["$invoiceType", "top-up"] },
                      {
                        $cond: [
                          { $in: ["$cash_in_source", ["cash", "in_cash"]] },
                          "$totalCredit",
                          0
                        ]
                      },
                      0
                    ],

                  }
                },
                withdraw_cash: {
                  $sum: {
                    $cond: [
                      { $eq: ["$debit_info.type", "withdraw"] },
                      {
                        $cond: [
                          { $in: ["$debit_info.payment_method", ["cash", "in_cash"]] },
                          "$totalCredit",
                          0
                        ]
                      },
                      0
                    ],

                  }
                }
              }
            },
            { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "creator" } },
            { $unwind: { path: "$creator", preserveNullAndEmptyArrays: true } },
          ],
          // widthdraw: [
          //   {
          //     $match: {
          //       "debit_info.type": "withdraw"
          //     }
          //   },
          //   {
          //     $group: {
          //       _id: "$creator",
          //       debit_cash: {
          //         $sum: { $cond: [ { $in: ["$debit_info.payment_method", ["cash", "in_cash"]] }, "$totalCredit", 0 ] }
          //       }
          //     }
          //   },
          //   { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "creator" } },
          //   { $unwind: { path: "$creator", preserveNullAndEmptyArrays: true } },
          //   { $match: { 'creator.group': mongoose.Types.ObjectId(options.cashier_group) } }
          // ],
        }
      },
    ])

    return aggregateOpt;
  },
  /* --------------------------- Cod General Droh Report --------------------------- */
  CodGeneralDrohReport: (options) => {
    // options.invoiceType = CONSTANT_HELPER.CASH_IN;

    options = Helper.DefaultListOption(options);

    if (options.export) { options.showall = true; }

    let match = matchQuery(options);

    match = Object.assign(match, { deleted: { $ne: 1 }, status: "paid", "payment": "prepay" });

    let aggregateOpt = [{ $match: match }];
    let matchTopup = { "invoiceType": "top-up" };
    let matchWidthDraw = { "debit_info.type": "withdraw" };
    let matchCod = { invoiceType: { $in: ["his_thuho_ngoaitru", "his_tamung_noitru", "his_thanhtoan_xuatvien", "his_thuho_toathuoc"] } };
    if (options.cashiers && options.cashiers.length !== 0) {
      matchTopup.creator = { $in: options.cashiers };
      matchWidthDraw.creator = { $in: options.cashiers };
    }

    if (options.thuho_source_cod) {
      matchCod["thuho_source"] = options.thuho_source_cod;
    }

    // Default Lookup
    aggregateOpt = aggregateOpt.concat([
      {
        $facet: {
          cod: [
            { $match: matchCod },
            { "$lookup": { "from": "invoices", "localField": "_id", "foreignField": "invoiceRefund", "as": "invoiceRefund" } },
            { "$unwind": { "path": "$invoiceRefund", "preserveNullAndEmptyArrays": true } },
            {
              $group: {
                _id: "$invoiceType",
                total_credit: { $sum: "$totalCredit" },
                total_refund: { $sum: "$invoiceRefund.totalCredit" }
              }
            }
          ],
          top_up: [
            {
              "$match": matchTopup
            },
            {
              "$group": {
                "_id": "$creator",
                "cash": { "$sum": { "$cond": [{ "$in": ["$cash_in_source", ["cash", "in_cash"]] }, "$totalCredit", 0] } },
                "visa_master": { "$sum": { "$cond": [{ "$eq": ["$cash_in_source", "visa/master"] }, "$totalCredit", 0] } },
                "atm": { "$sum": { "$cond": [{ "$eq": ["$cash_in_source", "atm"] }, "$totalCredit", 0] } },
              }
            },
            { "$lookup": { "from": "users", "localField": "_id", "foreignField": "_id", "as": "creator" } },
            { "$unwind": { "path": "$creator", "preserveNullAndEmptyArrays": true } }
          ],
          withdraw: [
            {
              "$match": matchWidthDraw
            },
            {
              "$group": {
                "_id": "$creator",
                "cash": { "$sum": { "$cond": [{ "$in": ["$debit_info.payment_method", ["cash", "in_cash"]] }, "$totalCredit", 0] } },
                "visa_master": { "$sum": { "$cond": [{ "$eq": ["$debit_info.payment_method", "visa/master"] }, "$totalCredit", 0] } },
                "atm": { "$sum": { "$cond": [{ "$eq": ["$debit_info.payment_method", "atm"] }, "$totalCredit", 0] } },
              }
            },
            { "$lookup": { "from": "users", "localField": "_id", "foreignField": "_id", "as": "creator" } },
            { "$unwind": { "path": "$creator", "preserveNullAndEmptyArrays": true } }
          ]
        }
      },
    ])

    return aggregateOpt;
  },
  /* --------------------------- ExportExcel --------------------------- */
  GetBalanceAccountUser: (options) => {

    let match = matchQuery(options);

    match = Object.assign({ "status": "paid" }, match);

    return [
      { $match: match },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      // { $lookup: { from: "payment_his", localField: "user._id", foreignField: "user", as: "trans" } },
      {
        $project: {
          trans: 1,
          code: '$code',
          user: "$user",
          cashType: "$cashType",
          name: { $concat: ['$user.last_name', ' ', '$user.first_name'] },
          username: '$user.username',
          total_credit: '$totalCredit',
          type: '$invoiceType',
          created_time: '$created_time',
          payment: { $cond: { if: { $gte: ["$payment", "prepay"] }, then: "Trả trước", else: "Trả sau" } }
        }
      }
    ]

  },

  /* ---------------------------------- Invoice Overall --------------------------------- */
  GetQueryInvoiceCod: (options) => {
    let aggregate = [];

    options = Helper.DefaultListOption(options);

    if (options.export) { options.showall = true; }

    let match = matchQuery(options);

    match = Object.assign(match, { status: "paid", invoiceType: { $in: CONSTANT_HELPER.INVOICE_LIST_TYPE('COD_PAYMENT') } });

    if (match && Object.keys(match).length > 0) { aggregate.push({ $match: match }); }

    aggregate.push(
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      {
        $facet: {
          total: [
            {
              $group: {
                _id: '$user.username',
                total_credit: { $sum: "$totalCredit" },
              }
            },
            {
              $group: {
                _id: 0,
                total_credit: { $sum: "$total_credit" },
                total_user: { $sum: 1 }
              }
            }
          ],
          total_user_by_device_id: [
            {
              $group: {
                _id: "$user.device_id",
              },
            },
            {
              $count: "total_user_by_device_id"
            }
          ]
        }
      }
    )

    return aggregate;
  },

  GetQueryInvoiceCodDailyOfWeek: (options) => {
    let aggregate = [];

    options = Helper.DefaultListOption(options);

    let match = matchQuery(options);

    match = Object.assign(match, { status: "paid", invoiceType: { $in: CONSTANT_HELPER.INVOICE_LIST_TYPE('COD_PAYMENT') } });

    if (match && Object.keys(match).length > 0) { aggregate.push({ $match: match }); }

    aggregate.push(
      // { $group: { _id: '$user', total_credit: { $sum: "$totalCredit" } } },
      {
        $facet: {
          list_credit: [
            {
              $group: {
                _id: { "$dayOfWeek": "$created_time" },
                total_credit: { $sum: "$totalCredit" },
              }
            }],
          list_user: [
            {
              $group: {
                _id: "$user",
                created_time: { $last: "$created_time" }
              }
            },
            {
              $group: {
                _id: { "$dayOfWeek": "$created_time" },
                total_user: { $sum: 1 },
              }
            }
          ]
        }
      },
    )

    return aggregate;
  },

  GetQueryInvoiceCodDailyOfMonth: (options) => {
    let aggregate = [];

    options = Helper.DefaultListOption(options);

    let match = matchQuery(options);

    match = Object.assign(match, { status: "paid", invoiceType: { $in: CONSTANT_HELPER.INVOICE_LIST_TYPE('COD_PAYMENT') } });

    if (match && Object.keys(match).length > 0) { aggregate.push({ $match: match }); }

    aggregate.push(
      {
        $facet: {
          list_credit: [
            {
              $group: {
                _id: { "$dayOfMonth": "$created_time" },
                total_credit: { $sum: "$totalCredit" },
              }
            }
          ],
          list_user: [
            { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
            { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
            {
              $group: {
                _id: "$user.username",
                created_time: { $last: "$created_time" }
              }
            },
            {
              $group: {
                _id: { "$dayOfMonth": "$created_time" },
                total_user: { $sum: 1 },
              }
            }
          ]
        }
      },
    )

    return aggregate;
  },

  GetQueryInvoiceCodDailyOfYear: (options) => {
    let aggregate = [];

    options = Helper.DefaultListOption(options);

    let match = matchQuery(options);

    match = Object.assign(match, { status: "paid", invoiceType: { $in: CONSTANT_HELPER.INVOICE_LIST_TYPE('COD_PAYMENT') } });

    if (match && Object.keys(match).length > 0) { aggregate.push({ $match: match }); }

    aggregate.push(
      {
        $facet: {
          list_credit: [
            {
              $group: {
                _id: { "$month": "$created_time" },
                total_credit: { $sum: "$totalCredit" },
              }
            }
          ],
          list_user: [
            {
              $group: {
                _id: "$user",
                created_time: { $last: "$created_time" }
              }
            },
            {
              $group: {
                _id: { "$month": "$created_time" },
                total_user: { $sum: 1 },
              }
            }
          ]
        }
      },
    )

    return aggregate;
  },
  /* ---------------------------------- Shedule Appointment Overall --------------------------------- */
  GetQuerySheduleAppointment: (options) => {
    let aggregate = [];

    options = Helper.DefaultListOption(options);

    let match = matchQuery(options);

    match = Object.assign(match, { status: { $in: ["done", "registed", "expire", "paid"] } });

    if (match && Object.keys(match).length > 0) { aggregate.push({ $match: match }); }

    aggregate.push(
      { $lookup: { from: 'invoices', localField: '_id', foreignField: 'schedule_appointment_id', as: 'invoice' } },
      { $unwind: { path: '$invoice', preserveNullAndEmptyArrays: true } },
      // { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      // { $unwind: { path: "$user" } },
      { $match: { "invoice.status": "paid", "invoice.invoiceRefund": { $in: [null, ""] } } },
      // { $group: { _id: "$user", total_credit: { "$sum": "$invoice.totalCredit" } } },
      // { $group: { _id: 0, total_credit: { $sum: "$total_credit" }, total_user: { $sum: 1 } } },
      {
        $facet: {
          total: [
            { "$group": { "_id": "$user", "total_credit": { "$sum": "$invoice.totalCredit" } } }, {
              "$group": { "_id": 0, "total_credit": { "$sum": "$total_credit" }, "total_user": { "$sum": 1 } }
            }
          ],
          total_user_by_device_id: [
            { "$lookup": { "from": "users", "localField": "user", "foreignField": "_id", "as": "user" } },
            { "$unwind": { "path": "$user" } },
            { "$group": { "_id": "$user.device_id", } },
            { $count: "total_user_by_device_id" }
          ]
        }
      }
    )

    return aggregate;
  },

  GetQuerySheduleAppointmentDailyMonth: (options) => {
    let aggregate = [];
    let _idCondition = {};
    options = Helper.DefaultListOption(options);

    let match = matchQuery(options);

    match = Object.assign(match, { status: { $in: ["done", "registed", "expire", "paid"] } });

    if (match && Object.keys(match).length > 0) { aggregate.push({ $match: match }); }

    if (options.type === "week") {
      _idCondition = { "$dayOfWeek": "$created_time" };
    } else if (options.type === 'month' && options.to && typeof (options.to) === "string") {
      _idCondition = { "$dayOfMonth": "$created_time" };
    } else {
      _idCondition = { $month: "$created_time" };
    }

    aggregate.push(
      { $lookup: { from: 'invoices', localField: '_id', foreignField: 'schedule_appointment_id', as: 'invoice' } },
      { $unwind: { path: '$invoice', preserveNullAndEmptyArrays: true } },
      { $match: { "invoice.status": "paid", "invoice.invoiceRefund": null } },
      {
        $facet: {
          list_credit: [
            {
              $group: {
                "_id": _idCondition,
                total_credit: { $sum: "$invoice.totalCredit" }
              }
            }
          ],
          list_user: [
            {
              $group: {
                "_id": "$user",
                "created_time": {
                  "$last": "$created_time"
                }
              }
            },
            {
              $group: {
                "_id": _idCondition,
                total_user: { $sum: 1 }
              }
            }
          ]
        }
      },

    )

    return aggregate;
  },

  /* ---------------------------------- Order Overall --------------------------------- */
  GetQueryOrder: (options) => {
    let aggregate = [];

    options = Helper.DefaultListOption(options);

    let match = matchQuery(options);

    match["$and"] = [
      { "confirm_time": { "$gte": new Date(options.confirm_from) } },
      { "confirm_time": { "$lte": new Date(options.confirm_to) } }
    ]

    match = Object.assign(match, { "order_status": "registed" });

    if (match && Object.keys(match).length > 0) { aggregate.push({ $match: match }); }

    aggregate.push(
      {
        "$group": {
          "_id": "$user",
          total_credit: { $sum: "$total_credit" }
        }
      },
      { "$lookup": { "from": "users", "localField": "_id", "foreignField": "_id", "as": "user" } },
      { "$unwind": { "path": "$user", "preserveNullAndEmptyArrays": true } },
      {
        "$group": {
          "_id": "$user.device_id",
          total_user: { $sum: 1 },
          total_credit: { $last: "$total_credit" }
        }
      },
      {
        $group: {
          _id: 0,
          total_user: { $sum: "$total_user" },
          total_credit: { $sum: "$total_credit" }
        }
      }
    )

    return aggregate;
  },
  /* ---------------------------------- Order Overall --------------------------------- */
  GetQueryOrder: (options) => {
    let aggregate = [];

    options = Helper.DefaultListOption(options);

    let match = matchQuery(options);

    match["$and"] = [
      { "confirm_time": { "$gte": new Date(options.confirm_from) } },
      { "confirm_time": { "$lte": new Date(options.confirm_to) } }
    ]

    match = Object.assign(match, { "order_status": "registed" });

    if (match && Object.keys(match).length > 0) { aggregate.push({ $match: match }); }

    aggregate.push(
      {
        "$group": {
          "_id": "$user",
          total_credit: { $sum: "$total_credit" }
        }
      },
      { "$lookup": { "from": "users", "localField": "_id", "foreignField": "_id", "as": "user" } },
      { "$unwind": { "path": "$user", "preserveNullAndEmptyArrays": true } },
      {
        $facet: {
          total: [
            {
              "$group": {
                "_id": "$user.username",
                total_user: { $sum: 1 },
                total_credit: { $last: "$total_credit" }
              }
            },
            {
              $group: {
                _id: 0,
                total_user: { $sum: "$total_user" },
                total_credit: { $sum: "$total_credit" }
              }
            }
          ],
          total_user_by_device_id: [
            {
              "$group": {
                "_id": "$user.device_id",
              }
            },
            {
              $count: "total_user_by_device_id"
            }
          ]
        }
      }

    )

    return aggregate;
  },

  /* ---------------------------------- Order Overall Daily Month --------------------------------- */
  GetQueryOrderDailyOfWeek: (options) => {
    let aggregate = [];

    options = Helper.DefaultListOption(options);

    let match = matchQuery(options);

    match["$and"] = [
      { "confirm_time": { "$gte": new Date(options.confirm_from) } },
      { "confirm_time": { "$lte": new Date(options.confirm_to) } }
    ]

    match = Object.assign(match, { "order_status": "registed" });

    if (match && Object.keys(match).length > 0) { aggregate.push({ $match: match }); }

    aggregate.push(
      {
        $facet: {
          list_credit: [
            {
              "$group": {
                "_id": { "$dayOfWeek": "$confirm_time" },
                "total_credit": { "$sum": "$total_credit" }
              }
            }
          ],
          list_user: [
            {
              $group: {
                _id: "$user",
                confirm_time: { $last: "$confirm_time" }
              }
            },
            {
              "$group": {
                "_id": { "$dayOfWeek": "$confirm_time" },
                "total_user": { "$sum": 1 }
              }
            }
          ]
        }

      },
    )

    return aggregate;
  },


  GetQueryOrderDailyOfMonth: (options) => {
    let aggregate = [];

    options = Helper.DefaultListOption(options);

    let match = matchQuery(options);

    match["$and"] = [
      { "confirm_time": { "$gte": new Date(options.confirm_from) } },
      { "confirm_time": { "$lte": new Date(options.confirm_to) } }
    ]

    match = Object.assign(match, { "order_status": "registed" });

    if (match && Object.keys(match).length > 0) { aggregate.push({ $match: match }); }

    aggregate.push(
      {
        $facet: {
          list_credit: [
            {
              "$group": {
                _id: { "$dayOfMonth": "$confirm_time" },
                "total_credit": { "$sum": "$total_credit" }
              }
            }
          ],
          list_user: [
            {
              $group: {
                _id: "$user",
                confirm_time: { $last: "$confirm_time" }
              }
            },
            {
              "$group": {
                _id: { "$dayOfMonth": "$confirm_time" },
                "total_user": { "$sum": 1 }
              }
            }
          ]
        }

      },
    )

    return aggregate;
  },


  GetQueryOrderDailyOfYear: (options) => {
    let aggregate = [];

    options = Helper.DefaultListOption(options);

    let match = matchQuery(options);

    match["$and"] = [
      { "confirm_time": { "$gte": new Date(options.confirm_from) } },
      { "confirm_time": { "$lte": new Date(options.confirm_to) } }
    ]

    match = Object.assign(match, { "order_status": "registed" });

    if (match && Object.keys(match).length > 0) { aggregate.push({ $match: match }); }

    aggregate.push(
      {
        $facet: {
          list_credit: [
            {
              "$group": {
                _id: { "$month": "$confirm_time" },
                "total_credit": { "$sum": "$total_credit" }
              }
            }
          ],
          list_user: [
            {
              $group: {
                _id: "$user",
                confirm_time: { $last: "$confirm_time" }
              }
            },
            {
              "$group": {
                _id: { "$month": "$confirm_time" },
                "total_user": { "$sum": 1 }
              }
            }
          ]
        }

      },
    )

    return aggregate;
  },
  /* ---------------------------------- Export Excel --------------------------------- */
  GetReferalUser: (options) => {
    let match = matchQuery(options);

    let condition = { 'promotionCode': { $in: ['UB001', 'UB002', 'UB003', 'UB004', 'UB005', 'UB006', 'UB007', 'UB008', 'UB009', 'UB010', 'UB011', 'UB012', 'UB013', 'UB014', 'UB015', 'UB016', 'UB017', 'UB018', 'UB019', 'UB020', 'DKHD001', 'DKHD002', 'DKHD003', 'DKN001', 'DKND001', 'DKND002', 'DKND003', 'DKND004', 'DKND005', 'DKND006', 'DKND007', 'DKND008', 'DKND009', 'DKND010'] } };

    match = Object.assign({ "status": "paid" }, condition);

    return [
      { $match: match },
      { $lookup: { from: 'users', localField: 'buyer', foreignField: '_id', as: 'user' } },
      { $unwind: { path: '$user' } },
      {
        $project: {
          name: { $concat: ['$user.last_name', ' ', '$user.first_name'] },
          username: '$user.username',
          promo_code: '$promotionCode',
          time_apply_cod: "$created_time",
          created_time: "$user.created_time",
          area: {
            $cond: [{ $in: ["$promotionCode", ['UB001', 'UB002', 'UB003', 'UB004', 'UB005', 'UB006', 'UB007', 'UB008', 'UB009', 'UB010', 'UB011', 'UB012', 'UB013', 'UB014', 'UB015', 'UB016', 'UB017', 'UB018', 'UB019', 'UB020']] }, 'ung_buou',
            {
              $cond: [{ $in: ["$promotionCode", ['DKHD001', 'DKHD002', 'DKHD003']] }, 'hong_duc',
              { $cond: [{ $in: ["$promotionCode", ['DKND001', 'DKND002', 'DKND003', 'DKND004', 'DKND005', 'DKND006', 'DKND007', 'DKND008', 'DKND009', 'DKND010']] }, 'nhi_dong', ''] }]
            }
            ]
          }
        }
      }
    ]
  },
  GetFeedbackUser: (options) => {
    let match = matchQuery(options);
    return [
      { $match: match },
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          "username": "$user.username",
          "name": { $concat: ["$user.last_name", " ", "$user.first_name"] },
          "birthday": { $dateToString: { format: "%d/%m/%Y", date: { $add: ["$user.birthday", 7 * 60 * 60000] } } },
          "sex": { $ifNull: [{ $cond: [{ $eq: ["$user.sex", 1] }, "Nam", "Nữ"] }, "Không xác định"] },
          "content": 1
        }
      }
    ]
  },
  GetQuestionAnswer: (options) => {
    return [
      {
        $match: {
          $and: [
            { question_time: { $gte: new Date(options.from) } },
            { question_time: { $lte: new Date(options.to) } },
          ],
          replier: { $ne: null },
          status: 3
        }
      },
      { $lookup: { from: "users", localField: "sender", foreignField: "_id", as: "sender" } },
      { $unwind: { path: "$sender", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "users", localField: "replier", foreignField: "_id", as: "replier" } },
      { $unwind: { path: "$replier", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          question_time: { $dateToString: { format: "%Y-%m-%d %H:%M", date: { $add: ["$created_time", 7 * 60 * 60000] } } },
          question: 1,
          answer: 1,
          sender_phone: "$sender.username",
          sender_name: { $concat: ["$sender.last_name", " ", "$sender.first_name"] },
          replier_phone: "$replier.username",
          replier_name: { $concat: ["$replier.last_name", " ", "$replier.first_name"] },
        }
      }
    ]
  },
  GetUserInstallDevice: (options) => {
    return [
      {
        $match: {
          $and: [
            { created_time: { $gte: new Date(options.from) } },
            { created_time: { $lte: new Date(options.to) } },
          ],
          status: { $in: ["done", "registed", "expire", "paid"] },
          source: options.source
        }
      },
      { "$lookup": { "from": "users", "localField": "user", "foreignField": "_id", "as": "user" } },
      { "$unwind": { "path": "$user", "preserveNullAndEmptyArrays": true } },
      { "$lookup": { "from": "invoices", "localField": "_id", "foreignField": "schedule_appointment_id", "as": "invoices" } },
      { "$unwind": { "path": "$invoices", "preserveNullAndEmptyArrays": true } },
      {
        $match: {
          "invoices.status": "paid"
        }
      },
      {
        $group: {
          _id: '$user.username',
          "device_id": { $last: "$user.device_id" },
          "name": { $last: { $concat: ["$user.last_name", ' ', "$user.first_name"] } },
          "sex": { $last: { $cond: [{ $eq: ["$user.sex", 1] }, "Nam", "Nữ"] } },
          "birthday": { $last: { $dateToString: { format: "%d/%m/%Y", date: { $add: ["$user.birthday", 7 * 60 * 60000] } } } },
          "status": {
            $last: {
              $cond: [{ $eq: ["$user.status", 1] }, 'Chưa xác nhận', { $cond: [{ $eq: ["$user.status", 2] }, 'Hoạt động', 'Không hoạt động'] }]
            }
          },
          // "Mã bệnh nhân" : { $last : "$profile.ung_buou.patient_code" },
          // "Số dư" : { $last:"$user.balance.balance"},
          "created_time": { $last: { $dateToString: { format: "%d/%m/%Y", date: { $add: ["$user.created_time", 7 * 60 * 60000] } } } },
          "total_credit": { $sum: '$invoices.totalCredit' }
        }
      }
    ]
  },
  GetUserInstallDeviceCOD: (options) => {
    return [
      {
        $match: {
          $and: [
            { created_time: { $gte: new Date(options.from) } },
            { created_time: { $lte: new Date(options.to) } },
          ],
          invoiceType: { $in: ['his_thuho_ngoaitru', 'his_tamung_noitru'] },
          status: "paid"
        }
      },
      { "$lookup": { "from": "users", "localField": "user", "foreignField": "_id", "as": "user" } },
      { "$unwind": { "path": "$user", "preserveNullAndEmptyArrays": true } },
      {
        $match: {
          "$and": [
            { "user.created_time": { "$gte": new Date(options.from) } },
            { "user.created_time": { "$lte": new Date(options.to) } }
          ],
        }
      },
      {
        $group: {
          _id: '$user.username',
          "device_id": { $last: "$user.device_id" },
          "name": { $last: { $concat: ["$user.last_name", ' ', "$user.first_name"] } },
          "sex": { $last: { $cond: [{ $eq: ["$user.sex", 1] }, "Nam", "Nữ"] } },
          "birthday": { $last: { $dateToString: { format: "%d/%m/%Y", date: { $add: ["$user.birthday", 7 * 60 * 60000] } } } },
          "status": {
            $last: {
              $cond: [{ $eq: ["$user.status", 1] }, 'Chưa xác nhận', { $cond: [{ $eq: ["$user.status", 2] }, 'Hoạt động', 'Không hoạt động'] }]
            }
          },
          "created_time": { $last: { $dateToString: { format: "%d/%m/%Y", date: { $add: ["$user.created_time", 7 * 60 * 60000] } } } },
        }
      }
    ]
  },
  GetUserInstallDeviceExam: (options) => {
    let aggregate = [];
    let match = {
      $match: {
        $and: [
          { confirm_time: { $gte: new Date(options.from) } },
          { confirm_time: { $lte: new Date(options.to) } },
        ],
        user_confirm: options.user_id,

      }
    };
    if (options.username !== "bhyt") {
      match["$match"].order_status = "registed";
    }

    aggregate.push(
      match,
      { "$lookup": { "from": "users", "localField": "user", "foreignField": "_id", "as": "user" } },
      { "$unwind": { "path": "$user", "preserveNullAndEmptyArrays": true } },
      {
        $group: {
          _id: '$user.username',
          "device_id": { $last: { $ifNull: ["$user.device_id", ""] } },
          "name": { $last: { $concat: ["$user.last_name", ' ', "$user.first_name"] } },
          "sex": { $last: { $cond: [{ $eq: ["$user.sex", 1] }, "Nam", "Nữ"] } },
          "birthday": { $last: { $dateToString: { format: "%d/%m/%Y", date: { $add: ["$user.birthday", 7 * 60 * 60000] } } } },
          "status": {
            $last: {
              $cond: [{ $eq: ["$user.status", 1] }, 'Chưa xác nhận', { $cond: [{ $eq: ["$user.status", 2] }, 'Hoạt động', 'Không hoạt động'] }]
            }
          },
          "created_time": { $last: { $dateToString: { format: "%d/%m/%Y", date: { $add: ["$user.created_time", 7 * 60 * 60000] } } } },
          total_credit: { $sum: '$total_credit' }
        }
      }
    )

    return aggregate;
  },
  /* --------------------------- User Transfer --------------------------- */
  GetSqlReportUserTransferList: (options) => {
    options.invoiceType = CONSTANT_HELPER.INVOICE_TYPE_TOP_UP;
    options = Helper.DefaultListOption(options);

    if (options.export) {
      options.showall = true;
    }

    let match = matchQuery(options);

    match = Object.assign(match, { deleted: { $ne: 1 } });

    let aggregateOpt = [
      { $match: match },
      { $group: { _id: "$user", count: { $sum: 1 } } },
    ];

    // Default Lookup
    if (options.transfer_count) {
      aggregateOpt.push({ $match: { count: { $gt: 2 } } });
    }

    if (options.sort) { aggregateOpt.push(Helper.QueryAggregateTemplate("sort", options.sort)) };

    if (options.offset) { aggregateOpt.push(Helper.QueryAggregateTemplate("offset", options.offset)) };

    if (options.limit) { aggregateOpt.push(Helper.QueryAggregateTemplate("limit", options.limit)) };

    aggregateOpt.push(
      { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } }
    )

    return aggregateOpt;
  },
  GetSqlReportUserTransfer: (options) => {
    options.invoiceType = "service";
    let match = matchQuery(options);
    let matchAfterLookup = { $match: {} };

    match = Object.assign(match, { deleted: { $ne: 1 } });

    let aggregate = [{ $match: match }];

    aggregate.push(
      { $lookup: { from: "users", localField: "confirm_user", foreignField: "_id", as: "confirm_user" } },
      { $unwind: { path: "$confirm_user", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "order", localField: "order", foreignField: "_id", as: "order" } },
      { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
      { $lookup: { from: "invoices", localField: "_id", foreignField: "invoiceRefund", as: "invoiceRefund" } },
      { $unwind: { path: "$invoiceRefund", preserveNullAndEmptyArrays: true } }
    )

    Object.assign(matchAfterLookup['$match'], { 'order.categoryType': "take_blood" })

    if (options.inv_code) { Object.assign(matchAfterLookup['$match'], { 'invoiceRefunds.code': options.inv_code }) };
    if (options.order_code) { Object.assign(matchAfterLookup['$match'], { 'order.code': options.order_code }) };
    if (options.order_user_confirm) { Object.assign(matchAfterLookup['$match'], { 'order.user_confirm': options.order_user_confirm }) };
    if (options.order_batchDate) {
      Object.assign(
        matchAfterLookup['$match'],
        {
          $and: [
            { "order.takeblood_info.date_appointment": { $gte: new Date(options.order_batchDate) } },
            { "order.takeblood_info.date_appointment": { $lt: new Date((new Date(options.order_batchDate)).getTime() + 1000 * 60 * 60 * 24) } }
          ]
        }
      )
    };

    if (options.order_shipper) { Object.assign(matchAfterLookup['$match'], { 'order.takeblood_info.shipper': options.order_shipper }) };

    //Push condition after lookup
    if (Object.keys(matchAfterLookup.$match).length !== 0) {
      aggregate.push(matchAfterLookup);
    }

    aggregate.push(
      { $addFields: { isInvoiceRefund: { "$ifNull": ["$invoiceRefund", false] }, } },
      { $project: { isInvoiceRefund: 1, totalCredit: 1 } },
      {
        $group: {
          _id: 0,
          totalInvoice: { $sum: 1 },
          totalPayment: { $sum: { $cond: [{ $eq: ['$isInvoiceRefund', false] }, '$totalCredit', 0] } },
          totalRefund: { $sum: { $cond: [{ $ne: ['$isInvoiceRefund', false] }, '$totalCredit', 0] } }
        }
      },
      {
        $project: {
          _id: 0,
          totalInvoice: 1,
          totalPayment: 1,
          totalRefund: 1,
          totalCreditActuallyCollected: { $subtract: ['$totalPayment', '$totalRefund'] }
        }
      }
    );

    return aggregate;
  },
  ReportDebit: (options) => {
    options = Helper.DefaultListOption(options);
    let matchSearch = {};
    let match = { deleted: { $ne: 1 } }
    let listType = [
      "prescription", "paraclinical", "service", "promotion",
      "call_his", "chat", "appointment", "napas",
      "one_pay", "top-up", "oh_card", "epay_bank", "nganluong",
      "oh_foundation", "schedule_appointment", "debit", "onepay_atm",
      "onepay_visa", "his_thuho_ngoaitru", "his_tamung_noitru", "his_thuho_toathuoc"
    ]

    let listCashIn = ["napas", "one_pay", "top-up", "oh_card", "epay_bank", "nganluong", "onepay_visa", "onepay_atm"]

    if (options.show_all) {
      delete options.offset;
      delete options.limit;
    }
    if (options.userid) match.user = mongoose.Types.ObjectId(options.userid);
    if (options.status) match.status = options.status;
    if (options.invoiceType && options.invoiceType != 'all') match.invoiceType = options.invoiceType;

    if (options.payment && options.payment != 'all') {
      match.payment = options.payment;
    }

    if (options.code) {
      match.code = options.code;
    }

    if (options.user) {
      match.user = options.user;
    }

    if (options.from) {
      if (match["$and"]) {
        match["$and"].push({
          'created_time': {
            $gte: new Date(options.from)
          }
        })
      } else {
        match["$and"] = [{
          'created_time': {
            $gte: new Date(options.from)
          }
        }]
      }
    }

    if (options.to) {
      if (match["$and"]) {
        match["$and"].push({
          'created_time': {
            $lte: new Date(options.to)
          }
        })
      } else {
        {
          match["$and"] = [{
            'created_time': {
              $lte: new Date(options.to)
            }
          }]
        }
      }
    }

    if (options.report_type) {
      let listFindType = []
      match.status = 'paid';
      if (options.invoiceType && options.invoiceType != 'all')
        if (options.report_type == 'all') {
          if (options.invoiceType != 'all')
            listFindType.push(options.invoiceType)
          var refund = InvTypeRefund(options.invoiceType)
          if (refund != "" && listFindType.indexOf(refund) == -1) {
            listFindType.push(refund)
          }
        } else if (options.report_type == 'refund') {
          var refund = InvTypeRefund(options.invoiceType)
          if (refund != "" && listFindType.indexOf(refund) == -1) {
            listFindType.push(refund)
          }
        } else {
          listFindType.push(options.invoiceType)
        }
      else {
        listType.forEach(item => {
          if (options.report_type == 'all') {
            listFindType.push(item)
            var refund = InvTypeRefund(item)
            if (refund != "" && listFindType.indexOf(refund) == -1) {
              listFindType.push(refund)
            }
          } else if (options.report_type == 'refund') {
            var refund = InvTypeRefund(item)
            if (refund != "" && listFindType.indexOf(refund) == -1) {
              listFindType.push(refund)
            }
          } else {
            listFindType.push(item)
          }
        })
      }

      if (options.invoiceType == 'all_recharge') {
        listFindType = [...listCashIn];
        // listFindType.push('debit');
      }

      // console.log("listFindType ", listFindType);
      if (listFindType.length > 0)
        match.invoiceType = { $in: listFindType }

      if (options.invoiceType === 'recharge')
        match.invoiceType = { $in: listCashIn }

    }

    if (options.showall) {
      delete options.offset;
      delete options.limit;
    }

    if (options.search && options.search != "") {
      const searchTemplate = {
        $regex: `.*${options.search}.*`,
        $options: 'si'
      };
      matchSearch["$or"] = [{
        code: searchTemplate
      }, {
        "creator.username": searchTemplate
      }, {
        "user.username": searchTemplate
      }, {
        "creator.first_name": searchTemplate
      }, {
        "creator.last_name": searchTemplate
      }, {
        "user.first_name": searchTemplate
      }, {
        "user.last_name": searchTemplate
      }];
    }

    if (options.debit_type) {
      match['debit_info.type'] = options.debit_type
    }

    if (options.debit_serial) {
      match['debit_info.serial'] = options.debit_serial;
    }

    if (options.cash_in_source) {
      match['cash_in_source'] = options.cash_in_source;
    }

    if (options.creators) {
      match.creator = { $in: options.creators };
    }

    if (options.isAccounting) {
      if (options.isAccounting === "true") {
        match.isAccounting = true;
      } else if (options.isAccounting === "false") {
        match.isAccounting = { $in: [null, false] };
      }
    }

    let aggregateOpt = [
      {
        $match: match
      }
    ]

    if (options.sort) {
      aggregateOpt.push({ $sort: options.sort });
    }
    if (options.withdraw_gr_by_creator == true || options.withdraw_gr_by_creator == 'true') {
      aggregateOpt.push(
        { "$lookup": { "from": "users", "localField": "creator", "foreignField": "_id", "as": "creator" } },
        { "$unwind": { "path": "$creator", "preserveNullAndEmptyArrays": true } },
        { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "user" } },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },

      )
    }
    return aggregateOpt;
  },
  ReportUserDebit: (options) => {
    options = Helper.DefaultListOption(options);
    let matchSearch = {};
    let match = { deleted: { $ne: 1 } }
    let listType = [
      "prescription", "paraclinical", "service", "promotion",
      "call_his", "chat", "appointment", "napas",
      "one_pay", "top-up", "oh_card", "epay_bank", "nganluong",
      "oh_foundation", "schedule_appointment", "debit", "onepay_atm",
      "onepay_visa", "his_thuho_ngoaitru", "his_tamung_noitru", "his_thuho_toathuoc"
    ]

    let listCashIn = ["napas", "one_pay", "top-up", "oh_card", "epay_bank", "nganluong", "onepay_visa", "onepay_atm"]

    if (options.show_all) {
      delete options.offset;
      delete options.limit;
    }
    if (options.userid) match.user = mongoose.Types.ObjectId(options.userid);
    if (options.status) match.status = options.status;
    if (options.invoiceType && options.invoiceType != 'all') match.invoiceType = options.invoiceType;

    if (options.payment && options.payment != 'all') {
      match.payment = options.payment;
    }

    if (options.code) {
      match.code = options.code;
    }

    if (options.user) {
      match.user = options.user;
    }

    if (options.from) {
      if (match["$and"]) {
        match["$and"].push({
          'created_time': {
            $gte: new Date(options.from)
          }
        })
      } else {
        match["$and"] = [{
          'created_time': {
            $gte: new Date(options.from)
          }
        }]
      }
    }

    if (options.to) {
      if (match["$and"]) {
        match["$and"].push({
          'created_time': {
            $lte: new Date(options.to)
          }
        })
      } else {
        {
          match["$and"] = [{
            'created_time': {
              $lte: new Date(options.to)
            }
          }]
        }
      }
    }

    if (options.report_type) {
      let listFindType = []
      match.status = 'paid';
      if (options.invoiceType && options.invoiceType != 'all')
        if (options.report_type == 'all') {
          if (options.invoiceType != 'all')
            listFindType.push(options.invoiceType)
          var refund = InvTypeRefund(options.invoiceType)
          if (refund != "" && listFindType.indexOf(refund) == -1) {
            listFindType.push(refund)
          }
        } else if (options.report_type == 'refund') {
          var refund = InvTypeRefund(options.invoiceType)
          if (refund != "" && listFindType.indexOf(refund) == -1) {
            listFindType.push(refund)
          }
        } else {
          listFindType.push(options.invoiceType)
        }
      else {
        listType.forEach(item => {
          if (options.report_type == 'all') {
            listFindType.push(item)
            var refund = InvTypeRefund(item)
            if (refund != "" && listFindType.indexOf(refund) == -1) {
              listFindType.push(refund)
            }
          } else if (options.report_type == 'refund') {
            var refund = InvTypeRefund(item)
            if (refund != "" && listFindType.indexOf(refund) == -1) {
              listFindType.push(refund)
            }
          } else {
            listFindType.push(item)
          }
        })
      }

      if (options.invoiceType == 'all_recharge') {
        listFindType = [...listCashIn];
        // listFindType.push('debit');
      }

      // console.log("listFindType ", listFindType);
      if (listFindType.length > 0)
        match.invoiceType = { $in: listFindType }

      if (options.invoiceType === 'recharge')
        match.invoiceType = { $in: listCashIn }

    }

    if (options.showall) {
      delete options.offset;
      delete options.limit;
    }

    if (options.search && options.search != "") {
      const searchTemplate = {
        $regex: `.*${options.search}.*`,
        $options: 'si'
      };
      matchSearch["$or"] = [{
        code: searchTemplate
      }, {
        "creator.username": searchTemplate
      }, {
        "user.username": searchTemplate
      }, {
        "creator.first_name": searchTemplate
      }, {
        "creator.last_name": searchTemplate
      }, {
        "user.first_name": searchTemplate
      }, {
        "user.last_name": searchTemplate
      }];
    }

    if (options.debit_type) {
      match['debit_info.type'] = options.debit_type
    }

    if (options.debit_serial) {
      match['debit_info.serial'] = options.debit_serial;
    }

    if (options.cash_in_source) {
      match['cash_in_source'] = options.cash_in_source;
    }

    if (options.creators) {
      match.creator = { $in: options.creators };
    }

    if (options.isAccounting) {
      if (options.isAccounting === "true") {
        match.isAccounting = true;
      } else if (options.isAccounting === "false") {
        match.isAccounting = { $in: [null, false] };
      }
    }

    let aggregateOpt = [
      {
        $match: match
      }
    ]
    if (options.withdraw_gr_by_creator == true || options.withdraw_gr_by_creator == 'true') {
      aggregateOpt.push(
        {
          $group: {
            _id: "$creator",
            status: { $first: "$status" },
            totalCredit: { $sum: "$totalCredit" },
            payment: { $first: "$payment" },
            paymentSystem: { $first: "$paymentSystem" },
            invoiceType: { $first: "$invoiceType" },
            cashType: { $first: "$cashType" },
            totalInvoice: { $sum: 1 }
          }
        },
        { "$lookup": { "from": "users", "localField": "_id", "foreignField": "_id", "as": "creator" } },
        { "$unwind": { "path": "$creator", "preserveNullAndEmptyArrays": true } }
      )
    }
    return aggregateOpt;
  },
  /** Cashier Report  */
  ReportTopup: async (options) => {
    try {
      let cond = { invoiceType: 'top-up', status: 'paid' }
      options = BaseService.QueryParser(options)
      if (options.from || options.to)
        cond['created_time'] = {}
      if (options.from) cond['created_time']['$gte'] = options.from;
      if (options.to) cond['created_time']['$lte'] = options.to;
      let queryOtps = [
        {
          $match: cond
        },
        {
          $lookup: {
            from: 'users',
            localField: 'creator',
            foreignField: '_id',
            as: 'creator'
          }
        },
        { $unwind: { path: "$creator" } }
      ]

      if (options.group) {
        queryOtps.push({
          $match: { 'creator.group': mongoose.Types.ObjectId(options.group) }
        })
      }

      if (options.creator) {
        queryOtps.push({
          $match: { 'creator._id': mongoose.Types.ObjectId(options.creator) }
        })
      }

      // Group user (cashier)
      queryOtps.push({
        $group: {
          _id: '$creator.username',
          cash: { $sum: { $cond: [{ $eq: ['$cash_in_source', 'cash'] }, "$totalCredit", 0] } },
          atm: { $sum: { $cond: [{ $eq: ['$cash_in_source', 'atm'] }, "$totalCredit", 0] } },
          visa_master: { $sum: { $cond: [{ $eq: ['$cash_in_source', 'visa/master'] }, "$totalCredit", 0] } }
        }
      })

      queryOtps.push({
        $project: {
          _id: '$_id',
          payment: 'topup',
          cash: "$cash",
          atm: "$atm",
          visa_master: "$visa_master"
        }
      })

      let result = await InvoiceModel.Model.aggregate(queryOtps)

      return result
    } catch (ex) {
      Logger.error(ex, { function: 'ReportTopup' })
      return false;
    }
  },
  ReportWithdraw: async (options) => {
    try {
      let cond = { invoiceType: 'debit', status: 'paid', 'debit_info.type': 'withdraw' }
      options = BaseService.QueryParser(options)
      if (options.from || options.to)
        cond['debit_info.transfer.time'] = {}
      if (options.from) cond['debit_info.transfer.time']['$gte'] = options.from;
      if (options.to) cond['debit_info.transfer.time']['$lte'] = options.to;

      let queryOtps = [
        {
          $match: cond
        },
        {
          $lookup: {
            from: 'users',
            localField: 'debit_info.transfer.user',
            foreignField: '_id',
            as: 'creator'
          }
        },
        { $unwind: { path: "$creator" } }
      ]

      if (options.group) {
        queryOtps.push({
          $match: { 'creator.group': mongoose.Types.ObjectId(options.group) }
        })
      }

      if (options.creator) {
        queryOtps.push({
          $match: { 'creator._id': mongoose.Types.ObjectId(options.creator) }
        })
      }

      // Group user (cashier)
      queryOtps.push({
        $group: {
          _id: '$creator.username',
          cash: { $sum: { $cond: [{ $eq: ['$debit_info.receive_method', 'cash'] }, "$totalCredit", 0] } },
          atm: { $sum: { $cond: [{ $eq: ['$debit_info.receive_method', 'atm'] }, "$totalCredit", 0] } },
          visa_master: { $sum: { $cond: [{ $eq: ['$debit_info.receive_method', 'visa/master'] }, "$totalCredit", 0] } }
        }
      })

      queryOtps.push({
        $project: {
          _id: '$_id',
          payment: 'withdraw',
          cash: "$cash",
          atm: "$atm",
          visa_master: "$visa_master"
        }
      })


      let result = await InvoiceModel.Model.aggregate(queryOtps)

      return result
    } catch (ex) {
      console.error(ex);
    }
  },
  DetailTopup: async (options) => {
    try {
      let cond = { invoiceType: 'top-up', status: 'paid' }
      options = BaseService.QueryParser(options)
      if (options.from || options.to)
        cond['created_time'] = {}
      if (options.from) cond['created_time']['$gte'] = options.from;
      if (options.to) cond['created_time']['$lte'] = options.to;
      if (options.creator) {
        cond['creator'] = mongoose.Types.ObjectId(options.creator)
      }

      if (options.creator_username) {
        let creator = await UserModel.Model.findOne({ username: options.creator_username })
        if (!creator) return false;
        cond['creator'] = creator._id
      }

      let queryOtps = [
        {
          $match: cond
        },
        {
          $sort: { created_time: -1 }
        },
        {
          $limit: 100 // Just limit 500 if query all
        },
        {
          $lookup: {
            from: 'users',
            localField: 'creator',
            foreignField: '_id',
            as: 'creator'
          }
        },
        { $unwind: { path: "$creator" } },
      ]


      if (options.group) {
        queryOtps.push({
          $match: { 'creator.group': mongoose.Types.ObjectId(options.group) }
        })
      }

      queryOtps = queryOtps.concat([
        {
          $lookup: {
            from: 'users',
            localField: 'user',
            foreignField: '_id',
            as: 'user'
          }
        },
        { $unwind: { path: "$user" } },
        {
          $project: {
            code: "$code",
            total: "$totalCredit",
            type: "$cash_in_source",
            created_time: "$created_time",
            user: {
              username: "$user.username",
              last_name: "$user.last_name",
              first_name: "$user.first_name"
            }
          }
        }
      ])

      let result = await InvoiceModel.Model.aggregate(queryOtps)

      return result

    } catch (ex) {
      console.error(ex);
      return false;
    }
  },
  DetailWithdraw: async (options) => {
    try {
      let cond = { invoiceType: 'debit', status: 'paid' }
      options = BaseService.QueryParser(options)
      if (options.from || options.to)
        cond['debit_info.transfer.time'] = {}
      if (options.from) cond['debit_info.transfer.time']['$gte'] = options.from;
      if (options.to) cond['debit_info.transfer.time']['$lte'] = options.to;
      if (options.creator) {
        cond['creator'] = mongoose.Types.ObjectId(options.creator)
      }



      let queryOtps = [
        {
          $match: cond
        },
        {
          $sort: { 'debit_info.transfer.user': -1 }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'debit_info.transfer.user',
            foreignField: '_id',
            as: 'creator'
          }
        },
        { $unwind: { path: "$creator" } },
      ]




      if (options.creator) {
        queryOtps.push({
          $match: { 'creator._id': mongoose.Types.ObjectId(options.creator) }
        })
      }

      if (options.creator_username) {
        let creator = await UserModel.Model.findOne({ username: options.creator_username })
        if (!creator) return false;
        queryOtps.push({
          $match: { 'creator._id': creator._id }
        })
      }

      if (options.group) {
        queryOtps.push({
          $match: { 'creator.group': mongoose.Types.ObjectId(options.group) }
        })
      }

      queryOtps = queryOtps.concat([
        {
          $lookup: {
            from: 'users',
            localField: 'user',
            foreignField: '_id',
            as: 'user'
          }
        },
        { $unwind: { path: "$user" } },
        {
          $project: {
            code: "$code",
            total: "$totalCredit",
            type: "$debit_info.receive_method",
            created_time: "$debit_info.transfer.time",
            user: {
              username: "$user.username",
              last_name: "$user.last_name",
              first_name: "$user.first_name"
            }
          }
        }
      ])

      let result = await InvoiceModel.Model.aggregate(queryOtps)

      return result

    } catch (ex) {
      console.error(ex);
      return false;
    }
  },
  ReportInvTopupAndWithdraw: async (options) => {
    try {
      let condTopup = { invoiceType: 'top-up', status: 'paid' }
      let condWithdraw = { invoiceType: 'debit', status: 'paid' }
      options = BaseService.QueryParser(options)
      if (options.from || options.to) {
        condTopup['created_time'] = {};
        condWithdraw['debit_info.transfer.time'] = {}
      }

      if (options.from) {
        condTopup['created_time']['$gte'] = options.from;
        condWithdraw['debit_info.transfer.time']['$gte'] = options.from;
      }


      if (options.to) {
        condTopup['created_time']['$lte'] = options.to;
        condWithdraw['debit_info.transfer.time']['$lte'] = options.to;
      }

      if (options.creator) {
        condTopup['creator'] = mongoose.Types.ObjectId(options.creator)
      }

      if (options.creator_username) {
        let creator = await UserModel.Model.findOne({ username: options.creator_username })
        if (!creator) return false;
        condTopup['creator'] = creator._id;
      }

      let queryOtpsTopup = [
        {
          $match: condTopup
        },
        {
          $sort: { created_time: -1 }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'creator',
            foreignField: '_id',
            as: 'creator'
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'user',
            foreignField: '_id',
            as: 'user'
          }
        },
        { $unwind: { path: "$user" } },
        { $unwind: { path: "$creator" } },
        {
          $project: {
            code: "$code",
            total: "$totalCredit",
            type: "$cash_in_source",
            payment: 'topup',
            created_time: "$created_time",
            user: {
              username: "$user.username",
              last_name: "$user.last_name",
              first_name: "$user.first_name"
            },
            cashier: {
              username: "$creator.username",
              last_name: "$creator.last_name",
              first_name: "$creator.first_name"
            }
          }
        }
      ]

      let queryOtpsWD = [
        {
          $match: condWithdraw
        },
        {
          $sort: { 'debit_info.transfer.timeed_time': -1 }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'creator',
            foreignField: '_id',
            as: 'creator'
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'user',
            foreignField: '_id',
            as: 'user'
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'debit_info.transfer.user',
            foreignField: '_id',
            as: 'debit_info.transfer.user'
          }
        },
        { $unwind: { path: "$debit_info.transfer.user" } },
        { $unwind: { path: "$user" } },
        { $unwind: { path: "$creator" } }, {
          $project: {
            code: "$code",
            total: "$totalCredit",
            type: "$debit_info.receive_method",
            created_time: "$debit_info.tranfer.time",
            user: {
              username: "$user.username",
              last_name: "$user.last_name",
              first_name: "$user.first_name"
            },
            payment: 'withdraw',
            cashier: {
              username: "$debit_info.transfer.user.username",
              last_name: "$debit_info.transfer.user.last_name",
              first_name: "$debit_info.transfer.user.first_name"
            }
          }
        }
      ]


      let arrResults = await Promise.all([
        InvoiceModel.Model.aggregate(queryOtpsTopup),
        InvoiceModel.Model.aggregate(queryOtpsWD)
      ])

      let result = []
      arrResults.forEach(i => {
        result = result.concat(i)
      })

      return result

    } catch (ex) {
      console.error(ex);
      return false;
    }
  },
  /**
   * @name ReportOutHospital Report for out hospital
   * @param {object} option
   */
  ReportOutHospital: async (options) => {
    try {
      let list = await ListInvOutHospital(options);
      let report = await ReportOutHospital(options);
      return {
        list,
        report 
      }
    } catch (ex) {
      console.error(ex);
      return false;
    }
  }
}

async function ListInvOutHospital(options) {
  let cond = {
    invoiceType: { $in: ['his_thanhtoan_xuatvien', 'his_tratien_xuatvien'] },
    status: 'paid'
  }

  let cond2 = {}

  options = BaseService.QueryParser(options);
  options = Helper.DefaultListOption(options);

  if (options.from || options.to)
    cond['created_time'] = {}
  if (options.from) cond['created_time']['$gte'] = options.from;
  if (options.to) cond['created_time']['$lte'] = options.to;

  if (options.invoiceType) {
    cond.invoiceType = options.invoiceType
  }

  if (options.invoiceType) {
    cond.invoiceType = options.invoiceType
  }

  if (options.code) {
    cond["code"] = options.code
  }

  if (options.username_creator) {
    let creator = await UserModel.Model.findOne({ username  : options.username_creator})
    cond["creator"] = creator._id
  }

  if (options.username_user) {
    let user = await UserModel.Model.findOne({ username  : options.username_user})
    cond["user"] = user._id
  }

  if (options.patient_code) {
    cond["his_meta.patient_info.patient_code"] = options.patient_code
  }

  if (options.thuho_source) {
    cond['thuho_source'] = options.thuho_source;
  }

  // create array access
  let queryOtps = [
    {
      $match: cond
    },
    {
      $sort: options.sort
    },
    {
      $lookup: {
        from: 'users',
        localField: 'creator',
        foreignField: '_id',
        as: 'creator'
      }
    },
    { $unwind: { path: "$creator" } },
    {
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: { path: "$user" } },
    {
      $skip: options.offset
    },
    {
      $limit: options.limit
    },
    {
      $project : {
        code : 1,
        creator : {
          username : "$creator.username",
          first_name : "$creator.first_name",
          last_name : "$creator.last_name"
        },
        user : {
          username : "$user.username",
          first_name : "$user.first_name",
          last_name : "$user.last_name"
        },
        invoiceType : 1,
        created_time : 1,
        totalCredit : 1,
        his_meta : {
          patient_info : "$his_meta.patient_info",
          invoice : "$his_meta.invoice"
        }
      }
    }
  ]

  // Get result from database 
  let result = await InvoiceModel.Model.aggregate(queryOtps)
  return result;
}

async function ReportOutHospital(options) {
  let cond = {
    invoiceType: { $in: ['his_thanhtoan_xuatvien', 'his_tratien_xuatvien'] },
    status: 'paid'
  }

  options = BaseService.QueryParser(options);
  options = Helper.DefaultListOption(options);

  if (options.from || options.to)
    cond['created_time'] = {}
  if (options.from) cond['created_time']['$gte'] = options.from;
  if (options.to) cond['created_time']['$lte'] = options.to;

  if (options.invoiceType) {
    cond.invoiceType = options.invoiceType
  }

  if (options.invoiceType) {
    cond.invoiceType = options.invoiceType
  }

  if (options.code) {
    cond["code"] = options.code
  }

  if (options.username_creator) {
    let creator = await UserModel.Model.findOne({ username  : options.username_creator})
    cond["creator"] = creator._id
  }

  if (options.username_user) {
    let user = await UserModel.Model.findOne({ username  : options.username_user})
    cond["user"] = user._id
  }

  if (options.patient_code) {
    cond["his_meta.patient_info.patient_code"] = options.patient_code
  }

  if (options.thuho_source) {
    cond['thuho_source'] = options.thuho_source;
  }

  // create array access
  // his_thanhtoan_xuatvien patient will pay for hospital 
  // his_tratien_xuatvien will get money from hospital
  let queryOtps = [
    {
      $match: cond
    },
    {
      $group: {
        _id: 1,
        count : { $sum : 1  },
        count_cash_in: {
          $sum: {
            $cond: [
              { $eq: ["$invoiceType", 'his_thanhtoan_xuatvien'] },
              1,
              0
            ]
          },
        },
        count_cash_out: {
          $sum: {
            $cond: [
              { $eq: ["$invoiceType", 'his_tratien_xuatvien'] },
              1,
              0
            ]
          },
        },
        cash_out: {
          $sum: {
            $cond: [
              { $eq: ["$invoiceType", 'his_thanhtoan_xuatvien'] },
              "$totalCredit",
              0
            ]
          },
        },
        cash_in: {
          $sum: {
            $cond: [
              { $eq: ["$invoiceType", 'his_tratien_xuatvien'] },
              "$totalCredit",
              0
            ]
          },
        },
      }
    }
  ]
  

  let result = await InvoiceModel.Model.aggregate(queryOtps)
  return result[0];

}

function matchQuery(options) {
  let match = {};
  // let listCashIn = ["napas", "one_pay", "top-up", "oh_card", "epay_bank", "nganluong"];
  let lstOperationAnd = [];
  let lstOperationOr = [];
  if (options.showall) {
    delete options.offset;
    delete options.limit;
  }

  if (options.username) {
    match["username"] = options.username;
  }

  if (options.schedule_appointment_id) {
    match["schedule_appointment_id"] = options.schedule_appointment_id;
  }

  if (options.voucher_code) {
    match["urBoxVoucher.cart.code_link_gift.code"] = options.voucher_code;
  }

  if (options.gift_code) {
    match["urBoxVoucher.urboxInfo.gift_id"] = options.gift_code;
  }

  if (options.source) {
    match.source = options.source;
  }

  if (options.isAccounting) {
    if (options.isAccounting === "true") {
      match.isAccounting = true;
    } else if (options.isAccounting === "false") {
      match.isAccounting = { $in: [false, null] };
    }
  }

  if (options.accountings) {
    match["accounting"] = { $in: Helper.convertUrlArray(options.accountings) }
  }

  if (options.accounting_id) { match["_id"] = mongoose.Types.ObjectId(options.accounting_id) }

  if (options.userid) { match.user = mongoose.Types.ObjectId(options.userid) };

  if (options.promotion) { match.promotion = mongoose.Types.ObjectId(options.promotion); }

  if (options.list_user) {
    let objectIdUsers = [];
    let list_user = Helper.convertUrlArray(options.list_user);
    if (list_user && list_user.length !== 0) {
      for (let i = 0; i < list_user.length; i++) {
        const userId = list_user[i];
        objectIdUsers.push(mongoose.Types.ObjectId(userId));
      }
    }
    match["user"] = { $in: objectIdUsers };
  }

  if (options.buyer) { match.buyer = options.buyer }

  if (options.status) { match.status = options.status };

  if (options.code) { match.code = options.code; }

  if (options.inv_code) { match.inv_code = options.inv_code; }

  if (options.inv_codes) { match._id = { $in: Helper.convertUrlArray(options.inv_codes) }; }

  if (options.creator) {
    match.creator = mongoose.Types.ObjectId(options.creator);
  }

  if (options.user) { match.user = options.user; }

  if (options.user_confirm) { match["user_confirm"] = options.user_confirm; }

  if (options.payment && options.payment != 'all') { match.payment = options.payment; }

  if (options.debit_type) { match['debit_info.type'] = options.debit_type; }

  if (options.debit_serial) { match['debit_info.serial'] = options.debit_serial; }

  if (options.thuho_source) { match['thuho_source'] = options.thuho_source; }

  if (options.invoiceType) {
    if (options.invoiceType == 'all_recharge') {
      match['invoiceType'] = { [Helper.MONGO_OPERATION.IN]: listCashIn }
    } else {
      let list_invoice_type = Helper.convertUrlArray(options.invoiceType);
      if (Array.isArray(list_invoice_type) || Array.isArray(options.invoiceType)) {
        match['invoiceType'] = { [Helper.MONGO_OPERATION.IN]: list_invoice_type || options.invoiceType };
      } else {
        match['invoiceType'] = options.invoiceType;
      }
    }
  }

  if (options.report_type) {
    match.status = 'paid';

    let listFindType = [];
    if (options.isCod) {
      if (!options.invoiceType) {
        if (options.cod_type === 'HIS') {
          listFindType = CONSTANT_HELPER.INVOICE_LIST_TYPE("COD_HIS_LIST");
        }
        if (options.cod_type === 'PRESCRIPTION') {
          listFindType = CONSTANT_HELPER.INVOICE_LIST_TYPE("COD_PRESCIPTION_LIST");
        }
      }

      if (options.report_type !== 'all') {
        match['invoiceRefund'] = { $exists: true };

        if (options.report_type === 'payment') { match['invoiceRefund'] = { $exists: false }; }
      }

    } else if (options.isOrderSattus) {
      listFindType = listInvoiceTypesReport('order_status');
    } else if (options.isSalePresciption) {
      listFindType = listInvoiceTypesReport('sale_prescition');
    } else {
      listFindType = getListFindType(options.report_type, options.invoiceType);
    }

    if (options.invoiceType == 'all_recharge') { listFindType = listInvoiceTypesReport('all_recharge') }

    if (listFindType.length > 0) {
      match.invoiceType = { [Helper.MONGO_OPERATION.IN]: listFindType }
    }

    if (options.invoiceType === 'recharge') { match.invoiceType = { [Helper.MONGO_OPERATION.IN]: listCashIn } }
  }

  if (options.cod_type === "HIS") {
    if (options.ticket) {
      match['his_meta.ticket.ticket_id'] = Number(options.ticket);
    }
    if (options.patient_code) {
      match['his_meta.patient_info.patient_code'] = options.patient_code;
    }
  } else if (options.cod_type === "") {
    if (options.ticket) {
      match['his_meta.requestData.prescription.ticket_id'] = Number(options.ticket);
    }
    if (options.patient_code) {
      match['his_meta.requestData.patient.patient_code'] = options.patient_code;
    }
  }

  if (options.search && options.search != "") {
    const searchTemplate = { $regex: `.*${options.search}.*`, $options: 's' };
    lstOperationOr = [
      { code: searchTemplate },
      { "creator.username": searchTemplate },
      { "user.username": searchTemplate },
      { "creator.first_name": searchTemplate },
      { "creator.last_name": searchTemplate },
      { "user.first_name": searchTemplate },
      { "user.last_name": searchTemplate }
    ];
  }

  if (options.from) { lstOperationAnd.push(Helper.QueryAggregateTemplate("from", options.from)); }

  if (options.to) { lstOperationAnd.push(Helper.QueryAggregateTemplate("to", options.to)); }

  if (options.userType) { match["type"] = Number(options.userType); }

  // if (options.cashiers && options.cashiers.length !== 0) {
  //   match["creator"] = { $in: options.cashiers }
  // }

  if (lstOperationAnd.length !== 0) { match[Helper.MONGO_OPERATION.AND] = lstOperationAnd; }

  if (lstOperationOr.length !== 0) { match[Helper.MONGO_OPERATION.OR] = lstOperationOr; }

  return match;
}

function listInvoiceTypesReport(type, options = {}) {
  const listType = {
    cod_his: CONSTANT_HELPER.INVOICE_LIST_TYPE("COD_HIS_LIST"),
    cod_presciption: CONSTANT_HELPER.INVOICE_LIST_TYPE("COD_PRESCIPTION_LIST"),
    order_status: ["sale_prescription", "promotion", "prescription", "paraclinical", "service", "examination", "call_his", "chat", "appointment", "napas", "one_pay", "topup", "oh_card", "oh_card", "epay_bank", "nganluong", "oh_foundation", "lixi", "schedule_appointment", "debit", "onepay_atm", "onepay_visa"],
    promotion: getListFindType(options.report_type, options.invoiceType),
    all_recharge: ["napas", "one_pay", "top-up", "oh_card", "epay_bank", "nganluong"],
    sale_prescition: ["sale_prescription", "refund_sale_prescription"],
  }
  return listType[type];
}

function InvTypeRefund(invType) {
  switch (invType) {
    case 'presctiption':
      return 'refund_prescription';
    case 'paraclinical':
      return 'refund_paraclinical';
    case 'appointment':
      return 'refund_appointment';
    case 'schedule_appointment':
      return 'refund_schedule_appointment';
    case 'service':
      return 'refund_service';
    default:
      return '';
  }
}

function getListFindType(report_type, invoiceType, isCod) {
  let listFindType = [];
  const listType = ["prescription", "paraclinical", "service", "promotion", "call_his", "chat", "appointment", "napas", "one_pay", "top-up", "oh_card", "epay_bank", "nganluong", "oh_foundation", "schedule_appointment", "debit"];
  if (invoiceType && invoiceType != 'all') {
    if (report_type == 'all') {
      if (invoiceType != 'all') { listFindType.push(invoiceType); }

      var refund = InvTypeRefund(invoiceType);

      if (refund != "" && listFindType.indexOf(refund) == -1) { listFindType.push(refund) }
    } else if (report_type == 'refund') {
      var refund = InvTypeRefund(invoiceType)

      if (refund != "" && listFindType.indexOf(refund) == -1) { listFindType.push(refund); }
    } else {
      listFindType.push(invoiceType)
    }
  } else {
    listType.forEach(item => {
      if (report_type == 'all') {
        listFindType.push(item);

        var refund = InvTypeRefund(item);

        if (refund != "" && listFindType.indexOf(refund) == -1) { listFindType.push(refund); }
      } else if (report_type == 'refund') {
        var refund = InvTypeRefund(item);

        if (refund != "" && listFindType.indexOf(refund) == -1) { listFindType.push(refund); }
      } else {
        listFindType.push(item);
      }
    });
  }
  return listFindType;
}