var moment = require('moment');
var dateFormat = require('dateformat');
var Model = require('../schema/index');
var OrderModel = Model.order;
var UserModel = Model.user;
let AccountModel = Model.account;
var ParaclinicalModel = require('../models/paraclinical');
var HisInvoiceModel = require('./model/his_invoice');
var InvoiceModel = require('../models/invoice');
var HealthServiceModel = require('../models/health_service');
var InvoiceItemModel = require('../models/invoice_item');
var ProfileModel = require('../models/profile');
var Transaction = require('../helper/transaction');
var FirebaseModel = require('../models/firebase_token');
var SerialExamModel = require('./model/series_exam');
var Helper = require('../helper/helper');
var LogDebug = require('../helper/log_debug');
var Constant = require('../contants');
var Config = require('../config/config.json');
var TokenSecure = require('../helper/token_security');
var PustNotification = require('../helper/push_notification');
var FireBaseToken = require('../models/firebase_token');
var mongoose = require('mongoose');
var ObjectId = mongoose.Types.ObjectId;
var AddressGateway = require('../service/address_gateway');
const InvoiceServcie = require('../service/invoice');
const ErrUtil = require('../error_code');
const autoPayConfigModel = require('../THU_HO_APIs/auto_pay_service/config.model')
const { addWaitRegistSchedule } = require('../THU_HO_APIs/auto_pay_service/services')
const Service = require('./../service/user.js')
const Logger = require('../helper/log_v3')

