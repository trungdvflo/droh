/**
 * @author phamhphu
 * @since 2019/04
 * @name PrescriptionController
 * @version 2.0
 *  */
var Helper = require('../../helper/helper');
const mongoose = require('mongoose');
const path = require('path');
const presModel = require('../../models/sale_prescription').Model;
const ErrUtil = require('../../error_code');
const provinceModel = require('../../models/province');
const districtModel = require('../../models/district');
const wardModel = require('../../models/ward');
const ImageService = require('../services/ImageService');
const ImageModel = require('../models/Image');
const ConstPres = require('../presc.const');
const ConstApp = require('../../config/config.json');
const userModel = require('../../models/user');
const FirebaseModel = require('../../models/firebase_token');
const PushNotification = require('../../helper/push_notification');
const OrderModel = require('../../models/order');
const InvoiceModel = require('../../models/invoice');
const AccountModel = require('../../models/account');
const Transaction = require('../../helper/transaction');
const constantConfig = require('../../contants');
const request = require('request');

function cashInOutPromise(accountId, cashData, type, transId) {
  return new Promise((resolve, reject) => {
    return Transaction.CashInOut(accountId, cashData, type, transId, 1, function(err, result) {
      if (err) {
        return reject(err);
      }
      resolve(result);
    });
  });
}

function getOHCodePromise(col_name, seq, code) {
  const OHCardHelper = require('../../helper/oh_card');
  return new Promise((resolve, reject) => {
    return OHCardHelper.GenCodeBySeq(col_name, seq, code, (err, rs) => {
      if (err) {
        return reject(err);
      }
      resolve(rs);
    });
  });
}

async function SendNoti(userId, dataSendNoti) {
  try {
    const firebaseToken = await FirebaseModel.Model.findOne({
      user: userId
    });
    if (!firebaseToken) {
      throw new Error('firebaseToken is not found !');
    }
    const dataSend = {
      ...dataSendNoti,
      os: firebaseToken.os
    };
    // console.log("dataSend", dataSend);
    return await PushNotification.SendNotificationWithPromise(dataSend, firebaseToken.token);
  } catch (error) {
    console.error('[SendNoti3]', error);
    throw new Error(error);
  }
}

function GenNotiData(presStatusNew, presID) {
  let data = {
    type: 700,
    title: 'Bán thuốc qua toa',
    body: '',
    extra: {
      presID
    }
  };
  if (presStatusNew === 'draft') {
    data.body = 'Đặt hàng toa thuốc thành công !';
  } else if (presStatusNew === 'wait_confirm') {
    data.body = 'Toa thuốc đang đợi bạn xác nhận !';
  } else if (presStatusNew === 'confirmed') {
    data.body = 'Xác nhận toa thuốc thành công !';
  } else if (presStatusNew === 'delivery') {
    data.body = 'Toa thuốc đang được giao đến bạn !';
  } else if (presStatusNew === 'done') {
    data.body = 'Toa thuốc đã giao thành công !';
  } else if (presStatusNew === 'cancel') {
    data.body = 'Toa thuốc đã được huỷ !';
  }
  return data;
}

async function checkPresAndConfirm(presId, patientId, paymentType, confirmBy = 'user', updateBy = null) {
  try {
    return await presModel.findOneAndUpdate(
      {
        _id: presId,
        patient: patientId
      },
      {
        $set: {
          paymentType,
          pres_status_new: 'confirmed',
          confirmBy,
          updateBy
        }
      },
      {
        new: true
      }
    );
  } catch (error) {
    throw new Error('[checkPresAndConfirm]' + error);
  }
}

async function checkOrderNotPaidExist(salePresId, paymentType) {
  try {
    return await OrderModel.Model.findOne({
      sale_prescription: salePresId,
      payment_type: paymentType === 'prepay' ? 2 : 1,
      status: {
        $nin: [3, 4, 5]
      },
      order_status: {
        $nin: ['done', 'cancel', 'refund']
      }
    });
  } catch (error) {
    throw new Error('[checkOrderExist]' + error);
  }
}

async function updateInvoice(orderId, salePresid) {
  try {
    return await InvoiceModel.Model.findOneAndUpdate(
      {
        order: orderId
      },
      {
        $set: {
          sale_prescription: salePresid
        }
      },
      {
        new: true
      }
    );
  } catch (error) {
    throw new Error('[updateInvoice]' + error);
  }
}

