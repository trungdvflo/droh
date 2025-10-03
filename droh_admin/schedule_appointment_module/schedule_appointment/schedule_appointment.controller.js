var moment = require("moment");
var fs = require("fs");
var request = require("request");
var Config = require("../../config/config.json");
var Helper = require("../../helper/helper");
var ErrUtil = require("../../error_code");
var ScheduleAppointModel = require("./schedule_appointment.model");
var ProfileModel = require("../../models/profile");
var UserModel = require("../../models/user");
var ProfileController = require("../../controllers/profile");
var ExamAreaModel = require("../exam_area/exam_area.model");
var ProvinceModel = require("../../models/province");
var DistrictModel = require("../../models/district");
var WardModel = require("../../models/ward");
var InvoiceModel = require("../../models/invoice");
var DoctorService = require("../doctor/doctor.service");
var cosntApp = require("../../constant");

module.exports = {
  List: async function (req, res, next) {
    try {
      var query = req.query || {};
      var user = req.user;
      var headers = {
        oh_token: user.token
      };

      query.stat = true;
      var resp = await Helper.RequestPromise({ url: Config.droh_api + "/other_hos/schedule_appointments", qs: query, headers: headers, json: true });

      if (!resp || !resp.result || resp.result == "false"){
        return Helper.successHandler( res, false, 500, {}, ErrUtil.GetERR("ProblemData") );
      }
      console.log("resp =", resp);
      Helper.successHandler(res, true, 200, resp.one_health_msg);
    } catch (ex) {
      console.error(ex);
      return Helper.successHandler( res, false, 500, {}, ErrUtil.GetERR("ProblemData") );
    }
  },
  Detail: async function (req, res, next) {
    try {
      var query = req.query;
      var user = req.user;
      var params = req.params;
      if (!params || !params.id)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR("InvalidFormat")
        );

      var headers = {
        oh_token: user.token
      };
      var resp = await Helper.RequestPromise({
        url: Config.droh_api + "/other_hos/schedule_appointments/" + params.id,
        qs: query,
        headers: headers,
        json: true
      });

      if (!resp || !resp.result || resp.result == "false")
        if (resp && resp.error)
          return Helper.successHandler(res, false, 500, {}, resp.error);
        else
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR("ProblemData", "vi")
          );

      console.log("resp =", resp);
      Helper.successHandler(res, true, 200, resp.one_health_msg);
    } catch (ex) {
      console.error(ex);
      return Helper.successHandler(
        res,
        false,
        500,
        {},
        ErrUtil.GetERR("ProblemData", "vi")
      );
    }
  },
  Update: async function (req, res, next) {
    try {
      var params = req.params;
      var user = req.user;
      var data = req.body.one_health_msg || {};
      console.log("data =", data);
      if (!params || !params.id)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR("InvalidFormat")
        );

      var appt = await ScheduleAppointModel.findOne({ _id: params.id });
      console.log("appt =", appt);
      if (appt.status == "draft" || appt.status == "fail") {
        var profile = await ProfileModel.Model.findOne({ _id: appt.profile });
        // Allow update info
        var apptUpdate = {};
        var updateProfile = {};
        apptUpdate.location = appt.location;
        updateProfile.location = profile.location;
        if (data.name) {
          var nameInfo = ProfileController.ConvertNameToLastFrist(data.name);
          (updateProfile.name = data.name),
            (updateProfile.last_name = nameInfo.last_name);
          updateProfile.first_name = nameInfo.first_name;
          apptUpdate.name = data.name;
        }

        if (data.exam_area) {
          var examArea = await ExamAreaModel.findOne({ _id: data.exam_area });
          if (examArea) apptUpdate.exam_area = examArea._id;
        }

        if (data.exam_type) {
          apptUpdate.exam_type = data.exam_type;
        }

        if (data.time) {
          apptUpdate.time = data.time;
        }

        if (data.doctor) {
          var doctor = await DoctorService.FindDoctorId(
            appt.source,
            data.doctor._id
          );
          if (doctor) apptUpdate.doctor = doctor;
        }

        if (data.province) {
          var province = await ProvinceModel.FindOneByIdWithPromise(
            data.province
          );

          if (province && province.length > 0) {
            province = province[0];
            apptUpdate.location["province"] = province;
            updateProfile.location["province"] = province;
          }
        }

        if (data.district) {
          var district = await DistrictModel.FindOneByIdWithPromise(
            data.district
          );
          if (district && district.length > 0) {
            district = district[0];
            apptUpdate.location["district"] = district;
            updateProfile.location["district"] = district;
          }
        }

        if (data.ward) {
          var ward = await WardModel.FindOneByIdWithPromise(data.ward);
          if (ward && ward.length > 0) {
            ward = ward[0];
            apptUpdate.location["ward"] = ward;
            updateProfile.location["ward"] = ward;
          }
        }

        if (data.address) {
          apptUpdate.location["address"] = data.address;
          updateProfile.location["ward"] = data.address;
        }

        updateProfile.modified_time = new Date();

        var updateProfile = await ProfileModel.Model.update(
          { _id: appt.profile },
          {
            $set: updateProfile
          }
        );

        var appt = await ScheduleAppointModel.findOneAndUpdate(
          { _id: appt._id },
          {
            $set: apptUpdate,
            $addToSet: {
              update: {
                update_by: user._id,
                date: new Date(),
                action: "update info"
              }
            }
          }
        );
      }
      // Cancel
      if (
        data.status == "cancel" &&
        (appt.status == "registed" || appt.status == "paid")
      ) {
        // call API cancel and refund
        var headers = {
          oh_token: user.token
        };

        var dataReq = {
          status: "cancel"
        };

        var resp = await Helper.RequestPromise({
          url:
            Config.droh_api +
            "/other_hos/schedule_appointments/:id/cancel-status".replace(
              ":id",
              params.id
            ),
          method: "PUT",
          headers: headers,
          body: dataReq,
          json: true
        });

        if (!resp || !resp.result || resp.result == "false")
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR("ProblemData")
          );

        console.log("resp =", resp);
        return Helper.successHandler(res, true, 200, resp.one_health_msg);
      }

      // Register again
      if (
        data.status == "registed" &&
        (appt.status == "draft" || appt.status == "fail")
      ) {
        var headers = {
          oh_token: user.token
        };

        var dataReq = {
          status: "registed"
        };

        var resp = await Helper.RequestPromise({
          url:
            Config.droh_api +
            "/other_hos/schedule_appointments/:id/register-again".replace(
              ":id",
              params.id
            ),
          method: "PUT",
          headers: headers,
          body: dataReq,
          json: true
        });

        if (!resp || !resp.result || resp.result == "false")
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR("ProblemData")
          );

        console.log("resp =", resp);
        return Helper.successHandler(res, true, 200, resp.one_health_msg);
      }

      return Helper.successHandler(res, true, 200, appt);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("ProblemData"));
    }
  },
  CheckInsurance: async function (req, res, next) {
    try {
      var query = req.query || {};
      var user = req.user;
      var headers = {
        oh_token: user.token
      };
      query.stat = true;
      var resp = await Helper.RequestPromise({
        url:
          Config.droh_api + "/other_hos/schedule_appointments/check-insurrance",
        qs: query,
        headers: headers,
        json: true
      });

      if (!resp || !resp.result || resp.result == "false")
        if (resp && resp.error)
          return Helper.successHandler(res, false, 500, {}, resp.error);
        else
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR("ProblemData", "vi")
          );

      console.log("resp =", resp);
      Helper.successHandler(res, true, 200, resp.one_health_msg);
    } catch (ex) {
      console.error(ex);
      return Helper.successHandler(
        res,
        false,
        500,
        {},
        ErrUtil.GetERR("ProblemData")
      );
    }
  },
  CheckRegister: async function (req, res, next) {
    try {
      var query = req.query || {};
      var user = req.user;
      var headers = {
        oh_token: user.token
      };

      query.stat = true;
      var resp = await Helper.RequestPromise({
        url:
          Config.droh_api + "/other_hos/schedule_appointments/check-register",
        qs: query,
        headers: headers,
        json: true
      });

      if (!resp || !resp.result || resp.result == "false")
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR("ProblemData")
        );

      console.log("resp =", resp);
      Helper.successHandler(res, true, 200, resp.one_health_msg);
    } catch (ex) {
      console.error(ex);
      return Helper.successHandler(
        res,
        false,
        500,
        {},
        ErrUtil.GetERR("ProblemData")
      );
    }
  },
  Create: async function (req, res, next) {
    try {
      var query = req.query || {};
      var data = req.body.one_health_msg;
      var user = req.user;

      var headers = null;

      var body = {
        one_health_msg: data
      };

      var profile = await ProfileModel.Model.findOne({ _id: data.profile });
      if (profile) {
        var creatFor = await UserModel.Model.findOne({ _id: profile.user });
        headers = {
          oh_token: creatFor.token
        };
      } else {
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR("ProblemData")
        );
      }

      if (!headers)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR("ProblemData")
        );

      query.stat = true;
      var resp = await Helper.RequestPromise({
        url: Config.droh_api + "/other_hos/schedule_appointments",
        qs: query,
        headers: headers,
        method: "POST",
        body: body,
        json: true
      });

      if (!resp || !resp.result || resp.result == "false")
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR("ProblemData")
        );

      console.log("resp =", resp);
      Helper.successHandler(res, true, 200, resp.one_health_msg);
    } catch (ex) {
      console.error(ex);
      return Helper.successHandler(
        res,
        false,
        500,
        {},
        ErrUtil.GetERR("ProblemData")
      );
    }
  },
  Report: async function (req, res, next) {
    try {
      var query = req.query || {};
      var cond = {
        status: { $in: ["registed", "done", "refund", 'expire'] }
      };

      var today = moment(moment().format("DD/MM/YYYY"), "DD/MM/YYYY");
      var nextday = today.add(1, "day");

      if (query.source) {
        cond.source = query.source;
      }

      if (query.from) {
        if (!cond["created_time"]) cond["created_time"] = {};
        if (query.from.length == 10) {
          cond["created_time"]["$gte"] = new Date(
            moment(query.from, "DD/MM/YYYY")
          );
        } else {
          cond["created_time"]["$gte"] = new Date(query.from);
        }
      }

      if (query.to) {
        if (!cond["created_time"]) cond["created_time"] = {};
        if (query.to.length == 10) {
          cond["created_time"]["$lte"] = new Date(
            moment(query.to, "DD/MM/YYYY")
          );
        } else {
          cond["created_time"]["$lte"] = new Date(query.to);
        }
      }

      if (!query.from && !query.to) {
        cond["created_time"] = {
          $gte: new Date(today),
          $lte: new Date(nextday)
        };
      }

      if (query.order_code) {
        cond["code"] = query.order_code;
      }

      if (query.patient_code) {
        cond["patient_code"] = query.patient_code;
      }

      var dateFrom = "";
      var dateTo = "";
      if (cond["created_time"]) {
        var strDateFrom = cond["created_time"]["$gte"] || new Date();
        var strDateTo = cond["created_time"]["$lte"] || new Date();
        dateFrom = moment(strDateFrom).format("DD/MM/YYYY");
        dateTo = moment(strDateTo).format("DD/MM/YYYY");
      }

      // fs.writeFileSync('query', JSON.stringify(cond))
      console.log("cond", JSON.stringify(cond));
      // var appts = await ScheduleAppointModel.find(cond);
      var appts = await ScheduleAppointModel.aggregate([
        {
          $match: cond
        },
        {
          $lookup: {
            from: 'exam_area',
            localField: 'exam_area',
            foreignField: '_id',
            as: 'exam_area'
          }
        },
        {
          $unwind: { path: '$exam_area', preserveNullAndEmptyArrays: true }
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
          $unwind: { path: '$profile', preserveNullAndEmptyArrays: true }
        }
      ]);
      //console.log("========> APPTS", appts);
      // Find invoice
      var apptsIds = [];
      appts.forEach(item => {
        apptsIds.push(item._id);
      });

      var condInvPay = {
        invoiceType: "schedule_appointment",
        schedule_appointment_id: { $in: apptsIds },
        status: "paid"
      };

      let invPaymentCondi = [
        {
          $match: condInvPay
        },
        {
          $lookup: {
            from: "users",
            localField: "creator",
            foreignField: "_id",
            as: "creator"
          }
        },
        {
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "user"
          }
        },
        {
          $lookup: {
            from: "invoice_items",
            localField: "_id",
            foreignField: "invoice",
            as: "item"
          }
        },
        {
          $unwind: {
            path: "$item",
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $unwind: {
            path: "$creator",
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $unwind: {
            path: "$user",
            preserveNullAndEmptyArrays: true
          }
        }
      ];

      if (query.invoice_code) {
        condInvPay["code"] = query.invoice_code;
      }

      if (query.username) {
        invPaymentCondi.push({
          $match: {
            $or: [
              { "user.username": query.username },
              { "user.username2": query.username }
            ]
          }
        });
      }

      var invoicePayment = await InvoiceModel.Model.aggregate(invPaymentCondi);

      var invoiceRefund = [];
      var invIds = [];
      invoicePayment.forEach(item => {
        invIds.push(item._id);
      });
      if (!query.type || query.type == "refund") {
        if (query.type == "refund") invoicePayment = [];
        var condInvRefund = {
          invoiceRefund: { $in: invIds },
          invoiceType: "refund_schedule_appointment",
          status: "paid"
        };
        let invRefundCondi = [
          {
            $match: condInvRefund
          },
          {
            $lookup: {
              from: "users",
              localField: "creator",
              foreignField: "_id",
              as: "creator"
            }
          },
          {
            $lookup: {
              from: "users",
              localField: "user",
              foreignField: "_id",
              as: "user"
            }
          },
          {
            $unwind: {
              path: "$creator",
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $unwind: {
              path: "$user",
              preserveNullAndEmptyArrays: true
            }
          }
        ];
        if (query.invoice_code) {
          condInvRefund["code"] = query.invoice_code;
        }
        if (query.username) {
          invRefundCondi.push({
            $match: {
              $or: [
                { "user.username": query.username },
                { "user.username2": query.username }
              ]
            }
          });
        }
        invoiceRefund = await InvoiceModel.Model.aggregate(invRefundCondi);
      }

      let tempArr = apptsIds.map(item => item.toString());
      invoicePayment.map(item => {
        if (item.schedule_appointment_id) {
          let scheduleIndex = tempArr.indexOf(
            item.schedule_appointment_id.toString()
          );
          let list = appts.filter(
            i => i._id.toString() == item.schedule_appointment_id.toString()
          );
          item.appoint_code = "";
          item.refund_code = "";
          if (list && list.length > 0) {
            item.appoint_code = list[0].code;
            item.appoint_source = list[0].source;
            item.appoint_date = list[0].appoint_date;
            item.profile = list[0].profile;
            item.exam_area = list[0].exam_area && list[0].exam_area.name ? list[0].exam_area.name : '';
            if (item.appoint_source == 'hong_duc' || item.appoint_source == 'drkhoa'){
              item.his_service_code  = list[0].exam_area[item.appoint_source]
            }
          
            if (item.profile) {
              item.profile.vi_sex = item.profile.sex == 'male' ? 'Nam' : 'Nữ';
            }
          }
          item.patient_code =
            appts[scheduleIndex]["patient_code"] || "";

        
        }

        let listRefund = invoiceRefund.filter(
          i => i.invoiceRefund.toString() == item._id.toString()
        );
        if (listRefund && listRefund.length > 0) {
          var sysnal = "";
          for (let i = 0; i < listRefund.length; i++) {
            item.refund_code += sysnal + listRefund[i].code;
            listRefund[i].exam_area = item.exam_area;
            sysnal = ",";
          }
        }
        return item;
      });
      var invoices = invoicePayment.concat(invoiceRefund);

      if (query.patient_code) {
        invoices = invoices.filter(
          inv => inv.patient_code === query.patient_code
        );
      }

      var report = {
        count: 0,
        payment: 0,
        refund: 0,
        discount: 0,
        total_amount: 0,
        total_book_price: 0,
        total_exam_price: 0,
        total_discount: 0,
        total_paid: 0,
        total_refund: 0
      };

      var list = [];
      invoices.forEach(item => {
        let book_price = 0;
        if (item.item && item.item.amount_origin) {
          book_price = item.originCredit - item.item.amount_origin;
        }else{
          book_price = item.originCredit;
        }
        // if (item.appoint_source === "ung_buou") {
        //   book_price = item.totalCredit;
        // }

        // if (book_price == 0 && item.originCredit != 0 && item.invoiceType == 'schedule_appointment')
        //   book_price = item.originCredit;


        let inv = {
          _id: item._id,
          code: item.code,
          status: item.status,
          appoint_date : item.appoint_date,
          appoint_code: item.appoint_code || "",
          appoint_source: item.appoint_source || "",
          creator: {
            username: item.creator.username,
            first_name: item.creator.first_name,
            last_name: item.creator.last_name,
            sex: item.creator.sex == 1 ? 'Nam' : 'Nữ'
          },
          user: {
            username: item.user.username,
            first_name: item.user.first_name,
            last_name: item.user.last_name,
            sex: item.user.sex == 1 ? 'Nam' : 'Nữ',
            device_id : item.user ? item.user.device_id : ""
          },
          profile: item.profile,
          invoiceType: item.invoiceType,
          created_time: item.created_time,
          exam_price: item.item ? item.item.amount_origin : 0,
          book_price: item.invoiceType == 'schedule_appointment' ? item.book_price : 0,
          discountCredit: item.discountCredit || 0,
          totalCredit: item.totalCredit,
          refund_code: item.refund_code || "",
          patient_code: item.patient_code,
          his_service_code: item.his_service_code || "",
          exam_area : item.exam_area
        };

        if (item.invoiceType == "schedule_appointment") {
          report.payment += item.totalCredit;
        } else if (item.invoiceType == "refund_schedule_appointment") {
          report.refund += item.totalCredit;
        }
        report.count++;
        report.discount += item.discountCredit;
        report.total_amount += item.originCredit;
        report.total_book_price += inv.book_price || 0;
        report.total_exam_price += inv.exam_price || 0;
        report.total_discount += inv.discountCredit || 0;
        report.total_paid +=
          item.invoiceType == "schedule_appointment" ? item.totalCredit : 0;
        report.total_refund +=
          inv.invoiceType == "refund_schedule_appointment"
            ? item.totalCredit
            : 0;
        list.push(inv);
      });

      report.total = report.payment - report.refund;

      list.sort((pre, nex) => {
        return pre.created_time - nex.created_time;
      });

      const limit = query.limit ? parseInt(query.limit) : 20;
      const page = query.page ? parseInt(query.page) : 1;
      const fromIndex = (page - 1) * limit;
      const toIndex = fromIndex + limit;

      if (!query.export || (query.export != "pdf" && query.export != "excel")) {
        let total = list.length;
        let finalList = list.slice(fromIndex, toIndex);
        let byPage = {
          totalPaid: 0,
          totalRefund: 0
        };
        finalList.forEach(item => {
          if (item.invoiceType == "schedule_appointment") {
            byPage.totalPaid += item.totalCredit;
          } else if (item.invoiceType == "refund_schedule_appointment") {
            byPage.totalRefund += item.totalCredit;
          }
        });
        return Helper.successHandler(res, true, 200, {
          from: dateFrom,
          to: dateTo,
          list: finalList,
          report: report,
          total,
          byPage
        });
      } else {
        if (query.export == "excel") {
          // name Export file
          // @param template (String) template export
          // @param type (String) Excel or PDF('excel','pdf')
          // var route = "/excel?";
          var dataExport = {
            from: moment(dateFrom).format('DD/MM/YYYY HH:mm:ss'),
            to: moment(dateTo).format('DD/MM/YYYY HH:mm:ss'),
            list: [],
            report: report
          }
          list.forEach(item => {
            dataExport.list.push({
              appoint_code: item.appoint_code,
              appoint_source: VnSource(item.appoint_source),
              patient_code: item.patient_code,
              inv_code: item.code,
              cus_username: item.user.username,
              cus_name:  item.profile ? item.profile.name: item.user.name,
              cus_sex:  item.profile ? item.profile.vi_sex: '',
              cus_device_id : item.user.device_id,
              created_time: moment(item.created_time).format('DD/MM/YYYY'),
              appoint_date: moment(item.appoint_date).format('DD/MM/YYYY HH:mm:ss'),
              exam_date: item.exam_date || moment(item.appoint_date).format('DD/MM/YYYY HH:mm:ss'),
              exam_price: item.exam_price,
              book_price: item.book_price,
              discountCredit: item.discountCredit,
              totalCredit: item.invoiceType == 'schedule_appointment' ? item.totalCredit : 0,
              refund: item.invoiceType == 'refund_schedule_appointment' ? item.totalCredit : 0,
              refund_code: item.refund_code,
              vn_type: VnInvoiceType(item.invoiceType),
              his_service_code : item.his_service_code,
              exam_area : item.exam_area
            })
          })
          var route = "/ex/bytemplatedata";
          var bodyData = {
            template: "SCHEDULE_APPOINT_EXCEL",
            data: dataExport
          };

          res.setHeader("Content-Type", "application/vnd.ms-excel");
          res.setHeader(
            "Content-disposition",
            "attachment; filename=response.xls"
          );

          return request({
            url: cosntApp.SERVER_REPORT + route,
            method: "POST",
            body: bodyData,
            json: true
          }).pipe(res);
        } else if (query.export == "pdf") {
          // name Export file
          // @param template (String) template export
          // @param type (String) Excel or PDF('excel','pdf')
          var route = "/pdf?";
          var bodyData = {
            template: "SCHEDULE_APPOINT_PDF",
            data: {
              from: dateFrom,
              to: dateTo,
              request_date: moment().format("DD/MM/YYYY hh:mm:ss"),
              list: list,
              report: report
            }
          };

          return request({
            url: cosntApp.SERVER_REPORT + route,
            method: "POST",
            body: bodyData,
            json: true
          }).pipe(res);
        }
      }
    } catch (ex) {
      console.error(ex);
      return Helper.successHandler(
        res,
        false,
        500,
        {},
        ErrUtil.GetERR("ProblemData")
      );
    }
  }
};


function VnSource(source) {
  switch (source) {
    case 'hong_duc':
      return 'Hồng Đức'
    case 'drkhoa':
      return 'Dr.Khoa'
    case 'nhi_dong':
      return 'Nhi Đồng'
    case 'ung_buou':
      return 'Ung Buóu'
  }
}

function VnInvoiceType(type) {
  switch (type) {
    case 'schedule_appointment':
      return 'Đặt lịch khám bệnh viện';
    case 'refund_schedule_appointment':
      return 'Hoàn tiền';
  }
}