module.exports = {
  FIND_ORDER_WITH_CODE: async function (req, res, next) {
    try {
      var code = req.params.code || null;
      var query = req.query;
      console.log('HEREEEEE');
      if (!code)
        return successHandler(res, false, 500, null, {
          message: 'Request invalid format',
          status: 500,
          name: 'InvalidFormat'
        });

      var filter = {
        categoryType: { $in: ['examination', 'request_paraclinical'] },
        code: code.toUpperCase()
      };

      if (query && query.source == 'drkhoa') filter.source = query.source;
      else filter.source = { $ne: 'drkhoa' };

      var fields = {
        his_verify: 1,
        profile: 1,
        user: 1,
        order_status: 1,
        service: 1,
        created_time: 1,
        code: 1,
        modified_time: 1,
        note: 1,
        first_name: 1,
        last_name: 1,
        phone: 1,
        his_service_pack_code: 1,
        'location.province.province_id': 1,
        'location.province.code': 1,
        'location.province.vi_name': 1,
        'location.district.district_id': 1,
        'location.district.vi_name': 1,
        'location.ward.ward_id': 1,
        'location.ward.vi_name': 1,
        'invoice._id': 1,
        'invoice.originMoney': 1,
        'invoice.totalMoney': 1,
        'invoice.discountMoney': 1,
        'invoice.amount_tax': 1,
        'invoice.amount_unpay': 1,
        'invoice.amount_paid': 1,
        'invoice.currency': 1,
        'invoice.cashType': 1,
        'invoice.status': 1,
        'invoice.created_time': 1,
        'invoice.modified_time': 1,
        'invoice.paymentSystem': 1,
        'invoice.inv_items': 1,
        'invoice.code': 1,
        'paraclinicals._id': 1,
        'paraclinicals.diagnose': 1,
        'paraclinicals.note': 1,
        'paraclinicals.created_time': 1,
        'paraclinicals.services': 1,
        'paraclinicals.paraclinical_status': 1,
        'paraclinicals.invoice': 1,
        paraclinical_invoices: 1,
        doctor_his: 1
      };

      console.log(filter);
      OrderModel.aggregate()
        .match(filter)
        // .lookup({
        //     from: 'users',
        //     localField: 'user',
        //     foreignField: '_id',
        //     as: 'user'
        // })
        // .unwind({
        //     path: '$user',
        //     preserveNullAndEmptyArrays: true
        // })
        .lookup({
          from: 'profiles',
          localField: 'profile',
          foreignField: '_id',
          as: 'profile'
        })
        .unwind({
          path: '$profile',
          preserveNullAndEmptyArrays: true
        })
        .lookup({
          from: 'invoices',
          localField: 'invoice',
          foreignField: '_id',
          as: 'invoice'
        })
        .unwind({
          path: '$invoice',
          preserveNullAndEmptyArrays: true
        })
        .lookup({
          from: 'paraclinical',
          localField: 'paraclinicals',
          foreignField: '_id',
          as: 'paraclinicals'
        })
        .lookup({
          from: 'invoices',
          localField: 'paraclinicals.invoice',
          foreignField: '_id',
          as: 'paraclinical_invoices'
        })
        // .unwind({
        //     path: '$paraclinicals.$.invoice',
        //     preserveNullAndEmptyArrays: true
        // })
        .project(fields)
        .exec(async function (err, data) {
          console.log('err, data', err, data ? true : false);
          console.log('data ', JSON.stringify(data));
          if (err)
            return successHandler(res, false, err.status, null, {
              message: 'Order invalid',
              status: 500,
              name: 'OrderInvalid'
            });
          if (!data || !data[0])
            return successHandler(res, false, 500, {
              message: 'Order invalid',
              status: 500,
              name: 'OrderInvalid'
            });
          var strFormatDate = 'yyyy-mm-dd HH:MM:ss';
          var LocateFormatDate = 'en';
          if ((LocateFormatDate = 'en')) {
            strFormatDate = 'yyyy-mm-dd HH:MM:ss';
          }
          var reData = JSON.parse(JSON.stringify(data[0]));
          // Check platform

          reData.created_time = dateFormat(reData.created_time, strFormatDate);
          reData.modified_time = dateFormat(reData.modified_time, strFormatDate);
          var profile = reData.profile || {};
          var phone = '';
          if (profile.phones && profile.phones.length > 0) {
            phone = profile.phones[profile.phones.length - 1] || reData['phone'];
          }

          reData.patient = {
            first_name: profile.first_name || reData['first_name'],
            last_name: profile.last_name || reData['last_name'],
            phone: phone,
            location: profile.location || reData['location'],
            birthday: new Date('2001-05-07T03:25:11.511Z'),
            patient_code: ''
          };

          if (reData.his_service_pack_code && reData.his_service_pack_code.trim != '') {
            reData.service_pack_code = reData.his_service_pack_code;
            delete reData.his_service_pack_code;
            var healthService = await HealthServiceModel.Model.findOne({
              _id: reData.service
            });
            if (healthService) {
              reData.service_pack_price = healthService.price;
              delete reData.service;
            }
          }

          if (reData.patient.location) {
            if (!reData.patient.location.district) reData.patient.location.district = {};
            if (!reData.patient.location.province) reData.patient.location.province = {};
            if (!reData.patient.location.ward) reData.patient.location.ward = {};
            if (!reData.patient.location.address) reData.patient.location.address = '';
          }

          // console.log("reData.user ", reData.user)
          // if (reData.user) {
          //     var user = await UserModel.findOne({ _id: reData.user })
          //     if (user) {
          //         var time =  new Date("2018-06-21 17:00:00.000Z")
          //         if(new Date(user.created_time) < time){
          //             var platform = await FirebaseModel.Model.findOne({ user: reData.user }, { os: 1 });
          //             console.log("platform ==", platform)
          //             if (platform.os == "ios") {
          //                 var temp = reData.patient.first_name
          //                 reData.patient.first_name = reData.patient.last_name;
          //                 reData.patient.last_name = temp;
          //                 console.log("name === ", reData.patient.last_name, " " + reData.patient.first_name)
          //             }
          //         }
          //     }
          // }

          // Change first name and last name

          // var temp = Object.assign(reData.patient.first_name);
          // reData.patient.first_name = reData.patient.last_name
          // reData.patient.last_name = temp;
          // reData.patient.full_name = reData.patient.last_name + " " + reData.patient.first_name

          if (profile) {
            reData.patient.sex = profile.sex || 'male';
            reData.patient.birthday = profile.birthday;
            if (query && query.source && query.source == 'drkhoa') {
              console.log('test drkhoad ahshdahs');
              reData.patient.patient_code = profile.drkhoa ? profile.drkhoa.patient_code || '' : '';
            } else reData.patient.patient_code = profile.his_profile ? profile.his_profile.patient_code || '' : '';
            console.log('test ==', reData.patient.patient_code);
            if (reData.patient.location && reData.patient.location.district) {
              reData.patient.location.district.code = reData.patient.location.district.district_id;
            }

            if (reData.patient.location && reData.patient.location.ward) {
              reData.patient.location.ward.code = reData.patient.location.ward.ward_id;
            }
          }

          //Sync location OH && BVHD
          reData.patient.location = await AddressGateway.HongDucAddressGateway(reData.patient.location);

          reData.patient['birthday'] = dateFormat(reData.patient['birthday'], 'yyyy-mm-dd');
          // Require App input
          // Check Exist patient code
          // Find Invoice item
          //var invItems = (reData.invoice && reData.invoice.inv_items) ? await InvoiceItemModel.Model.find({ _id: { $in: reData.invoice.inv_items } }) || [] : null;
          console.log('reData.invoice._id  ', reData.invoice._id);
          var invItems =
            reData.invoice && reData.invoice.inv_items
              ? (await InvoiceItemModel.Model.find({
                invoice: reData.invoice._id,
                status: { $ne: 'cancel' }
              })) || []
              : null;

          console.log(' invItems');
          reData.paraclinicals.forEach((item, index) => {
            if (item.services) {
              if (item.services.length > 0) {
                delete item.services[0].insurance_price;

                if (invItems && invItems.length > 0) {
                  console.log('invItems ', invItems);

                  var invItem = invItems.filter(inv => inv.paraclinical.toString() == item._id.toString());
                  console.log(' invItem ', invItem);
                  if (invItem && invItem.length > 0) {
                    console.log(' item.services[0].normal_price ', item.services[0].normal_price);
                    item.services[0].normal_price = invItem[0].amount_total;
                  }
                }

                reData.paraclinicals[index].service = item.services[0] || {};
                delete reData.paraclinicals[index]._id;
              }
            }
            delete reData.paraclinicals[index].services;
          });

          if (reData.paraclinicals && reData.paraclinicals.length > 0) {
            reData.paraclinicals.forEach((paraclinical, index) => {
              if (reData.paraclinicals[index].service) {
                reData.paraclinicals[index].service.mobile_id = reData.paraclinicals[index].service._id;
                delete reData.paraclinicals[index].service._id;
              }
              reData.paraclinicals[index].created_time = dateFormat(
                reData.paraclinicals[index].created_time,
                strFormatDate
              );
              reData.paraclinicals[index].modified_time = dateFormat(
                reData.paraclinicals[index].modified_time,
                strFormatDate
              );
              reData.paraclinicals[index].status = paraclinical.paraclinical_status;

              if (reData.paraclinical_invoices.length > 0) {
                var invoicefiller = reData.paraclinical_invoices.filter(invoice => paraclinical.invoice == invoice._id);
                paraclinical.invoice = invoicefiller.length > 0 ? invoicefiller[0] : null;
              }
              if (paraclinical.invoice && paraclinical.invoice.status) {
                reData.paraclinicals[index].invoice_status = paraclinical.invoice.status == 'paid' ? 'paid' : 'unpaid';
                reData.paraclinicals[index].invoice_code = paraclinical.invoice
                  ? paraclinical.invoice.code
                  : reData.invoice.code;
                reData.paraclinicals[index].service.normal_price = paraclinical.invoice.totalCredit;
              } else {
                reData.paraclinicals[index].invoice_status = reData.invoice.status == 'paid' ? 'paid' : 'unpaid';
                reData.paraclinicals[index].invoice_code = reData.invoice.code;
              }

              delete reData.paraclinicals[index].invoice;
              delete reData.paraclinicals[index].paraclinical_status;
            });
          }

          delete reData['first_name'];
          delete reData['last_name'];
          delete reData['phone'];
          delete reData['location'];
          delete reData['profile'];
          delete reData['paraclinical_invoices'];

          var lastestInvoice = await InvoiceModel.Model.find(
            { order: reData._id },
            {
              originMoney: 1,
              totalMoney: 1,
              discountMoney: 1,
              amount_tax: 1,
              amount_unpay: 1,
              amount_paid: 1,
              currency: 1,
              cashType: 1,
              status: 1,
              created_time: 1,
              modified_time: 1,
              paymentSystem: 1,
              code: 1
            }
          )
            .sort({ created_time: -1 })
            .limit(1);

          if (reData.doctor_his) {
            reData['doctor'] = {
              doctor_id: reData.doctor_his.doctor_id || '',
              name: reData.doctor_his.doctor_name || ''
            };

            delete reData.doctor_his;
          }

          //console.log("lastestInvoice ",lastestInvoice);
          if (reData.invoice && lastestInvoice && lastestInvoice.length > 0)
            if (reData.invoice.code !== lastestInvoice[0].code) {
              reData.invoice = lastestInvoice[0];
            }

          if (reData.invoice) {
            reData.invoice.created_time = dateFormat(reData.invoice.created_time, strFormatDate);
            reData.invoice.modified_time = dateFormat(reData.invoice.modified_time, strFormatDate);
            if (reData.invoice.status && reData.invoice.status == 'new') {
              reData.invoice.status = 'unpaid';
            }
          }

          successHandler(res, true, 200, reData);

          // --- Log Monitor ----
          let log_monitor = {
            type: '100_[HIS_API.CTRL.FIND_ORDER_WITH_CODE]_HIS_GET_ORDER',
            data: {
              _id: reData._id,
              code: reData.code,
              order_status: reData.order_status,
              his_verify: reData.his_verify,
              patient: {
                first_name: reData.patient.first_name ? reData.patient.first_name : '',
                last_name: reData.patient.last_name ? reData.patient.last_name : '',
                phone: reData.patient.phone,
                birthday: reData.patient.birthday,
                patient_code: reData.patient.patient_code,
                sex: reData.patient.sex
              }
            }
          };
          LogDebug.monitor(log_monitor);
          // --- End Log Monitor ----
          return;
        });
    } catch (ex) {
      console.error(ex);
      return successHandler(res, true, 500, {}, { message: 'Problem with data', status: 500, name: 'ProblemData' });
    }
  },
  UPDATE_ORDER_STATUS: async function (req, res, next) {
    try {
      if (req.params && req.params.code) req.params.code = req.params.code.toUpperCase();
      var code = req.params.code;
      var data = req.body && req.body.one_health_msg;

      console.log('has data', data ? true : false);
      if (!code)
        return successHandler(res, false, 428, null, {
          message: 'Request invalid format',
          status: 428,
          name: 'InvalidFormat'
        });
      if (!data)
        return successHandler(res, false, 428, null, {
          message: 'Request invalid format',
          status: 428,
          name: 'InvalidFormat'
        });

      if (!data.patient || !data.patient.patient_code || data.patient.patient_code.toString().trim() == '')
        return successHandler(res, false, 428, null, {
          message: 'Request invalid format',
          status: 428,
          name: 'InvalidFormat'
        });

      var order = await OrderModel.findOne({ code: code });
      if (!order) {
        return successHandler(res, false, 500, null, {
          message: 'Order invalid',
          status: 500,
          name: 'OrderInvalid'
        });
      }

      console.log('data his  ==', JSON.stringify(data));
      order = JSON.parse(JSON.stringify(order));
      if (data.source) order.source = data.source;
      if (data.inv_partner) order.inv_partner = data.inv_partner;

      var willUpdate = false;
      var invoice = null;

      willUpdate = await checkValidStatus(order, data);
      if (!willUpdate)
        return successHandler(res, false, 500, null, {
          message: 'Status invalid',
          status: 500,
          name: 'StatusInvalid'
        });

      // Update Profile
      var profile = order && order.profile ? await ProfileModel.Model.findOne({ _id: order.profile }) : null;
      var patient = data.patient || null;

      if (profile) {
        // Check exist not update
        if (
          profile.his_profile &&
          (!profile.his_profile.patient_code ||
            profile.his_profile.patient_code.trim() == '' ||
            profile.his_profile.patient_code == patient.patient_code)
        ) {
          profile.his_profile = patient;
        }

        if (!profile.his_profile) profile.his_profile = patient;

        var updateResult = await profile.save();
      }

      if (willUpdate == 'show') return this.FIND_ORDER_WITH_CODE(req, res);

      var checkSameData = await isChangeOrderRegisted(order, data);
      console.log(checkSameData);
      if (checkSameData && checkSameData.status && checkSameData.data.paraclinicals.length == 0) {
        if (checkSameData.data.paraclinicals.length == 0) {
          if (data.his_invoice && data.his_invoice.code) {
            var his_invoice = await HisInvoiceModel.findOne({
              code: data.his_invoice.code
            });
            if (!his_invoice)
              var createdHisInvoice = await createHisInvoice(
                data.code,
                data.amountOrigin || 0,
                data.discountMoney || 0,
                data.amount_tax || 0,
                data.amount_unpay || 0,
                data.amount_paid || 0,
                data.totalMoney || 0,
                order._id
              );
          }
          return this.FIND_ORDER_WITH_CODE(req, res);
        }
        data = checkSameData.data;
      }

      var invoice = await InvoiceModel.Model.findOne({ _id: order.invoice });
      var result = await UpdateOrderStatus(data.order_status, order, invoice, data);
      AutoCancelParaclinical(order._id).then(success => {
        console.log('success');
      });
      console.log('result ', result);
      if (result) {
        if (data.his_invoice && data.his_invoice.code) {
          var his_invoice = await HisInvoiceModel.findOne({
            code: data.his_invoice.code
          });
          if (!his_invoice)
            var createdHisInvoice = await createHisInvoice(
              data.code,
              data.amountOrigin || 0,
              data.discountMoney || 0,
              data.amount_tax || 0,
              data.amount_unpay || 0,
              data.amount_paid || 0,
              data.totalMoney || 0,
              order._id
            );
        }

        // Update para source
        if (order.source) {
          var update = await ParaclinicalModel.Model.update(
            {
              order: order._id
            },
            {
              $set: {
                source: order.source
              }
            }
          );
        }

        return this.FIND_ORDER_WITH_CODE(req, res);
      }

      return successHandler(res, false, 500, null, {
        message: 'Problem with data',
        status: 500,
        name: 'ProblemData'
      });
    } catch (ex) {
      console.log(ex);
      return successHandler(res, false, 500, null, {
        message: 'Problem with data',
        status: 500,
        name: 'ProblemData'
      });
    }
  },
  UPDATE_PROFILE: async function (req, res, next) {
    try {
      var patientCode = null;
      if (req.params && req.params.patient_code) patientCode = req.params.patient_code.toUpperCase();
      var data = req.body && req.body.one_health_msg;
      if (!patientCode)
        return successHandler(res, false, 428, null, {
          message: 'Request invalid format',
          status: 428,
          name: 'InvalidFormat'
        });
      // Valid data
      data.patient_code = patientCode.toString();
      for (var key in data) {
        if (!data[key] || data[key].trim() == '') delete data[key];
      }

      var profiles = await ProfileModel.Model.find({
        'his_profile.patient_code': patientCode
      });
      if (!profiles || profiles.length == 0)
        return successHandler(res, false, 500, null, {
          message: 'Code invalid',
          status: 500,
          name: 'CodeInvalid'
        });
      for (var i = 0; i < profiles.length; i++) {
        var profile = profiles[i];
        profile.his_profile = data;
        var result = await profile.save();
      }

      return successHandler(res, true, 200, {});
    } catch (ex) {
      console.log(ex);
      return successHandler(res, false, 500, null, {
        message: 'Problem with data',
        status: 500,
        name: 'ProblemData'
      });
    }
  },
  FIND_SERIES_EXAM: async function (req, res, next) {
    try {
      var params = req.params;
      if (!params || !params.code)
        return successHandler(res, false, 500, null, {
          message: 'Request invalid format',
          status: 500,
          name: 'InvalidFormat'
        });

      var serialExam = await SerialExamModel.findOne({ code: params.code });
      var orders = await OrderModel.aggregate()
        .match({
          serial_exam: serialExam._id
        })
        .lookup({
          from: 'invoices',
          localField: 'invoice',
          foreignField: '_id',
          as: 'invoice'
        })
        .unwind({ path: '$invoice', preserveNullAndEmptyArrays: true })
        .lookup({
          from: 'profiles',
          localField: 'profile',
          foreignField: '_id',
          as: 'profile'
        })
        .unwind({ path: '$profile', preserveNullAndEmptyArrays: true });
      var resp = {
        code: serialExam.code,
        status: serialExam.status,
        summary: {
          name: serialExam.name
        },
        registeds: [],
        wait_regises: [],
        cancels: []
      };

      var summary = {
        name: serialExam.name,
        patient_count: 0,
        service_count: 0,
        total: 0
      };

      orders.forEach(item => {
        summary.patient_count++;
        summary.service_count++;
        if (item.order_status != 'cancel') summary.total += item.invoice.totalCredit;
        var orderPush = {
          order_code: item.code,
          patient_name: item.profile.names[0] || item.profile.name,
          money: item.invoice.totalCredit,
          status: item.order_status
        };

        if (item.order_status == 'wait_regis') resp.wait_regises.push(orderPush);
        if (item.order_status == 'registed') resp.registeds.push(orderPush);
        if (item.order_status == 'cancel') resp.cancels.push(orderPush);
      });

      resp.summary = summary;

      // var resp = {
      //     code: "DK000123",
      //     status: "wait_regis",
      //     summary: {
      //         name: "Đọt khám cty A",
      //         patient_count: 2,
      //         service_count: 2,
      //         total: "100000"
      //     },

      //     registeds: [
      //         {
      //             order_code: "SV001796",
      //             patient_name: "Nguyen anh Quynh",
      //             money: 288000,
      //             status: "registed"
      //         },
      //         {
      //             order_code: "SV001802",
      //             patient_name: "Nguyen anh Quynh",
      //             money: 393600,
      //             status : "registed"
      //         }
      //     ],
      //     wait_regises : [
      //         {
      //             order_code: "SV001818",
      //             patient_name: "Minh Phu",
      //             money: 192000,
      //             status: "wait_regis"
      //         },
      //         {
      //             order_code: "SV001819",
      //             patient_name: "Pham Hoang Minh Phu",
      //             money: 100000,
      //             status : "wait_regis"
      //         }
      //     ],
      //     cancels: [
      //         {
      //             order_code: "SV000123",
      //             patient_name: "Minh Phú",
      //             money: 20000,
      //             status: "cancel"
      //         }
      //     ]
      // }

      return successHandler(res, true, 200, resp);
    } catch (ex) {
      console.error(ex);
      return successHandler(res, false, 500, null, {
        message: 'Problem with data',
        status: 500,
        name: 'ProblemData'
      });
    }
  },
  UPDATE_SERIES_EXAM: async function (req, res, next) {
    try {
      var reqFake = {
        one_health_msg: {
          status: 'registed' // 'cancel'
        }
      };

      var params = req.params;
      var data = req.body.one_health_msg;

      if (!params || !params.code || !data || !data.status)
        return successHandler(res, false, 500, null, {
          message: 'Request invalid format',
          status: 500,
          name: 'InvalidFormat'
        });

      var serialExam = await SerialExamModel.findOne({ code: params.code });

      if (serialExam.status != data.status && (serialExam.status == 'registed' || serialExam.status == 'cancel'))
        return successHandler(res, false, 500, null, {
          message: 'NotAllowUpdate',
          status: 500,
          name: 'Status not allow update.'
        });

      if (serialExam.status != data.status) {
        var updated = await SerialExamModel.update(
          { _id: serialExam._id },
          {
            $set: {
              status: data.status
            },
            $addToSet: {
              update: {
                time: new Date(),
                update_by: null
              }
            }
          }
        );

        if (!updated)
          return successHandler(res, false, 500, null, {
            message: 'Problem with data',
            status: 500,
            name: 'ProblemData'
          });
        Helper.successHandler(res, true, 200, {});
      } else {
        Helper.successHandler(res, true, 200, {});
      }
    } catch (ex) {
      console.error(ex);
      return successHandler(res, false, 500, null, {
        message: 'Problem with data',
        status: 500,
        name: 'ProblemData'
      });
    }
  },
  LIST_EXAM: async (req, res, next) => {
    try {
      var query = req.query;
      let his_user = query.his_user;

      var condition = { deleted: { $ne: true } };
      var opts = Helper.DefaultListOption(query);

      query.source = query.source || 'hong_duc';
      if (query.source == 'hong_duc') {
        condition.source = { $ne: 'drkhoa' };
      } else condition.source = query.source;

      if (!his_user || his_user.trim() === '') {
        condition['$or'] = [{ his_user: 'drohcashier' }, { his_user: null }, { his_user: '' }];
      } else {
        condition['his_user'] = his_user;
      }

      if (query.status) {
        condition['status'] = query.status;
      }

      console.log(condition);
      var serialExam = await SerialExamModel.find(condition, {
        code: 1,
        name: 1,
        status: 1,
        _id: 0,
        his_user: 1
      })
        .sort(opts.sort)
        .skip(opts.skip)
        .limit(opts.limit);
      var count = (await SerialExamModel.count(condition)) || 0;

      if (!serialExam)
        return successHandler(res, false, 500, null, {
          message: 'Problem with data',
          status: 500,
          name: 'ProblemData'
        });

      successHandler(res, true, 200, { list: serialExam, count: count });
    } catch (ex) {
      console.error(ex);
      return successHandler(res, false, 500, null, {
        message: 'Problem with data',
        status: 500,
        name: 'ProblemData'
      });
    }
  },
  UPDATE_CONCLUDE: async (req, res, next) => {
    try {
      var params = req.params;
      var data = req.body.one_health_msg;
      if (!params || !params.code)
        return successHandler(
          res,
          false,
          500,
          {},
          {
            message: 'Request invalid format',
            status: 500,
            name: 'InvalidFormat'
          }
        );

      // Update Order
      var order = await OrderModel.findOne({
        code: params.code,
        deleted: { $ne: 1 }
      });
      if (!order)
        return successHandler(res, false, 500, {}, { message: 'Code is invalid.', status: 500, name: 'OrderInvalid' });

      var updated = await OrderModel.update(
        { _id: order._id },
        {
          $set: { modified_time: new Date() },
          $addToSet: {
            noti_conclude: { time: new Date() }
          }
        }
      );

      if (!updated)
        return successHandler(res, false, 500, {}, { message: 'Problem with data', status: 500, name: 'ProblemData' });

      successHandler(res, true, 200, {});
      // Call GetConclude
      try {
        var data = await GetConclude(order._id);
        console.log('data ==', data);
        if (!data || (data && data.length == 0)) {
          console.log('data length == 0');
          return;
        }

        var result = await UpdateConcludeParaclinical(order._id, data);
      } catch (ex) {
        console.error(ex);
      }
    } catch (ex) {
      console.error(ex);
      successHandler(res, false, 500, {}, { message: 'Problem with data', status: 500, name: 'ProblemData' });
    }
  },
  // DEBUG LOG CALL FIND ACTION 'NOTIFY_REQ'
  SEND_NOTI: async (req, res, next) => {
    try {
      //   one_health_msg : {
      //     patient_code : "312311",// Ma benh nhan
      //     phone : ["090453137"],
      //     title : "Bạn có dịch vụ cần thanh toán",
      //     body : "Bạn có 1 dich vụ của bệnh viện hông đưc cần thanh toán.",
      //     action: 'noti_seq' , // noti_seq , noti_appoint , other, pay_service , pay_pres , advance_pay
      //     suggest_amount : 50000 ,// for advance_pay action
      //     extra : {
      //        url :"https;//mp3.zing.vn" // option - Link liên kết chuyển web khi click noti.
      //     },
      // }
 
      var data = req.body.one_health_msg;
      // if (data.action  && data.action == 'confirm_service')
      //   data.action = 'pay_service'
      Logger.debug(data,{ action: 'NOTIFY_REQ'})
      let acceptActions = ['noti_seq', 'noti_appoint', 'other', 'pay_service', 'pay_pres', 'advance_pay']
      if (!data || (!data.patient_code && (!data.phone || data.phone.length == 0)) || !data.title || !data.body) {
        // Log debug request
        Logger.debug(data, {
          action: 'NOTIFY_RESP',
          response: {
            result: false,
            one_health_msg: {},
            error:  {
              message: 'Request invalid format.',
              status: 500,
              name: 'InvalidFormat'
            },
            status: 500
          }
        })
        return successHandler(
          res,
          false,
          500,
          {},
          {
            message: 'Request invalid format.',
            status: 500,
            name: 'InvalidFormat'
          }
        );
      }


      if (data.patient_code && data.phone) {
        for (var i = 0; i < data.phone.length; i++) {
          let phone_item = data.phone[i];
          await Service.CreateUserFromHis(phone_item, data.patient_code);
        }
      }

      // if (acceptActions.indexOf(data.action) == -1)
      //   return successHandler(
      //     res,
      //     false,
      //     500,
      //     {},
      //     {
      //       message: 'Request invalid format.',
      //       status: 500,
      //       name: 'InvalidFormat'
      //     }
      //   );

      if (data.action) {
        const autoPayData = { ...data, source: 'hong_duc' }
        await addWaitRegistSchedule(autoPayData)
      }

      var patient_code = data.patient_code;
      var listUserID = [];
      if (data.patient_code) {
        var profiles = await ProfileModel.Model.aggregate([
          {
            $match: {
              active: true,
              'his_profile.patient_code': data.patient_code
            }
          }
        ]);
        if (!profiles || profiles.length == 0){
          Logger.debug(data, {
            action: 'NOTIFY_RESP',
            response: {
              result: false,
              one_health_msg: {},
              error:  ErrUtil.GetERR('PatientNotFound'),
              status: 400
            }
          })
          return Helper.successHandler(res,true,400,{},ErrUtil.GetERR('PatientNotFound'))
        }
        //console.log(   profiles)
        profiles.forEach(i => {
          if (listUserID.indexOf(i.user) == -1) listUserID.push(i.user);
        });

        var invs = await InvoiceModel.Model.find({
          'his_meta.patient_info.patient_code': data.patient_code
        });

        //console.log(invs)

        invs.forEach(i => {
          console.log(listUserID.indexOf(i.user));
          if (listUserID.indexOf(i.user) == -1) listUserID.push(i.user);
        });
      } else {
        var userIds = await UserModel.find(
          {
            $or: [{ username: { $in: data.phone } }, { username2: { $in: data.phone } }]
          },
          { _id: 1 }
        );

        userIds.forEach(item => {
          if (listUserID.indexOf(item._id) == -1) listUserID.push(item._id);
        });
      }

      //console.log(listUserID)
      var listToken = await FirebaseModel.Model.find({
        user: { $in: listUserID }
      });

      delete data.phone;
      delete data.patient_code;
      data.type = 1;

      if (!data.extra || !data.extra.url) {
        if (!data.extra) data.extra = {};
        data.extra.data = {
          body: data.body
        };
      }

      //console.log(data)
      var resp = {
        // result : true,
        // one_health_msg: {},
        // error : {}
      };
      Logger.debug(data, {
        action: 'NOTIFY_RESP',
        response: {
          result: true,
          one_health_msg: resp,
          error:  {},
          status: 200
        }
      })
      successHandler(res, true, 200, resp);
      if (listToken && listToken.length > 0) {
        for (const item of listToken) {
          let notiData = listToken;
          notiData.os = item.os;
          try {
            await PustNotification.SendNotificationWithPromise(data, item.token);
          } catch (error) {
            console.error('[SEND_NOTI] Error: ', error, ' - data: ', JSON.stringify(data, null, 2));
          }
        }
        // listToken.forEach(async item => {
        //   console.log('SendNotificationWithPromise ');

        //   //if (send) count++;
        // });
      }



    } catch (ex) {
      console.error(ex);
      Logger.debug(data, {
        action: 'NOTIFY_RESP',
        error : ex,
        response: {
          result: true,
          one_health_msg: {},
          error:  {},
          status: 200
        }
      })
      return successHandler(res, true, 200, {});
      // successHandler(res, false, 500, {}, { message: 'Problem with data', status: 500, name: 'ProblemData' });
    }
  },
  GetConcludeSchedule: GetConcludeSchedule,
  REFUND_FROM_HIS: async (req, res, next) => {
    try {
      const hisInvoiceCode = req.params.hisInvoiceCode;
      const { refund_info, pay_receipt_id } = req.body.one_health_msg;
      // Check data from client
      if (
        !refund_info ||
        !refund_info.pay_receipt_id ||
        !refund_info.pay_receipt_code ||
        !refund_info.payment ||
        !refund_info.amount ||
        !pay_receipt_id
      ) {
        return successHandler(
          res,
          false,
          400,
          {},
          {
            message: 'Dữ liệu không hợp lệ !',
            status: 400,
            name: 'InvalidData'
          }
        );
      }
      // Check invoice exist
      const queryCond = {
        'his_meta.invoice.his_invoice': hisInvoiceCode,
        'his_meta.invoice.pay_receipt_id': pay_receipt_id
      };
      const paidInvInfo = await InvoiceModel.Model.findOne(queryCond);
      if (!paidInvInfo) {
        return successHandler(
          res,
          false,
          400,
          {},
          {
            message: 'Không tìm thấy thông tin hoá đơn !',
            status: 400,
            name: 'InvoiceNotFound'
          }
        );
      }
      // check if double refund
      // const refundedStatus = await InvoiceModel.Model.findOne({
      //   invoiceRefund: paidInvInfo._id
      // });
      // if (refundedStatus) {
      //   return successHandler(
      //     res,
      //     false,
      //     400,
      //     {},
      //     {
      //       message: "Invoice is refunded before !",
      //       status: 400,
      //       name: "InvoiceRefunded"
      //     }
      //   );
      // }
      const refundInvoiceList = await InvoiceModel.Model.find({
        invoiceRefund: paidInvInfo._id
      });
      if (refundInvoiceList instanceof Array && refundInvoiceList.length) {
        const totalRefundMoney = refundInvoiceList.reduce((rs, currentItem) => (rs += currentItem.totalCredit), 0);
        const checkTotalMoney = totalRefundMoney + refund_info.amount > paidInvInfo.totalCredit ? false : true;
        if (!checkTotalMoney) {
          return successHandler(
            res,
            false,
            400,
            {},
            {
              message: 'Tổng số tiền hoàn trả không được lớn hơn số tiền đã thanh toán !',
              status: 400,
              name: 'InvalidData'
            }
          );
        }
      }
      const refundData = {
        invoiceType: 'refund_from_his',
        hospital_source: 'hong_duc',
        invoiceRefund: paidInvInfo._id,
        his_meta: {
          invoice: {
            his_invoice: refund_info.pay_receipt_code,
            pay_receipt_id: refund_info.pay_receipt_id
          }
        },
        cashType: 'in',
        payment: refund_info.payment === 'droh' ? 'prepay' : 'postpaid',
        status: refund_info.payment === 'droh' ? 'new' : 'paid',
        creator: paidInvInfo.creator,
        user: paidInvInfo.user,
        originMoney: refund_info.amount,
        totalMoney: refund_info.amount,
        originCredit: refund_info.amount,
        totalCredit: refund_info.amount,
        refund_from_his_time: new Date(),
        created_time: new Date(paidInvInfo.created_time),
        modified_time: new Date(paidInvInfo.modified_time)
      };
      return InvoiceModel.Model.create(refundData)
        .then(async invoiceInfo => {
          if (invoiceInfo.status === 'new') {
            await InvoiceServcie.PaymentInvoice(invoiceInfo._id);
          } else {
            await InvoiceServcie.SendNoti(invoiceInfo._id);
          }
          return successHandler(res, true, 200, {
            inv_code: invoiceInfo.code,
            status: invoiceInfo.status,
            amount: invoiceInfo.totalCredit
          });
        })
        .catch(err => {
          throw new Error('[REFUND_FROM_HIS]' + err);
        });
    } catch (error) {
      console.error(ex);
      successHandler(res, false, 500, {}, { message: 'Problem with data', status: 500, name: 'ProblemData' });
    }
  },
  REFUND_FROM_DRKHOA: async (req, res, next) => {
    try {
      const hisInvoiceCode = req.params.hisInvoiceCode;
      const { refund_info, pay_receipt_id } = req.body.one_health_msg;
      // Check data from client
      if (
        !refund_info ||
        !refund_info.pay_receipt_id ||
        !refund_info.pay_receipt_code ||
        !refund_info.payment ||
        !refund_info.amount ||
        !pay_receipt_id
      ) {
        return successHandler(
          res,
          false,
          400,
          {},
          {
            message: 'Dữ liệu không hợp lệ !',
            status: 400,
            name: 'InvalidData'
          }
        );
      }
      // Check invoice exist
      const queryCond = {
        'his_meta.invoice.his_invoice': hisInvoiceCode,
        'his_meta.invoice.pay_receipt_id': pay_receipt_id
      };
      const paidInvInfo = await InvoiceModel.Model.findOne(queryCond);
      if (!paidInvInfo) {
        return successHandler(
          res,
          false,
          400,
          {},
          {
            message: 'Không tìm thấy thông tin hoá đơn !',
            status: 400,
            name: 'InvoiceNotFound'
          }
        );
      }
      // check if double refund
      // const refundedStatus = await InvoiceModel.Model.findOne({
      //   invoiceRefund: paidInvInfo._id
      // });
      // if (refundedStatus) {
      //   return successHandler(
      //     res,
      //     false,
      //     400,
      //     {},
      //     {
      //       message: "Invoice is refunded before !",
      //       status: 400,
      //       name: "InvoiceRefunded"
      //     }
      //   );
      // }
      const refundInvoiceList = await InvoiceModel.Model.find({
        invoiceRefund: paidInvInfo._id
      });
      if (refundInvoiceList instanceof Array && refundInvoiceList.length) {
        const totalRefundMoney = refundInvoiceList.reduce((rs, currentItem) => (rs += currentItem.totalCredit), 0);
        const checkTotalMoney = totalRefundMoney + refund_info.amount > paidInvInfo.totalCredit ? false : true;
        if (!checkTotalMoney) {
          return successHandler(
            res,
            false,
            400,
            {},
            {
              message: 'Tổng số tiền hoàn trả không được lớn hơn số tiền đã thanh toán !',
              status: 400,
              name: 'InvalidData'
            }
          );
        }
      }
      const refundData = {
        invoiceType: 'refund_from_his',
        hospital_source: 'drkhoa',
        invoiceRefund: paidInvInfo._id,
        his_meta: {
          invoice: {
            his_invoice: refund_info.pay_receipt_code,
            pay_receipt_id: refund_info.pay_receipt_id
          }
        },
        cashType: 'in',
        payment: refund_info.payment === 'droh' ? 'prepay' : 'postpaid',
        status: refund_info.payment === 'droh' ? 'new' : 'paid',
        creator: paidInvInfo.creator,
        user: paidInvInfo.user,
        originMoney: refund_info.amount,
        totalMoney: refund_info.amount,
        originCredit: refund_info.amount,
        totalCredit: refund_info.amount,
        refund_from_his_time: new Date(),
        created_time: new Date(paidInvInfo.created_time),
        modified_time: new Date(paidInvInfo.modified_time)
      };
      return InvoiceModel.Model.create(refundData)
        .then(async invoiceInfo => {
          if (invoiceInfo.status === 'new') {
            await InvoiceServcie.PaymentInvoice(invoiceInfo._id);
          } else {
            await InvoiceServcie.SendNoti(invoiceInfo._id);
          }
          return successHandler(res, true, 200, {
            inv_code: invoiceInfo.code,
            status: invoiceInfo.status,
            amount: invoiceInfo.totalCredit
          });
        })
        .catch(err => {
          throw new Error('[REFUND_FROM_HIS]' + err);
        });
    } catch (error) {
      console.error(ex);
      successHandler(res, false, 500, {}, { message: 'Problem with data', status: 500, name: 'ProblemData' });
    }
  },
  GET_BALANCE_BY_PATIENT: async (req, res, next) => {
    try {
      let params = req.params || {};
      let query = req.query || {}
      if (!params.patient_code)
        return Helper.successHandler(res, true, 410, {}, ErrUtil.GetERR('InvalidFormat'));

      let source = 'hong_duc';
      if (query.source)
        source = query.source

      let cond = { active: true, deleted: { $ne: true } };
      let condAutoPay = { is_active: true, source: source }
      switch (source) {
        case 'hong_duc':
          cond['his_profile.patient_code'] = params.patient_code

          break
        case 'drkhoa':
          cond['drkhoa.patient_code'] = params.patient_code
          break
      }
      let profiles = await ProfileModel.Model.find(cond)
      let profileIDs = [];
      profiles.forEach(i => profileIDs.push(i._id))
      condAutoPay['patient_code'] = { $in: profileIDs }
      let listConfigAuto = await autoPayConfigModel.find(condAutoPay);
      let account = null;
      if (listConfigAuto.length > 0)
        account = await AccountModel.findOne({ user: listConfigAuto[0].user_id })
      else if (profiles.length > 0)
        account = await AccountModel.findOne({ user: profiles[0].user })

      if (!account)
        return Helper.successHandler(res, false, 501, {}, ErrUtil.GetERR('AccountNotFound'))

      Helper.successHandler(res, true, 200, { balance: account.balance })
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'))
    }
  }
};

