/**
 * @author phamhien
 * @since 2018/11
 * @name PrescriptionService
 * @version 1.0
 *  */
const Prescription = require("../models/Prescription_new");
const Config = require("../../config/config.json");
var Image_URL = `${Config.url_server}/api/prescription/image/`;
const Q = require("q");
const Image = require("../models/ImagePres");
const mongoose = require("mongoose");
const PushNoti = require("../../helper/push_notification");
const Invoice = require("../../schema/invoice");
const PaymentHisSchema = require("../../schema/payment_his");
const InvoiceModel = mongoose.model("invoices", Invoice);
const PyamentHisModel = mongoose.model("payment_his", PaymentHisSchema);

const InvoiceService = require("../../service/invoice.js");
const request = require("request");
const PrescriptionService = {
  add: async obj => {
    console.log("========== PrescriptionService.add, obj ======== ");
    console.log(obj);
    if (obj._id) {
      let success = await Prescription.update(
        {
          _id: obj._id
        },
        { $set: obj }
      );
      let currentUser = obj.currentUser;
      let body = {
        title: "Đơn hàng đã được xử lý",
        body: `Toa thuốc của bạn đã được xử lý. Vui lòng xác nhận`,
        type: 700,
        extra: { id: obj._id }
      };

      PushNoti.UseNotificationOnSocial(
        currentUser.token,
        obj.buyer,
        body,
        "default",
        function(error, success) {
          console.log("UseNotificationOnSocial");
        }
      );
      return success;
    }
    return await Prescription.create(obj);
  },
  get: async (query, limit, sort, page) => {
    console.log(
      "========== PrescriptionService.get, query, limit, sort,page ======== "
    );
    console.log(query, limit, sort, page);
    limit = parseInt(limit) || 20;
    page = parseInt(page) || 1;
    skip = (page - 1) * limit;
    sort = sort || { createdAt: -1 };
    let result = await Prescription.aggregate()
      .match(query)
      .lookup({
        from: "users",
        localField: "buyer",
        foreignField: "_id",
        as: "buyer"
      })
      .unwind({ path: "$buyer", preserveNullAndEmptyArrays: true })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .project({
        "buyer.token": 0,
        "buyer.password": 0
      });

    let promise = [];
    let defered = Q.defer();
    let data = JSON.parse(JSON.stringify(result));
    data.forEach(element => {
      promise.push(
        Image.find({
          prescription: element._id
        }).then(function(imgs) {
          console.log("heeeeee", imgs);
          if (imgs) {
            element.images = [];
            imgs.forEach(i => {
              element.images.push(Image_URL + i.path);
            });
          }
        })
      );
    });
    Q.all(promise).then(function(done) {
      defered.resolve(data);
    });
    return defered.promise;
  },
  edit: async (conditions, update) => {
    return await Prescription.findOneAndUpdate(
      conditions,
      { $set: update },
      { new: true }
    );
  },
  getLists: async (query, limit, page, sort) => {
    limit = parseInt(limit) || 20;
    page = parseInt(page) || 1;
    skip = (page - 1) * limit;
    sort = sort || { createdAt: -1 };
    let totals = await Prescription.count(query);
    let data = await Prescription.aggregate()
      .match(query)
      .lookup({
        from: "users",
        localField: "buyer",
        foreignField: "_id",
        as: "buyer"
      })
      .unwind({ path: "$buyer", preserveNullAndEmptyArrays: true })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .project({
        "buyer.token": 0,
        "buyer.password": 0
      });
    return {
      totals,
      limit,
      page,
      data
    };
  },
  confirm: async data => {
    //["prepay", "postpaid"]
    let confirmed = await Prescription.findOneAndUpdate(
      { _id: mongoose.Types.ObjectId(data.id) },
      {
        $set: {
          status: "CONFIRMED",
          payment: data.payment
        }
      },
      {
        new: true
      }
    );
    if (confirmed && confirmed.status == "CONFIRMED") {
      let presConfirmed = await Prescription.findOne({
        _id: mongoose.Types.ObjectId(data.id)
      });
      let invoice = {
        creator: presConfirmed.buyer,
        user: presConfirmed.buyer,
        invoiceType: "prescription",
        prescription_new: presConfirmed._id,
        payment: presConfirmed.payment,
        cashType: "out",
        status: "new",
        totalMoney: presConfirmed.amount,
        originMoney: presConfirmed.amount,
        originCredit: presConfirmed.amount,
        totalCredit: presConfirmed.amount
      };
      if (presConfirmed.payment == "prepay") {
        invoice.amount_paid = presConfirmed.amount;
        let inv = await InvoiceModel.create(invoice);
        InvoiceService.PaymentInvoice(inv._id);
      } else {
        invoice.amount_unpay = presConfirmed.amount;
        await InvoiceModel.create(invoice);
      }
      return confirmed;
    }
  },
  delivery: async (req, cb) => {
    console.log("===========PrescriptionCtrl.delivery========");
    try {
      var url = "";
      var path = "";
      if (his_server && his_server.use == 1) {
        url = his_server.one_health.url;
        path = his_server.one_health.order_path;
      } else {
        url = his_server.his.url;
        path = his_server.his.order_path;
      }
      const DRAFT = "draft";
      const PROCESSING = "processing";

      let id = req.params.id;
      let result = await Prescription.aggregate()
        .match({ _id: mongoose.Types.ObjectId(id) })
        .lookup({
          from: "users",
          localField: "buyer",
          foreignField: "_id",
          as: "buyer"
        })
        .unwind({ path: "$buyer", preserveNullAndEmptyArrays: true });
      let data = (result && result[0]) || null;
      if (!data || !data.delivery_info) {
        return cb("problem with data");
      }
      let invoice = await InvoiceModel.findOne({
        prescription_new: data._id
      });
      let delivery_info = data.delivery_info;
      let dataReq = {
        billing_first_name: data.buyer.first_name,
        billing_last_name: data.buyer.last_name,
        billing_address_1: data.buyer.address,
        billing_address_2: data.buyer.address,
        billing_city: delivery_info.province.vi_name,
        billing_email: "",
        billing_phone: data.buyer.phone,
        shipping_first_name: data.info.first_name,
        shipping_last_name: data.info.last_name,
        shipping_address_1: data.info.address,
        shipping_address_2: data.info.address,
        shipping_city: delivery_info.province.vi_name,
        shipping_email: "",
        shipping_phone: data.info.phone,
        order_details: [],
        order_meta: {
          subtotal_price: invoice.originMoney,
          total_price: invoice.totalMoney,
          total_discount: invoice.discount || 0,
          shipping_price: 0,
          order_date: new Date(),
          order_code: invoice.code,
          third_party_id: data._id,
          trace_number: "",
          note: "DrOH"
        }
      };

      //console.log("data == ",data);

      for (var i = 0; i < data.medicines.length; i++) {
        if (data.medicines[i] && data.medicines[i]._med) {
          var drug = {
            id: data.medicines[i]._med.drug_material_id,
            code: data.medicines[i]._med.code,
            name: data.medicines[i]._med.proprietary_name,
            total_original_price: data.medicines[i]._med.price,
            unit_original_price: data.medicines[i]._med.price,
            unit_price: data.medicines[i]._med.price,
            quantity: data.medicines[i].total,
            total_price: data.medicines[i]._med.price * data.medicines[i].total,
            total_product_price:
              data.medicines[i]._med.price * data.medicines[i].total
          };

          console.log("drug == ", drug);
          dataReq.order_details.push(drug);
        }
      }

      if (data.payment == "prepay") {
        dataReq.order_meta.status = PROCESSING;
        let paymentHis = await PyamentHisModel.findOne({
          "cash_out.invoice": invoice._id
        });
        dataReq.order_meta.trace_number = paymentHis.transaction;
        dataReq.order_meta.trace_date = paymentHis.modified_time;
      } else {
        dataReq.order_meta.status = DRAFT;
      }

      let header = {
        "X-OH-TOKEN": his_server.one_health.key
      };

      if (his_server.use == 1) {
        header = {
          "X-OH-TOKEN": his_server.one_health.key
        };
      } else {
        header = {
          "X-OH-TOKEN": his_server.his.key
        };
      }

      var full_url = url + path;

      //callback(null ,dataReq)
      var opt = {
        url: full_url,
        method: "POST",
        body: dataReq,
        rejectUnhauthorized: false,
        headers: header,
        auth: {
          user: "dev",
          pass: "cntt2020",
          sendImmediately: false
        },
        json: true
      };

      console.log("Request ==", opt);
      request(opt, function(err, httpResponse, body) {
        if (err) {
          cb(err);

          return;
        }

        console.log("body delivery ==", body);

        var resultOH = null;
        try {
          if (body) {
            resultOH = body;
          }
        } catch (exOH) {
          cb(exOH);
          return;
        }

        if (!resultOH) {
          cb("Request OH problem");
          return;
        }
        if (resultOH.success) {
          Prescription.findOneAndUpdate(
            {
              _id: data._id
            },
            {
              $set: {
                status: "DELIVERING",
                order_ticket_id: resultOH.data.order_id,
                order_status: resultOH.data.order_status,
                order_code: resultOH.data.order_code
              }
            },
            { new: true },
            function(err, result) {
              if (err) {
                cb(err);
                return;
              }
              cb(null, result);
            }
          );
        }
      });
    } catch (error) {
      console.log("============= ERRORR ===== ", error);
      cb(error);
    }
  }
};

module.exports = PrescriptionService;