async function updateOrderAndInvoice(salePresId, orderId, invoiceId) {
  try {
    return await presModel.findByIdAndUpdate(
      salePresId,
      {
        $set: {
          invoice: invoiceId,
          order: orderId
        }
      },
      {
        new: true
      }
    );
  } catch (error) {
    throw new Error('[updateOrderAndInvoice]' + error);
  }
}

async function cancelInvoiceAndOrder(salePresId) {
  try {
    const cancelOrderPromise = OrderModel.Model.findOneAndUpdate(
      {
        sale_prescription: salePresId
      },
      {
        $set: {
          status: 3,
          order_status: 'cancel'
        }
      }
    );
    const cancelInvoicePromise = InvoiceModel.Model.findOneAndUpdate(
      {
        sale_prescription: salePresId
      },
      {
        $set: {
          status: 'cancel'
        }
      }
    );
    return await Promise.all([cancelOrderPromise, cancelInvoicePromise]);
  } catch (error) {
    throw new Error('[cancelInvoiceAndOrder]' + error);
  }
}

const payForPrescription = async (presId, ownerUserId, paymentType, confirmBy = 'user', updateBy = null) => {
  try {
    const patientInfo = await userModel.Model.findById(ownerUserId).select({
      _id: 1,
      username: 1,
      last_name: 1,
      first_name: 1
    });
    if (!patientInfo) {
      throw new Error('Không tìm thấy ID bệnh nhân !');
    }
    const orderIsExist = await checkOrderNotPaidExist(presId, paymentType);
    if (!orderIsExist) {
      const presInfo = await checkPresAndConfirm(presId, ownerUserId, paymentType, confirmBy, updateBy);
      if (!presInfo) {
        throw new Error('Không tìm thấy đơn thuốc !');
      }
      let provinceId = presInfo.delivery_info.province[0].province_id;
      let districtId = presInfo.delivery_info.district[0].district_id;
      let wardId = presInfo.delivery_info.ward[0].ward_id;
      const codeInfo = await getOHCodePromise('order', 'seq', 'SV-');
      let credit = presInfo.originAmount;
      let discount = 0;
      let total_money = presInfo.totalAmount - Math.round(presInfo.totalAmount * discount);
      let delivery_fee = presInfo.shipPrice || 0;
      let total_credit = credit - Math.round(credit * discount) + delivery_fee;
      const newOrderData = {
        categoryType: 'sale_prescription',
        sale_prescription: presId,
        user: presInfo.patient,
        code: codeInfo.code,
        seq: codeInfo.seq,
        amount: presInfo.totalAmount,
        payment_type: paymentType === 'prepay' ? 2 : 1,
        credit,
        discount,
        total_money,
        total_credit,
        first_name: patientInfo.first_name || '',
        last_name: patientInfo.last_name || '',
        phone: patientInfo.username || '',
        location: {
          address: presInfo.subAddress || '',
          province: provinceId,
          district: districtId,
          ward: wardId
        },
        order_status: 'registed',
        status: 2
      };
      if (paymentType === 'prepay') {
        const accountInfo = await AccountModel.Model.findOne({
          user: patientInfo._id
        }).select({
          _id: 1,
          balance: 1
        });
        if (!accountInfo || accountInfo.balance < total_credit) {
          throw new Error('Tài khoản không đủ để thanh toán');
        }
      }
      const newOrderInfo = await OrderModel.Model.create(newOrderData);
      const invoiceInfo = await updateInvoice(newOrderInfo._doc._id, presId);
      const finalResult = await updateOrderAndInvoice(presId, newOrderInfo._doc._id, invoiceInfo._doc._id);
      return finalResult;
    } else if (orderIsExist && orderIsExist.payment_type === 2 && paymentType === 'prepay') {
      throw new Error('Hoá đơn đã tồn tại nhưng chưa được thanh toán !!!');
    } else if (orderIsExist && orderIsExist.payment_type === 1 && paymentType === 'postpaid') {
      const presInfo = await presModel.findById(presId);
      if (!presInfo) {
        throw new Error('Không tìm thấy đơn thuốc !');
      }
      let credit = presInfo.totalAmount;
      let discount = 0;
      let total_money = presInfo.totalAmount - Math.round(presInfo.totalAmount * discount);
      let total_credit = credit - Math.round(credit * discount);
      const promiseArr = [];
      const updateOrder = OrderModel.Model.findByIdAndUpdate(orderIsExist._id, {
        $set: {
          amount: presInfo.totalAmount,
          credit,
          discount,
          total_money,
          total_credit
        }
      });
      const updateInvoice = InvoiceModel.Model.findByIdAndUpdate(presInfo.invoice, {
        $set: {
          originMoney: presInfo.totalAmount,
          originCredit: presInfo.totalAmount,
          discountCredit: discount || 0,
          discountMoney: discount || 0,
          totalCredit: total_credit,
          totalMoney: total_credit
        }
      });
      promiseArr.push(updateOrder);
      promiseArr.push(updateInvoice);
      await Promise.all(promiseArr);
      return presInfo;
    } else {
      throw new Error('Hình thức thanh toán không trùng khớp !!!');
    }
  } catch (error) {
    console.error(error);
    throw new Error(error.message);
  }
};