function successHandler(res, isSuccess, status, data, error) {
  console.log('isSuccess, status,have data, error', isSuccess, status, data ? true : false, error);
  console.log('data ', data);
  if (!res.headersSent)
    res.send({
      result: isSuccess.toString(),
      one_health_msg: data,
      error: error,
      status: status
    });
}

async function checkValidStatus(order, dataReq) {
  var isParaRegis = false;
  var primaryParaclinical = null;
  var invalidService = false;

  if (dataReq.order_status == 'registed' && order.order_status != 'registed') {
    order.paraclinicals = order ? order.paraclinicals || [] : [];
    if (order.paraclinicals && order.paraclinicals.length > 0) {
      invalidService = dataReq.paraclinicals.filter(item => order.paraclinicals.indexOf(item.service.mobile_id) == -1);
      console.log('invalidService  ', invalidService);
      order.paraclinicals = await ParaclinicalModel.Model.find({
        _id: { $in: order.paraclinicals }
      });
    }

    order.paraclinicals.forEach(paraclinical => {
      if (paraclinical.services && paraclinical.services.length > 0 && paraclinical.services[0].type == 'primary')
        primaryParaclinical = paraclinical;
    });

    if (dataReq.paraclinicals && dataReq.paraclinicals.length > 0)
      dataReq.paraclinicals.forEach(paraclinical => {
        if (paraclinical.status == 'registed') {
          if (primaryParaclinical && paraclinical.mobile_id == primaryParaclinical.services[0]._id)
            hasPrimaryService = true;
          isParaRegis = true;
        }
      });

    if (dataReq.order_status == 'registed') {
      console.log('test == ', isParaRegis, !invalidService || invalidService.length == 0);
      if (order.order_status == 'wait_regis' && isParaRegis && (!invalidService || invalidService.length == 0)) {
        console.log('succs');
        return 'update';
      }

      return false;
    }
  } else if (dataReq.order_status == 'cancel') {
    if (order.order_status == 'cancel' || order.order_status == 'refund') return 'show';

    if (dataReq.order_status == 'cancel') {
      if (order.order_status == 'wait_regis' || order.order_status == 'registed') {
        return 'update';
      }

      return false;
    }
  } else {
    return true;
  }

  return false;
}

