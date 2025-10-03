/**
 * @author phamhien
 * @since 2018/11
 * @name PrescriptionController
 * @version 1.0
 *  */

const PrescriptionService = require("../services/PrescriptionService");
const ImageService = require("../services/ImageService");
const Q = require("q");
const mongoose = require("mongoose");
const PushNoti = require("../../helper/push_notification");

const ProvinceModel = require("../../models/province");
const DistrictModel = require("../../models/district");
const WardModel = require("../../models/ward");

const Helper = require("../../helper/helper");

const successHandle = (res, data) => {
  res.send({
    result: "true",
    one_health_msg: data
  });
};

const GET_DELY_INFO = (info, res, cb) => {
  console.log("info ==",info);
  return new Promise((resolve, reject) => {
    ProvinceModel.FindOneByID(info.province, function(err, _provinces) {
      if (err) {
        console.error(err)
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("002", "problem with data")
        );
        return;
      }

      if (_provinces.length == 0) {
        console.log("province is not existed")
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("PRO001", "province is not existed")
        );
        return;
      }

      let province = _provinces[0];
      DistrictModel.FindOneByID(info.district, function(err, _districts) {
        if (err) {
          console.error(err)
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          return;
        }

        if (_districts.length == 0) {
          console.log("district is not existed")
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("D001", "district is not existed")
          );
          return;
        }

        let district = _districts[0];

        WardModel.FindOneByID(info.ward, function(err, _wards) {
          if (err) {
            console.error(err)
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("002", "problem with data")
            );
            return;
          }

          if (_wards.length == 0) {
            console.log("ward is not existed")
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("W001", "ward is not existed")
            );
            return;
          }
          let ward = _wards[0];
          var delivery_info = {
            province: province,
            district: district,
            ward: ward
          };
          console.log("info ==",info);
          console.log("delivery_info ==",delivery_info);
          resolve(delivery_info);
        });
      });
    });
  });
};

const countinueCreate = async function(res, files, pres, user) {
  let prescription = await PrescriptionService.add(pres);
  if (!files || files.length == 0) return successHandle(res, prescription);
  ImageService.ReadSizeImages(files, user).then(function(dataFiles) {
    let promises = [];
    dataFiles.forEach(element => {
      let img = element;
      console.log("element ==", element);
      img.prescription = prescription._id;
      promises.push(ImageService.add(img));
    });
    Q.all(promises).then(function() {
      return successHandle(res, prescription);
    });
  });
};

const PrescriptionController = {
  /**
   * @api {POST} /api/prescription 01. Add presscription
   * @apiName Add prescription
   * @apiGroup Prescription
   * @apiVersion 1.0.0
   *
   * @apiHeader {String} oh_token  Token of user is required.
   *
   * @apiParam  {File}   images of prescription.
   * @apiParam  {Object} info Infomation of buyer.
   * @apiParam  {Object} address Address of buyer.
   * @apiParam  {String} note Note of order.
   *
   * @apiSuccessExample Success-Response:
   * HTTP/1.1 200 OK
   *     {
   *       "one_health_msg": {
   *
   *        }
   *
   *     }
   * @apiErrorExample Error-Response:
   * HTTP/1.1 404 Not Found
   *     {
   *
   *     }
   */
  add: async (req, res, next) => {
    try {
      console.log(
        "==================PrescriptionController.add, START ================="
      );
      let user = req.user;
      let files = req.files;
      let { note, address, info, addressId } = req.query;
      console.log("query == ",req.query);
      let pres = {
        note: note,
        address: address,
        info: info ? JSON.parse(info) : {},
        buyer: req.user._id,
        addressId: addressId
      };
      info = JSON.parse(info) 
      console.log("info == ",info);
      if (info && info.province && info.district && info.ward) {
        GET_DELY_INFO(info, res).then(async delivery_info => {
          console.log(
            "========= delivery_infodelivery_infodelivery_infodelivery_info ======",
            delivery_info
          );
          pres.delivery_info = delivery_info;
          await countinueCreate(res, files, pres, user);
        });
      } else {
        console.log("not call info address")
        await countinueCreate(res, files, pres);
      }
    } catch (error) {
      return next(error);
    }
  },
  list: async (req, res, next) => {
    try {
      console.log(
        "==================PrescriptionController.list, START ================="
      );
      let userId = req.user._id;
      let { page, limit, sort } = req.query;
      PrescriptionService.get({ buyer: userId }, limit, sort, page).then(
        data => {
          return successHandle(res, data);
        }
      );
    } catch (error) {
      return next(error);
    }
  },
  detail: async (req, res, next) => {
    try {
      console.log(
        "==================PrescriptionController.list, START ================="
      );
      let id = req.params.id;
      PrescriptionService.get({ _id: mongoose.Types.ObjectId(id) }).then(
        data => {
          return successHandle(res, data && data[0]);
        }
      );
    } catch (error) {
      return next(error);
    }
  },
  cancel: async (req, res, next) => {
    try {
      console.log(
        "==================PrescriptionController.cancel, START ================="
      );
      let id = req.params.id;
      let updated = await PrescriptionService.edit(
        { _id: mongoose.Types.ObjectId(id), buyer: req.user._id },
        { status: "CANCELLED" }
      );
      if (updated) {
        let body = {
          title: "Huỷ thành công đơn hàng",
          body: `Đơn hàng ${updated.MDH} của bạn đã huỷ thành công`,
          type: 701,
          extra: { id: id }
        };
        PushNoti.UseNotificationOnSocial(
          req.user.token,
          req.user._id,
          body,
          "default",
          function(error, success) {
            console.log("UseNotificationOnSocial");
          }
        );
      }
      return successHandle(res);
    } catch (error) {
      return next(error);
    }
  },
  getLists: async (req, res, next) => {
    let { status, limit, page, sort } = req.headers;
    let query = status ? { status: status.toUpperCase() } : {};
    let data = await PrescriptionService.getLists(query, limit, page, sort);
    return successHandle(res, data);
  },
  patch: async (req, res, next) => {
    let data = req.body.one_health_msg;
    data.currentUser = req.user;
    let result = await PrescriptionService.add(data);
    return successHandle(res, result);
  },
  confirm: async (req, res, next) => {
    let data = req.body.one_health_msg;
    let result = await PrescriptionService.confirm(data);
    let body = {
      title: "Đơn hàng đã được xác nhận",
      body: `Đơn hàng ${result.MDH} của bạn đã được xác nhận thành công`,
      type: 702,
      extra: { id: data.id }
    };
    PushNoti.UseNotificationOnSocial(
      req.user.token,
      req.user._id,
      body,
      "default",
      function(error, success) {
        console.log("UseNotificationOnSocial");
      }
    );

    return successHandle(res, result);
  },
  delivery: async (req, res, next) => {
    PrescriptionService.delivery(req, function(error, succes) {
      if (error) return next(error);
      return successHandle(res, succes);
    });
  }
};

module.exports = PrescriptionController;