module.exports = {
  Create: async function(req, res, next) {
    try {
      let user = req.user;
      let files = req.files;
      let { note, address, info, addressId, drugList, latlng } = req.query;
      console.log('query == ', req.query);
      drugList = drugList ? JSON.parse(drugList) : [];
      latlng = latlng ? JSON.parse(latlng) : null;
      if (!latlng) {
        return Helper.successHandler(res, false, 500, 'Không xác định được toạ độ giao hàng');
      }
      // let pres = {
      //   note: note,
      //   address: address,
      //   info: info ? JSON.parse(info) : {},
      //   buyer: req.user._id,
      //   addressId: addressId
      // };
      // Get address info
      var deleveryInfo = await GetAddressInfo(addressId);
      // let newPres = new presModel({
      //   patient: user._id,
      //   note,
      //   subAddress: address,
      //   status: 0,
      //   category: 'drug_store',
      //   info: {
      //     name: user.last_name + ' ' + user.first_name
      //   },
      //   pres_status_new: 'new',
      //   delivery_info: deleveryInfo,
      //   coordinate: {
      //     lat: latlng.lat,
      //     long: latlng.lng
      //   },
      //   textDrugs: drugList
      // });
      const newPres = {
        patient: user._id,
        note,
        subAddress: address,
        status: 0,
        category: 'drug_store',
        info: {
          name: user.last_name + ' ' + user.first_name
        },
        pres_status_new: 'new',
        delivery_info: deleveryInfo,
        coordinate: {
          lat: latlng.lat,
          long: latlng.lng
        },
        textDrugs: drugList
      };

      const createPres = await presModel.create(newPres);
      // Success add image
      // console.log('files', files);
      if (files) {
        let dataFiles = await ImageService.ReadSizeImages(files, user);
        const imagePromises = [];
        for (var i = 0; i < dataFiles.length; i++) {
          let img = dataFiles[i];
          img.sale_prescription = createPres._id;
          img.physi = path.join(ConstPres.PATH_IMG, img.path);
          img.url = path.join('/api/prescription/image/', img.path);
          img.newType = 'sale_prescription';
          img.type = 9;
          imagePromises.push(ImageModel.create(img));
          // await ImageModel.create(img);
        }
        await Promise.all(imagePromises);
      }

      Helper.successHandler(res, true, 200, createPres);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  List: async function(req, res, next) {
    try {
      let query = req.query || {};
      let opts = Helper.DefaultListOption(query);
      let condition = {
        code: {
          $ne: null
        },
        category: 'drug_store',
        deleted: {
          $ne: true
        }
      };
      let resp = {
        list: [],
        count: 0
      };
      console.log('opts', opts);
      if (opts.pres_status_new) condition['pres_status_new'] = opts.pres_status_new;

      if (opts.username) {
        var userFind = await userModel.Model.find(
          {
            username: {
              $regex: opts.username
            }
          },
          {
            _id: 1,
            username: 1
          }
        );
        console.log('userFind', userFind);
        if (!userFind) return resp;
        else
          condition['patient'] = {
            $in: [...userFind].map(item => item._id)
          };
      }

      if (opts.pres_code) condition['code'] = opts.pres_code.toUpperCase();

      if (query.from) {
        if (!condition['$and']) condition['$and'] = [];

        condition['$and'].push({
          created_time: {
            $gte: new Date(query.from)
          }
        });
      }

      if (query.to) {
        if (!condition['$and']) condition['$and'] = [];

        condition['$and'].push({
          created_time: {
            $lte: new Date(query.to)
          }
        });
      }

      if (query.export && query.export === 'excel') {
        let result = await presModel
          .aggregate()
          .match(condition)
          .lookup({
            from: 'users',
            localField: 'patient',
            foreignField: '_id',
            as: 'patient'
          })
          .unwind({
            path: '$patient',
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
          .project({
            _id: 1,
            code: 1,
            created_time: 1,
            delivery_info: 1,
            info: 1,
            status: 1,
            pres_status_new: 1,
            'patient.username': 1,
            'patient.last_name': 1,
            'patient.first_name': 1,
            his_order_info: 1,
            shipPrice: 1,
            originAmount: 1,
            totalAmount: 1,
            invoice: 1
          });
        if (result && result.length) {
          result.forEach(item => {
            item.patient.name = item.patient.last_name + ' ' + item.patient.first_name;
          });
        }
        // console.log("excel result", JSON.stringify(result, null, 2));
        res.setHeader('Content-Type', 'application/vnd.ms-excel');
        res.setHeader('Content-disposition', 'attachment; filename=ban_thuoc_qua_toa.xls');
        return request({
          url: constantConfig.SERVER_REPORT + '/excel',
          method: 'POST',
          body: {
            template: 'sale_prescription',
            data: {
              from: query.from || '',
              to: query.to || '',
              list: result
            }
          },
          timeout: 240000,
          json: true
        }).pipe(res);
      }

      // console.log('condition', JSON.stringify(condition));
      const aggregateCond = [
        {
          $match: condition
        },
        {
          $sort: opts.sort
        },
        {
          $skip: opts.skip
        },
        {
          $limit: opts.limit
        },
        {
          $lookup: {
            from: 'users',
            localField: 'patient',
            foreignField: '_id',
            as: 'patient'
          }
        },
        {
          $unwind: {
            path: '$patient',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $project: {
            _id: 1,
            code: 1,
            created_time: 1,
            delivery_info: 1,
            info: 1,
            status: 1,
            pres_status_new: 1,
            'patient.username': 1,
            'patient.last_name': 1,
            'patient.first_name': 1,
            'patient.name': { $concat: ['$patient.last_name', ' ', '$patient.first_name'] },
            his_order_info: 1,
            shipPrice: 1
          }
        },
        { $match: { patient: { $ne: null } } }
      ];
      // console.log('aggregateCond', JSON.stringify(aggregateCond));
      const promiseArr = [];
      const resultPromise = presModel.aggregate(aggregateCond);
      const countPromise = presModel.count(condition);
      promiseArr.push(resultPromise);
      promiseArr.push(countPromise);
      const [result, count] = await Promise.all(promiseArr);
      // if (result && result.length) {
      //   result.forEach(item => {
      //     item.patient.name = item.patient.last_name + ' ' + item.patient.first_name;
      //   });
      // }
      resp.list = result;
      resp.count = count;

      return Helper.successHandler(res, true, 200, resp);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  OwnerList: async function(req, res, next) {
    try {
      let query = req.query || {};
      const user = req.user;
      let opts = Helper.DefaultListOption(query);
      let condition = {
        patient: user._id,
        code: {
          $ne: null
        },
        category: 'drug_store',
        deleted: {
          $ne: true
        }
      };
      let resp = {
        list: [],
        count: 0
      };
      // console.log('opts', opts);
      if (opts.pres_status_new) condition['pres_status_new'] = opts.pres_status_new;

      if (opts.username) {
        var userFind = await userModel.Model.find(
          {
            username: {
              $regex: opts.username
            }
          },
          {
            _id: 1,
            username: 1
          }
        );
        console.log('userFind', userFind);
        if (!userFind) return resp;
        else
          condition['patient'] = {
            $in: [...userFind].map(item => item._id)
          };
      }

      if (opts.pres_code) condition['code'] = opts.pres_code.toUpperCase();

      if (query.from) {
        if (!condition['$and']) condition['$and'] = [];

        condition['$and'].push({
          created_time: {
            $gte: new Date(query.from)
          }
        });
      }

      if (query.to) {
        if (!condition['$and']) condition['$and'] = [];

        condition['$and'].push({
          created_time: {
            $lte: new Date(query.to)
          }
        });
      }
      const aggreCond = [
        {
          $match: condition
        },
        {
          $sort: opts.sort
        },
        {
          $skip: opts.skip
        },
        {
          $limit: opts.limit
        },
        {
          $lookup: {
            from: 'users',
            localField: 'patient',
            foreignField: '_id',
            as: 'patient'
          }
        },
        {
          $unwind: {
            path: '$patient',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $project: {
            _id: 1,
            code: 1,
            created_time: 1,
            delivery_info: 1,
            info: 1,
            status: 1,
            pres_status_new: 1,
            'patient.username': 1,
            'patient.last_name': 1,
            'patient.first_name': 1,
            'patient.name': { $concat: ['$patient.last_name', ' ', '$patient.first_name'] },
            shipPrice: 1
          }
        }
      ];
      const resultPromise = presModel.aggregate(aggreCond);
      const countPromise = presModel.count(condition);
      const [result, count] = await Promise.all([resultPromise, countPromise]);

      resp.list = result;
      resp.count = count;

      return Helper.successHandler(res, true, 200, resp);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  Detail: async function(req, res, next) {
    try {
      var user = req.user;
      var params = req.params;
      if (!params.id) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'vi'));

      const aggregateCond = [
        {
          $match: { _id: mongoose.Types.ObjectId(params.id) }
        },
        {
          $lookup: {
            from: 'images',
            localField: '_id',
            foreignField: 'sale_prescription',
            as: 'images'
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'patient',
            foreignField: '_id',
            as: 'patient'
          }
        },
        {
          $unwind: {
            path: '$patient',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $lookup: {
            from: 'invoices',
            localField: '_id',
            foreignField: 'sale_prescription',
            as: 'invoice'
          }
        },
        {
          $unwind: {
            path: '$invoice',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $project: {
            _id: 1,
            delivery_info: 1,
            pres_status_new: 1,
            code: 1,
            info: 1,
            status: 1,
            'images.url': 1,
            'patient._id': 1,
            'patient.username': 1,
            'patient.first_name': 1,
            'patient.last_name': 1,
            created_time: 1,
            prescription: 1,
            shippingAddress: 1,
            totalAmount: 1,
            invoiceCode: '$invoice.code',
            invoiceId: '$invoice._id',
            paymentType: 1,
            note: 1,
            orderId: '$order',
            address: '$subAddress',
            coordinate: 1,
            textDrugs: 1,
            drugStoreInfo: 1,
            originAmount: 1,
            totalAmount: 1,
            his_order_info: 1,
            shipPrice: 1
          }
        }
      ];
      let result = await presModel.aggregate(aggregateCond);

      if (result && result.length > 0) {
        result.forEach(item => {
          if (item.images && item.images.length > 0) {
            item.images.forEach(img => {
              // img.url =
              //   ConstApp.url_server + img.url + "?oh_token=" + user.token;
              img.url = ConstApp.url_server + img.url;
            });
          }
        });

        result = result[0];
      }

      Helper.successHandler(res, true, 200, result);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  UpdatePres: async (req, res, next) => {
    try {
      const id = req.params.id;
      const user = req.user;
      let bodyData = req.body.one_health_msg || {};
      bodyData['updateBy'] = user._id;
      // console.log('bodyData', bodyData);
      const presInfo = await presModel.findById(id);
      const canUpdate =
        presInfo._doc.hasOwnProperty('paymentType') &&
        presInfo._doc.hasOwnProperty('invoice') &&
        presInfo._doc.hasOwnProperty('order') &&
        presInfo._doc.pres_status_new === 'confirmed' &&
        bodyData.hasOwnProperty('originAmount') &&
        bodyData.hasOwnProperty('shipPrice') &&
        bodyData.hasOwnProperty('totalAmount');
      if (canUpdate) {
        const updatePromises = [];
        const dataNoti = {
          type: 700,
          title: 'Bán thuốc qua toa',
          body: 'Danh sách thuốc đã được cập nhật',
          extra: {
            presID: id
          }
        };
        bodyData.pres_status_new = 'confirmed';
        const updatePres = presModel.findByIdAndUpdate(
          id,
          {
            $set: bodyData
          },
          {
            runValidators: true,
            new: true
          }
        );
        const updateOrder = OrderModel.Model.findByIdAndUpdate(presInfo.order, {
          $set: {
            amount: bodyData.totalAmount,
            credit: bodyData.originAmount,
            total_money: bodyData.totalAmount,
            total_credit: bodyData.totalAmount
          }
        });
        const updateInvoice = InvoiceModel.Model.findByIdAndUpdate(presInfo.invoice, {
          $set: {
            amount_paid: bodyData.totalAmount,
            totalMoney: bodyData.totalAmount,
            originMoney: bodyData.totalAmount,
            totalCredit: bodyData.totalAmount,
            originCredit: bodyData.totalAmount
          }
        });
        const sendNoti = SendNoti(presInfo.patient, dataNoti);
        updatePromises.push(updatePres);
        updatePromises.push(updateOrder);
        updatePromises.push(updateInvoice);
        updatePromises.push(sendNoti);
        const [updateStatus, _1, _2, _3] = await Promise.all(updatePromises);
        return Helper.ResponseFormat(res, true, updateStatus);
      } else if (['postpaid', 'prepay'].includes(bodyData.paymentType)) {
        let payPromise;
        if (bodyData.byUser) {
          payPromise = payForPrescription(id, user._id, bodyData.paymentType, 'user', user._id);
        } else if (bodyData.ownerUserId) {
          payPromise = payForPrescription(id, bodyData.ownerUserId, bodyData.paymentType, 'admin', user._id);
        }
        const promiseArr = [];
        promiseArr.push(payPromise);
        if (presInfo) {
          const dataSendNoti = GenNotiData(bodyData.pres_status_new, id);
          const sendNoti = SendNoti(presInfo.patient, dataSendNoti);
          promiseArr.push(sendNoti);
        }
        const [finalResult] = await Promise.all(promiseArr);
        return Helper.ResponseFormat(res, true, finalResult);
      } else {
        if (!presInfo) {
          return Helper.ResponseFormat(res, false, {}, 'Không tìm thấy toa thuốc !');
        }
        const updateStatus = await presModel.findByIdAndUpdate(
          id,
          {
            $set: bodyData
          },
          {
            runValidators: true,
            new: true
          }
        );
        const newStatus = bodyData.pres_status_new || null;
        const oldStatus = presInfo.pres_status_new;
        if (newStatus && oldStatus !== 'new') {
          const dataSendNoti = GenNotiData(bodyData.pres_status_new, id);
          await SendNoti(updateStatus.patient, dataSendNoti);
          if (newStatus === 'cancel') {
            await cancelInvoiceAndOrder(id);
            // if (updateStatus.paymentType === 'prepay' && !bodyData.paymentType) {
            //   await presModel.findByIdAndUpdate(id, {
            //     $set: {
            //       pres_status_new: 'cancel',
            //       status: 6
            //     }
            //   });
            // }
          }
        }
        return Helper.ResponseFormat(res, true, updateStatus);
        // if (presInfo.paymentType === 'postpaid') {
        //   const updateStatus = await presModel.findByIdAndUpdate(
        //     id, {
        //       $set: bodyData
        //     }, {
        //       runValidators: true,
        //       new: true
        //     }
        //   );
        //   if (bodyData.pres_status_new) {
        //     const dataSendNoti = GenNotiData(bodyData.pres_status_new, id);
        //     await SendNoti(
        //       updateStatus.patient,
        //       dataSendNoti
        //     );
        //   }
        //   return Helper.ResponseFormat(res, true, updateStatus);
        // } else {

        // if (bodyData.pres_status_new === 'cancel' && updateStatus.paymentType === 'prepay' && !bodyData.paymentType) {
        //   await presModel.findByIdAndUpdate(id, {
        //     $set: {
        //       pres_status_new: 'refund',
        //       status: 7
        //     }
        //   })
        // }
        // }
      }
    } catch (error) {
      console.error(error);
      return Helper.ResponseFormat(res, false, {}, error.message);
    }
  }
};

async function GetAddressInfo(addressStr) {
  try {
    // Ext {\"wardId\":\"7012703.0\",\"districtId\":\"70127.0\",\"provinceId\":\"701.0\"}
    const addrInfo = JSON.parse(addressStr);
    const promiseArr = [
      provinceModel.FindOneByIdWithPromise(addrInfo.provinceId),
      districtModel.FindOneByIdWithPromise(addrInfo.districtId),
      wardModel.FindOneByIdWithPromise(addrInfo.wardId)
    ];
    const [province, district, ward] = await Promise.all(promiseArr);

    if (province && district && ward)
      return {
        province: province,
        district: district,
        ward: ward
      };

    console.log('province,district,ward =', province, district, ward);

    return false;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}