async function createHisInvoice(
  code,
  amountOrigin,
  amountDiscount,
  amountTax,
  amountUnPay,
  amountPaid,
  amountTotal,
  orderId
) {
  var newHisInvoice = new HisInvoiceModel({
    code: code,
    amount_origin: amountOrigin,
    amount_tax: amountTax,
    amount_discount: amountDiscount,
    amount_unpay: amountUnPay,
    amount_total: amountTotal,
    amount_paid: amountPaid,
    order: orderId
  });

  var createdHisInvoice = await HisInvoiceModel.create(newHisInvoice);
  return createdHisInvoice;
}

async function UpdateOrderStatus(status, order, invoice, dataReq) {
  if (order && status == 'cancel') {
    var result = await CancelOrder(order, invoice);
    return result;
  }

  if (order && status == 'registed') {
    var result = await RegistedOrder(order, invoice, dataReq);
    return result;
  }

  return false;
}

async function CancelOrder(order, invoice) {
  try {
    var updatedOrder = await OrderModel.findOneAndUpdate(
      { _id: order._id },
      { $set: { order_status: 'cancel', cancel_by: 'his' } },
      { new: true }
    );
    console.log(updatedOrder);
    if (updatedOrder) {
      var updatedParaclinicals = await ParaclinicalModel.Model.update(
        { _id: { $in: updatedOrder.paraclinicals } },
        { $set: { paraclinical_status: 'cancel', cancel_by: 'his' } },
        { multi: true }
      );

      if (invoice.status == 'paid') {
        var newInvoice = new InvoiceModel.Model({
          user: invoice.user,
          creator: invoice.creator,
          payment: 'prepay',
          cashType: 'in',
          invoiceType: 'refund_service',
          order: order._id,
          service: order.service,
          invoiceRefund: invoice._id
        });
        newInvoice.invoice;
        newInvoice.originMoney = invoice.amount_paid;
        newInvoice['amount_unpay'] = invoice.amount_paid || 0;
        newInvoice['totalCredit'] = invoice.amount_paid;
        newInvoice.totalMoney = newInvoice.originCredit = invoice.amount_paid;
        console.log('newInvoice ', newInvoice);
        var refundInvoice = await InvoiceModel.Model.create(newInvoice);
        var updateIsRefund = await InvoiceModel.Model.update({ _id: invoice._id }, { isRefund: true });
        if (refundInvoice) {
          var result = await Transaction.PaymentInvoice(refundInvoice._id);
          var updatedOrderRefund = await OrderModel.findOneAndUpdate(
            { _id: order._id },
            { $set: { order_status: 'refund' } },
            { new: true }
          );
          if (updatedOrderRefund) {
            var updatedParaclinicalsRefund = await ParaclinicalModel.Model.update(
              { 'services._id': { $in: updatedOrder.paraclinicals } },
              { $set: { paraclinical_status: 'refund' } },
              { multi: true }
            );
          }
        }
      } else {
        console.log('invoiceId ', invoice._id);
        InvoiceModel.Model.update({ _id: invoice._id }, { $set: { status: 'cancel' } }).then(sucess => {
          return;
        });
      }
    } else {
      return false;
    }
  } catch (ex) {
    console.log(ex);
    return false;
  }

  return true;
}

async function RegistedOrder(order, invoice, data) {
  try {
    var paidAll = true;
    var regList = [];
    var cancelList = [];
    var updateOrderReg = { order_status: 'registed' };

    if (order.source) updateOrderReg.source = order.source;
    if (order.inv_partner) updateOrderReg.inv_partner = order.inv_partner;
    var updatedOrder = await OrderModel.findOneAndUpdate({ _id: order._id }, { $set: updateOrderReg }, { new: true });
    if (updatedOrder) {
      for (var i = 0; i < data.paraclinicals.length; i++) {
        var paraclinical = data.paraclinicals[i];
        if (paraclinical.status == 'registed') {
          if (updatedOrder.paraclinicals.indexOf(ObjectId(paraclinical.service.mobile_id)) > -1)
            regList.push(paraclinical.service.mobile_id);
          if (
            updatedOrder.paraclinicals &&
            updatedOrder.paraclinicals.length > 0 &&
            updatedOrder.paraclinicals.length == data.paraclinicals.length
          ) {
            if (updatedOrder.paraclinicals.indexOf(ObjectId(paraclinical.service.mobile_id)) == -1) paidAll = false;
          } else {
            paidAll = false;
          }
        } else {
          paidAll = false;
          if (updatedOrder.paraclinicals.indexOf(ObjectId(paraclinical.service.mobile_id)) > -1)
            cancelList.push(paraclinical.service.mobile_id);
        }
      }

      if (regList.length > 0)
        var updateRegParaclinicals = await ParaclinicalModel.Model.update(
          { _id: { $in: regList } },
          { $set: { paraclinical_status: 'registed' } },
          { multi: true }
        );
      if (cancelList.length > 0) {
        var updateCancelParaclinicals = await ParaclinicalModel.Model.update(
          { _id: { $in: cancelList } },
          { $set: { paraclinical_status: 'cancel', cancel_by: 'his' } },
          { multi: true }
        );
        var checkCancelAll = await ParaclinicalModel.Model.count({
          order: order._id,
          paraclinical_status: { $ne: 'cancel' }
        });
        if (checkCancelAll == 0) {
          var orderCancel = { order_status: 'cancel', status: 6 };
          if (order.source) orderCancel.source = order.source;
          var updateOrder = await OrderModel.update({ _id: order._id }, { $set: orderCancel });
        }
      }

      console.log('paidAll ', paidAll);
      if (paidAll) {
        if (invoice.status == 'new') {
          return true;
          // var result = await Transaction.PaymentInvoice(invoice._id);
          // if (result)
          //     var updateInvoiceItem = await InvoiceItemModel.Model.update({ _id: { $in: invoice.inv_items } }, { $set: { status: 'paid' } }, { multi: true })
        }
      } else {
        var listInvoiceInvoiceCancel = [];
        var listInvoiceInvoiceRegisted = [];
        if (order && order.categoryType == 'examination') {
          listInvoiceInvoiceCancel = await InvoiceItemModel.Model.find({
            invoice: invoice._id,
            paraclinical: { $in: cancelList }
          });
          listInvoiceInvoiceRegisted = await InvoiceItemModel.Model.find({
            invoice: invoice._id,
            paraclinical: { $in: regList }
          });
        } else if (order && order.categoryType == 'request_paraclinical') {
          listInvoiceInvoiceCancel = await InvoiceModel.Model.find({
            paraclinical: { $in: cancelList }
          });
          listInvoiceInvoiceRegisted = await InvoiceModel.Model.find({
            paraclinical: { $in: regList }
          });
        }

        listInvoiceInvoiceRegisted.forEach(invoiceItem => {
          amount_total += invoiceItem.amount_total;
        });

        if (invoice.status == 'new') {
          return true;

          // var updateNewInvoice = await InvoiceModel.Model.update({ _id: invoice._id }, {
          //     $set: {
          //         originCredit: amount_total,
          //         originMoney: amount_total,
          //         amount_unpay: amount_total,
          //         totalMoney: amount_total,
          //         totalCredit: amount_total
          //     }
          // })
          // if (updateNewInvoice) {
          //     var result = await Transaction.PaymentInvoice(invoice._id);
          //     // Update success
          //     InvoiceItemModel.Model.update({ invoice: invoice._id, paraclinical: { $in: regList } },
          //         {
          //             $set: { status: 'paid' }
          //         }, { multi: true }).then((success) => { return; })
          //     // Update cancel
          //     InvoiceItemModel.Model.update({ invoice: invoice._id, paraclinical: { $in: cancelList } },
          //         {
          //             $set: { status: 'cancel' }
          //         }, { multi: true }).then((success) => { return; })
          // }
        } else if (invoice.status == 'paid') {
          // Update cancel
          console.log('listInvoiceInvoiceCancel ', listInvoiceInvoiceCancel);
          if (order && order.categoryType == 'examination') {
            InvoiceItemModel.Model.update(
              { invoice: invoice._id, paraclinical: { $in: cancelList } },
              {
                $set: { status: 'cancel' }
              },
              { multi: true }
            ).then(success => {
              return;
            });

            for (var i = 0; i < listInvoiceInvoiceCancel.length; i++) {
              var invoiceItem = listInvoiceInvoiceCancel[i];
              var amount_total = invoiceItem.amount_total;
              var newRefund = new InvoiceModel.Model({
                user: invoice.user,
                creator: invoice.creator,
                order: invoice.order,
                originCredit: invoiceItem.amount_total,
                originMoney: invoiceItem.amount_total,
                totalCredit: invoiceItem.amount_total,
                totalMoney: invoiceItem.amount_total,
                amount_unpay: invoiceItem.amount_total,
                cashType: 'in',
                invoiceType: 'refund_paraclinical',
                paraclinical: invoiceItem.paraclinical
              });

              var createdInvoice = await InvoiceModel.Model.create(newRefund);
              if (createdInvoice) var result = await Transaction.PaymentInvoice(createdInvoice._id);
            }
          } else if (order && order.categoryType == 'request_paraclinical') {
            // InvoiceModel.Model.update({  paraclinical: { $in: cancelList } },
            //     {
            //         $set: { status: 'cancel' }
            //     }, { multi: true }).then((success) => { return; })

            for (var i = 0; i < listInvoiceInvoiceCancel.length; i++) {
              var invoiceItem = listInvoiceInvoiceCancel[i];
              var amount_total = invoiceItem.amount_total;
              var newRefund = new InvoiceModel.Model({
                user: invoice.user,
                creator: invoice.creator,
                order: invoice.order,
                originCredit: invoiceItem.totalCredit,
                originMoney: invoiceItem.totalCredit,
                totalCredit: invoiceItem.totalCredit,
                totalMoney: invoiceItem.totalCredit,
                amount_unpay: invoiceItem.amount_total,
                cashType: 'in',
                invoiceType: 'refund_paraclinical',
                paraclinical: invoiceItem.paraclinical
              });

              var createdInvoice = await InvoiceModel.Model.create(newRefund);
              if (createdInvoice) var result = await Transaction.PaymentInvoice(createdInvoice._id);
            }
          }
        }
      }
    } else {
      return false;
    }
  } catch (ex) {
    console.log(ex);
    return false;
  }

  return true;
}

async function isChangeOrderRegisted(order, dataReq) {
  if (dataReq.order_status == 'cancel' && (order.status == 'cancel' || order.order_status == 'refund')) {
    return { status: false, data: [] };
  }

  if (order.order_status == 'registed' && dataReq.order_status == 'registed') {
    var paraclinicals = await ParaclinicalModel.Model.find({
      _id: { $in: order.paraclinicals }
    });
    var change = { status: false, data: dataReq };
    if (paraclinicals.length != dataReq.paraclinicals.length) return (change = { status: true, data: dataReq });

    for (var i = dataReq.paraclinicals.length - 1; i >= 0; i--) {
      var reqParaclinical = dataReq.paraclinicals[i];
      if (reqParaclinical && order.paraclinicals.indexOf(reqParaclinical._id) > -1)
        var fillerArray = paraclinicals.filter(
          paraclinical => paraclinical.paraclinical_status == reqParaclinical.status
        );
      if (fillerArray && fillerArray.length > 0) dataReq.paraclinicals.splice(i, 1);
    }
  }

  return (change = { status: true, data: dataReq });
}

async function AutoCancelParaclinical(orderId) {
  console.log('Auto update');
  var paraclinicals = [];
  if (orderId)
    paraclinicals = await ParaclinicalModel.Model.find({
      categoryType: 'examination',
      paraclinical_status: 'wait_regis',
      order: orderId
    });
  else
    paraclinicals = await ParaclinicalModel.Model.find({
      categoryType: 'examination',
      paraclinical_status: 'wait_regis',
      order: { $ne: null }
    });
  if (paraclinicals && paraclinicals.length > 0) {
    for (var i = 0; i < paraclinicals.length; i++) {
      var paraclinical = paraclinicals[i];
      var order = await OrderModel.findOne({
        _id: paraclinical.order,
        $or: [{ order_status: 'registed' }, { order_status: 'done' }, { order_status: 'refund' }]
      });

      if (order) {
        var invoice = await InvoiceModel.Model.findOne({ _id: order.invoice });
        // Cancel Invoice Item
        if (invoice)
          var updateInvoiceItem = await InvoiceItemModel.Model.update(
            { _id: invoice.inv_items, status: 'unpay' },
            { stauts: 'cancel' },
            { multi: true }
          );
        // Cancel
        var paraclinical = await ParaclinicalModel.Model.findOne({
          _id: paraclinical._id,
          paraclinical_status: { $ne: 'cancel' }
        });
        if (paraclinical) {
          var update = await ParaclinicalModel.Model.update(
            { _id: paraclinical._id },
            { $set: { paraclinical_status: 'cancel', cancel_by: 'droh' } }
          );
          if (invoice && invoice.status == 'paid') {
            var invoiceItem = await InvoiceItemModel.Model.findOne({
              paraclinical: paraclinical._id
            });
            if (invoice.payment == 'prepay') {
              // Cancel and Refund
              if (invoiceItem) {
                var newRefund = new InvoiceModel.Model({
                  user: invoice.user,
                  creator: invoice.creator,
                  originCredit: invoiceItem.amount_total,
                  originMoney: invoiceItem.amount_total,
                  totalCredit: invoiceItem.amount_total,
                  totalMoney: invoiceItem.amount_total,
                  amount_unpay: invoiceItem.amount_total,
                  cashType: 'in',
                  invoiceType: 'refund_paraclinical',
                  paraclinical: invoiceItem.paraclinical
                });

                var createdInvoice = await InvoiceModel.Model.create(newRefund);
                if (createdInvoice) {
                  var result = await Transaction.PaymentInvoice(createdInvoice._id);
                  if (result)
                    var refund = await ParaclinicalModel.Model.update(
                      { _id: paraclinical._id },
                      { $set: { paraclinical_status: 'refund' } }
                    );
                }
              }
            } else {
              var amountOrigin = invoice.originCredit - invoiceItem.amount_origin;
              var amountDiscount = invoice.discountCredit - invoiceItem.amount_discount;
              var amountTotal = invoice.totalCredit - invoiceItem.amount_total;
              var updateInvoice = await InvoiceModel.Model.update(
                { _id: invoice._id },
                {
                  $set: {
                    originMoney: amountOrigin,
                    originCredit: amountOrigin,
                    discountCredit: amountDiscount,
                    discountMoney: amountDiscount,
                    totalCredit: amountTotal,
                    totalMoney: amountTotal
                  }
                }
              );
              console.log('updateInvoice ', updateInvoice);
            }
          }
        }
      }
    }
  }
}

async function SaveHisInvoice(order, data) {
  var hisInvoice = data.his_invoice;
  var newHisInvoice = new HisInvoiceModel({
    order: order._id,
    code: hisInvoice.code,
    amount_origin: hisInvoice.originMoney,
    amount_tax: hisInvoice.amount_tax,
    amount_discount: hisInvoice.amount_discount,
    amount_unpay: hisInvoice.amount_unpay,
    amount_paid: hisInvoice.amount_paid
  });

  var createdHisInvoice = await HisInvoiceModel.create(newHisInvoice);
  if (createdHisInvoice)
    var orderUpdate = await OrderModel.Model.update(
      { _id: order._id },
      { $addToSet: { his_invoice: createdHisInvoice._id } }
    );

  return true;
}

async function GetConclude(orderId) {
  // body = {
  // 	patient_code: '123456',
  // 	order_code: 'SV00001',
  // }
  // header = {
  //         'Authorization': 'Basic ZGV2OmNudHQyMDIw',
  //         'Content-Type': 'application/json',
  //         'appKey': '55abbe84f48701bc8b3873c72c804bac7a70b3ed2_2942_droh'
  //     }

  // uri: api/patient_info/exam_result
  // method: POST
  // {
  //     "success": true,
  //     "error": {
  //         "code": 200,
  //         "message": "Success"
  //     },
  //     "data": [
  //         {
  //             "patient_id": 123456,
  //             "content": "{\"tieu_su\":\"tieu su 10/10\"}",
  //             "doctor_id": 21063616,
  //             "type": "tieu_su",
  //             "medical_record_id": 44843745,
  //             "ticket_id": 44843744,
  //             "ticket_item_id": 0,
  //             "is_deleted": 0
  //         },
  //         {
  //             "patient_id": 123456,
  //             "content": "{\"chieu_cao\":\"165\",\"can_nang\":\"50\",\"bmi\":\"18,36\",\"mach\":\"10\",\"huyet_ap\":\"\",\"phan_loai\":\"1\"}",
  //             "doctor_id": 21063616,
  //             "type": "kham_tl",
  //             "medical_record_id": 44843745,
  //             "ticket_id": 44843744,
  //             "ticket_item_id": 0,
  //             "is_deleted": 0
  //         },
  //         {
  //             "patient_id": 123456,
  //             "content": "{\"tuan_hoan\":\"Test\",\"phan_loai_tuan_hoan\":\"1\",\"ho_hap\":\"asd\",\"phan_loai_ho_hap\":\"1\",\"tieu_hoa\":\"sad\",\"phan_loai_tieu_hoa\":\"1\",\"than_tiet_nieu\":\"sda\",\"phan_loai_than_tiet_nieu\":\"1\",\"co_xuong_khop\":\"sda\",\"phan_loai_co_xuong_khop\":\"1\",\"than_kinh\":\"asda\",\"phan_loai_than_kinh\":\"1\",\"tam_than\":\"adsad\",\"phan_loai_tam_than\":\"1\"}",
  //             "doctor_id": 21063616,
  //             "type": "kham_noi",
  //             "medical_record_id": 44843745,
  //             "ticket_id": 44843744,
  //             "ticket_item_id": 0,
  //             "is_deleted": 0
  //         },
  //         {
  //             "patient_id": 123456,
  //             "content": "{\"chan_doan\":\"afaas\",\"phan_loai\":\"1\"}",
  //             "doctor_id": 21063616,
  //             "type": "kham_ngoai",
  //             "medical_record_id": 44843745,
  //             "ticket_id": 44843744,
  //             "ticket_item_id": 0,
  //             "is_deleted": 0
  //         },
  //         {
  //             "patient_id": 123456,
  //             "content": "{\"chan_doan\":\"sada\",\"phan_loai\":\"1\"}",
  //             "doctor_id": 21063616,
  //             "type": "kham_san",
  //             "medical_record_id": 44843745,
  //             "ticket_id": 44843744,
  //             "ticket_item_id": 0,
  //             "is_deleted": 0
  //         },
  //         {
  //             "patient_id": 123456,
  //             "content": "{\"mp_khong_kinh\":\"10\",\"mt_khong_kinh\":\"10\",\"mp_co_kinh\":\"10\",\"mt_co_kinh\":\"10\",\"benh_ve_mat\":\"hskdh\",\"phan_loai\":\"1\"}",
  //             "doctor_id": 21063616,
  //             "type": "kham_mat",
  //             "medical_record_id": 44843745,
  //             "ticket_id": 44843744,
  //             "ticket_item_id": 0,
  //             "is_deleted": 0
  //         },
  //         {
  //             "patient_id": 123456,
  //             "content": "{\"trai_noi_thuong\":\"10\",\"trai_noi_tham\":\"10\",\"phai_noi_thuong\":\"10\",\"phai_noi_tham\":\"10\",\"benh_ve_tmh\":\"benh tmh\",\"phan_loai\":\"1\"}",
  //             "doctor_id": 21063616,
  //             "type": "kham_tmh",
  //             "medical_record_id": 44843745,
  //             "ticket_id": 44843744,
  //             "ticket_item_id": 0,
  //             "is_deleted": 0
  //         },
  //         {
  //             "patient_id": 123456,
  //             "content": "{\"ham_tren\":\"ham tren\",\"ham_duoi\":\"ham duoi\",\"benh_ve_rhm\":\"benh ve rhm\",\"phan_loai\":\"1\"}",
  //             "doctor_id": 21063616,
  //             "type": "kham_rhm",
  //             "medical_record_id": 44843745,
  //             "ticket_id": 44843744,
  //             "ticket_item_id": 0,
  //             "is_deleted": 0
  //         },
  //         {
  //             "patient_id": 123456,
  //             "content": "{\"chan_doan\":\"dsa\",\"phan_loai\":\"1\"}",
  //             "doctor_id": 21063616,
  //             "type": "kham_da_lieu",
  //             "medical_record_id": 44843745,
  //             "ticket_id": 44843744,
  //             "ticket_item_id": 0,
  //             "is_deleted": 0
  //         },
  //         {
  //             "patient_id": 123456,
  //             "content": "{\"ket_qua\":\"cls kq update\",\"danh_gia\":\"cls danh gia\"}",
  //             "doctor_id": 21063616,
  //             "type": "can_lam_san",
  //             "medical_record_id": 44843745,
  //             "ticket_id": 44843744,
  //             "ticket_item_id": 0,
  //             "is_deleted": 0
  //         },
  //         {
  //             "patient_id": 123456,
  //             "content": "{\"phan_loai\":\"1\",\"benh_tat\":\"benh tat upda 1\"}",
  //             "doctor_id": 21063616,
  //             "type": "ket_luan",
  //             "medical_record_id": 44843745,
  //             "ticket_id": 44843744,
  //             "ticket_item_id": 0,
  //             "is_deleted": 0
  //         }
  //     ]
  // }
  var order = await OrderModel.findOne({ _id: orderId });
  var profile = await ProfileModel.Model.findOne({ _id: order.profile });
  if (!order) return false;
  var serverHis = Constant.HIS_DEV;
  if (Constant.ENV != 'dev') serverHis = Constant.HIS_LIVE;
  var route = Constant.HIS_GET_CONCLUDE;
  var headers = {
    Authorization: 'Basic ' + Constant.HIS_AUTH,
    appKey: Constant.HIS_TOKEN,
    'content-Type': 'application/json'
  };
  var dataReq = {
    patient_code: profile.his_profile.patient_code, // '123456'//TEST cal 123456 order.code,
    order_code: order.code
  };

  var result = await Helper.RequestPromise({
    url: serverHis + route,
    method: 'POST',
    body: dataReq,
    headers: headers,
    json: true
  });

  if (!result || !result.success) {
    console.log('resp == ', result);
    return false;
  }

  var data = result.data;
  return data;
}

async function UpdateConcludeParaclinical(orderId, data) {
  var paraclinicals = await ParaclinicalModel.Model.find({ order: orderId });
  var listIdConclude = [];
  paraclinicals.forEach(item => {
    if (item.services && item.services.length > 0 && item.services[0].item_type == 'consultation') {
      listIdConclude.push(item._id);
    }
  });

  listIdConclude.forEach(serviceId => {
    ParaclinicalModel.Model.update(
      { 'services._id': serviceId },
      {
        $set: {
          status: 5,
          'services.$.status_his': 'complete',
          'services.$.his_conclude': {
            data: data,
            report: {
              url: 'paraclinical/his/conclude/' + serviceId
            }
          }
        }
      }
    ).then(suc => {
      console.log('suc =', suc);
    });
  });

  return true;
}

function GetConcludeSchedule() {
  return new Promise(async (resolve, reject) => {
    try {
      var passDay = moment.duration(-7, 'days');
      var sevenDayBefore = new Date(passDay);
      var paraclinicals = await ParaclinicalModel.Model.find({
        $or: [{ paraclinical_status: { $eq: 'registed' } }, { paraclinical_status: { $eq: 'done' } }],
        created_time: { $gte: sevenDayBefore },
        'services.item_type': 'consultation',
        order: { $ne: null }
      });

      paraclinicals.forEach(async para => {
        if (para.order) {
          var order = await OrderModel.findOne({ _id: para.order });
          if (order && !order.close && order.his_service_pack_code && order.his_service_pack_code.trim() != '') {
            // Request HIS
            var route = '/his_api/v1/patient_order/:code/conclude';
            var dataToken = TokenSecure.CreateHisToken();
            var his_token = `${dataToken.token}[$]${dataToken.time}`;
            var headers = {
              his_token: his_token
            };

            var result = await Helper.RequestPromise({
              url: Config.url_server + route.replace(':code', order.code),
              method: 'PUT',
              headers: headers,
              body: {
                one_health_msg: {}
              },
              json: true
            });

            console.log('result ', result);
          }
        }
      });

      resolve(true);
    } catch (ex) {
      reject(ex);
    }
  });
}

setInterval(async () => {
  // 30 min test
  // Just call when is master
  console.log('global.isMaster = ', global.isMaster);
  if (global.isMaster)
    GetConcludeSchedule().then(suc => {
      console.log(suc);
    });
}, 1000 * 60 * 1000);

// Set Default Cancel paraclinical 3 days
setInterval(async () => {
  //    var update = await AutoCancelParaclinical()
}, 3 * 24 * 60 * 60 * 1000);
