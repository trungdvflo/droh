var scheduleAppointmentModel = require('./schedule_appointment.model');
var profileModel = require('../../models/profile');
var Helper = require('../../helper/helper');
var InsuranceUtil = require('../../helper/bhyt');
var MSSQLHelper = require('../../helper/mssql_connect');
var Config = require('../../config/config.json');
//var sqlServer = require('../../helper/mssql_connect');
const moment = require('moment');
var ErrUtil = require('../../error_code');
var MappingWardModel = require('../map_location/maping_ward.model');
var UserModel = require('../../models/user');
var scheduleAppointService = require('./schedule_appointment.service');
const invoiceModel = require('../../models/invoice');
const invoiceService = require('../../service/invoice');
const scheduleSources = require('../schedule.const').Sources;
const accountModel = require('../../models/account');
const ExchangeModel = require('../../promotion_module/exchange/exchangeVoucher');
const ScheduleConst = require('../schedule.const');
const ExamAreaModel = require('../exam_area/exam_area.model');
const FireBaseModel = require('../../models/firebase_token');
const ProvinceModel = require('../../models/province');
const DistrictModel = require('../../models/district');
const ApptRoomModel = require('../room/room.model');
const WardModel = require('../../models/ward');
const PushNotification = require('../../helper/push_notification');
const SMSService = require('../../service/sms');
const AppConst = require('../../contants');
const SourceService = require('../source/source.service');
const DoctorService = require('../doctor/doctor.service');
const LogScheduleService = require('../log_access/log_schedule.service');
const InvoiceItemModel = require('../../models/invoice_item');
const HisExamModel = require('../his_exam/his_exam.model');
const drKhoaExamModel = require('../drKhoa_exam/drkhoa_exam.model');
const ExamTypeService = require('../exam_type/exam_type.service');
const TimeService = require('../block_time/block_time.service');
const AddressGateway = require('../../service/address_gateway');
const ShiftService = require('../shift/shift.service');
const UngBuouApi = require('../doctor/ungbuou.api');
const { GetSTTAppointment } = require('../../HIS_API/collect_pay/collect_pay.service');
const PromotionModel = require('../../promotion_module/promotion/promotionModel');
//
require('./schedule_appointment.sche');

module.exports = {
  List: async function (req, res, next) {
    try {
      var query = req.query;
      var user = req.user;
      if (user.type != 1 && user.type != 4) query.user = user._id;
      var result = await scheduleAppointService.List(query);
      if (!result) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
      Helper.successHandler(res, true, 200, result);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  },
  Create: async function (req, res, next) {
    try {
      var data = req.body.one_health_msg;
      console.log('data post ==', data);
      var user = req.user;
      if (!data || !data.profile) {
        return Helper.successHandler(res, true, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));
      }
      let servicePrice = null;
      scheduleSources.forEach(source => {
        if (data && data.source === source.key) {
          servicePrice = source.price;
        }
      });

      // if (data.payment_type === 1 || !data.payment_type) {
      //   return Helper.exceptionHandler(res, new Error('Đặt khám ở bệnh viện sẽ thanh toán trả trước trên ứng dụng.'));
      // }

      var examFee = await GetHospitalPrice(
        data.source,
        data.exam_area,
        data.exam_type,
        data.doctor,
        data.payment,
        data.profile,
        data.num_insurance
      );

      const disableDate = ['22/01', '23/01', '24/01', '25/01', '26/01', '27/01', '28/01', '29/01', '30/01', '31/01'];

      var toDay = moment(data.appoint_date).format('DD/MM');

      if (disableDate.indexOf(toDay) > -1) {
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR('ProblemData', 'vi', 'Bệnh viện nghỉ tết từ 23/01 - 31/01. Vui lòng đặt các ngày khác.')
        );
      }

      if (data.source == 'nhi_dong') {
        // neu la nhi dong set room mac dinh
        data.exam_area = '5c9873611f1f1d9603c67296';
        // data.room = "5ce5012243edc296166c7061"
      }

      // if ((data.source == 'hong_duc' || data.source == 'drkhoa') && data.doctor){
      //   var examRequire = await ExamAreaModel.findOne({
      //     [data.source] : 'KH-YC'
      //   })

      //   console.log("test kham yc ",examRequire)
      //   if (examRequire)
      //   data.exam_area = examRequire._id
      // }

      //const disableDate = []

      if (data.appoint_date) {
        var toDay = moment(data.appoint_date).format('DD/MM');

        if (disableDate.indexOf(toDay) > -1) {
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR('ProblemData', 'vi', 'Bệnh viện nghỉ tết từ 23/01 - 31/01. Vui lòng đặt các ngày khác.')
          );
        }
      }

      var isRegisted = await CheckRegister(data.source, data);

      if (!isRegisted || isRegisted.error) {
        let errorMessage = isRegisted.error && isRegisted.msg ? isRegisted.msg : false;
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('CanNotRegisted', 'en', errorMessage));
      }
      // if (!servicePrice) {
      //   return Helper.successHandler(
      //     res,
      //     false,
      //     500,
      //     {},
      //     ErrUtil.GetERR("InvalidFormat", "en")
      //   );
      // }

      //----- check Promotion ----
      var exchangeFilter = {
        buyer: user._id,
        status: 'new',
        expire: { $gte: new Date() }
      };

      if (data.exchangeId) {
        let exchangeFind = await ExchangeModel.Model.findById(data.exchangeId);
        if (exchangeFind) exchangeFilter._id = exchangeFind._id;
      }
      //--------------------------

      return accountModel.FindOneByUserID(user._id, async (err, result) => {
        if (err) {
          Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("Server's Error", 'en', err));
        }
        const accountInfo = result[0];
        const { balance } = accountInfo;

        // Check promotion
        var exchanges = await ExchangeModel.Model.aggregate([
          {
            $match: exchangeFilter
          },
          {
            $lookup: {
              from: 'promotion_new',
              localField: 'promotion',
              foreignField: '_id',
              as: 'promotion'
            }
          },
          {
            $unwind: { path: '$promotion', preserveNullAndEmptyArrays: true }
          },
          {
            $match: {
              'promotion.serviceType': 'schedule_appointment',
              'promotion.source': data.source
            }
          },
          {
            $sort: { created_time: -1 }
          }
        ]);

        var promotion = null;
        if (exchanges.length > 0) promotion = exchanges[0].promotion;
        var bookPrice = servicePrice;
        if (examFee) {
          servicePrice += examFee;
        }
        var payment = 0;
        if (bookPrice != 0) {
          payment = CheckPromotionDiscount(servicePrice, promotion);
        } else {
          payment = servicePrice;
        }

        console.log('balance , payment price ', balance, payment);
        if (balance < payment) {
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR('NotEnoughtBalance', 'en', "Số dư tài khoản không đủ !")
          );
        }

        if (payment < 0) payment = 0;

        var profile = await profileModel.Model.findById(data.profile);
        if (!profile) {
          return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProfileInvalid', 'en'));
        }

        console.log('profile.location  ==', profile.location);
        if (
          !profile.location ||
          !profile.location.province ||
          !profile.location.province.province_id ||
          !profile.location.district ||
          !profile.location.district.district_id ||
          !profile.location.ward ||
          !profile.location.ward.ward_id
        ) {
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR('ProfileInvalid', 'vi', 'Thông tin trong hồ sơ không đủ.')
          );
        }

        if (data.appoint_date && data.appoint_date.length <= 10)
          data.appoint_date = new Date(moment(data.appoint_date, 'DD/MM/YYYY'));
        else
          data.appoint_date = new Date(moment(moment(data.appoint_date).format('DD/MM/YYYY'), 'DD/MM/YYYY'));

        if (data.speciality && (data.speciality == 'tam_soat' || data.speciality == 'ngoai_gio')) {
          delete data.speciality;
        }
        var newAppoint = { ...data };
        newAppoint.user = user._id;
        newAppoint.name = profile.name || profile.last_name + ' ' + profile.first_name;
        newAppoint.birthday = profile.birthday;
        newAppoint.sex = profile.sex;
        newAppoint.location = profile.location;
        newAppoint.phone = profile.phone || profile.phones[0];

        if (data.room) {
          var roomInfo = await ApptRoomModel.findOne({ _id: data.room });
          if (!roomInfo)
            return Helper.successHandler(
              res,
              false,
              500,
              {},
              ErrUtil.GetERR('ProblemData', 'vi', 'Phòng không thể book được.')
            );

          newAppoint.room = roomInfo._id;
          if (data.source == 'nhi_dong') {
            newAppoint.room_num = roomInfo[data.source].num;
          }
        }
        if (data.time) {
          var time = ParseTime(data.time);
          if (time) {
            newAppoint.time = data.time;
            newAppoint.appoint_date = new Date(moment(newAppoint.appoint_date).add(time, 'minutes'));
          }
        }

        if (data.doctor) {
          var doctor = await DoctorService.FindDoctorId(data.source, data.doctor);
          console.log('doctor ==', doctor);
          if (doctor)
            newAppoint.doctor = {
              id: doctor._id,
              name: doctor.name
            };

          console.log('newAppoint == ', newAppoint);
        }

        if (data.weight) {
          newAppoint.weight = parseFloat(data.weight);
        }

        if (data.height) {
          newAppoint.height = parseFloat(data.height);
        }

        if (data.shift) {
          var shift = await ShiftService.FindById(data.shift);
          newAppoint.shift = shift;
        }

        if (data.ub_profile_code) {
          newAppoint.ub_profile_code = data.ub_profile_code;
        }

        if (data.num_insurance && data.num_insurance.trim() != '') {
          //console.log("have insurrance ==");
          data.num_insurance = data.num_insurance.toUpperCase();
          var dataInsurrance = {
            hoTen:
              profile.name && profile.name.trim() != '' ? profile.name : profile.last_name + ' ' + profile.first_name,
            ngaySinh: moment(profile.birthday).format('DD/MM/YYYY'),
            maThe: data.num_insurance
          };

          var resp = await await InsuranceUtil.GetInsuranceInfo(dataInsurrance);
          //console.log("resp  == ",resp )

          if (data.source && (data.source == 'hong_duc' || data.source == 'drkhoa')) {
            if (data.exam_type && data.exam_type != 'bhyt')
              resp = {
                result: true,
                message: '',
                data_response: null
              }
          }

          if (!resp.result)
            return Helper.successHandler(res, false, 500, ErrUtil.GetERR('InsurranceError', 'vi', resp.message));
          // Update profile
          if (resp.data_response) {
            newAppoint.num_expire = resp.data_response.gtTheDenMoi;
            newAppoint.num_code_sign_up = resp.data_response.maDKBDMoi;
          }

          // Update new BHYT
          var updateProfile = await profileModel.Model.update(
            { _id: newAppoint.profile },
            {
              $set: {
                num_insurance: data.num_insurance,
                modified_time: new Date()
              }
            }
          );
          //onsole.log("newAppoint ==",newAppoint);
        }
        var createdAppoint = await scheduleAppointmentModel.create(newAppoint);
        if (!createdAppoint) {
          return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
        }

        let newInvoice = {
          creator: user._id,
          user: user._id,
          cashType: 'out',
          invoiceType: 'schedule_appointment',
          schedule_appointment_id: createdAppoint._id,
          originCredit: servicePrice,
          discountMoney: servicePrice - payment,
          discountCredit: servicePrice - payment,
          totalCredit: payment,
          originMoney: servicePrice,
          totalMoney: payment
        };

        if (promotion) {
          newInvoice.promotion = promotion._id;
          newInvoice.promotionCode = exchanges[0].promotionCode || '';
          var updatedExchage = await ExchangeModel.Model.update(
            { _id: exchanges[0]._id },
            {
              $set: { status: 'used' },
              $addToSet: { updated_time: new Date() }
            }
          );
        }

        return invoiceModel.Create(newInvoice, async (err, result) => {
          if (err) {
            return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('Creating Invoice Fail', 'en', err));
          }
          let newInvoiceId = result._id;
          let paidInv = false;
          try {
            if (examFee) {
              // Create exam item
              var invItem = {
                invoice: newInvoiceId,
                itemType: 'schedule_appointment',
                cashType: 'out',
                schedule_appointment: createdAppoint._id,
                source: createdAppoint.source,
                amount_origin: examFee,
                amount_discount: 0,
                amount_total: examFee
              };

              var createdInvItem = await InvoiceItemModel.Model.create(invItem);
              var updateMainEnv = await invoiceModel.Model.update(
                { _id: newInvoiceId },
                { $set: { inv_items: [createdInvItem._id] } }
              );
            }

            if (data.source == 'hong_duc' || data.source == 'drkhoa') {
              var paymentInfo = await invoiceService.PaymentInvoice(newInvoiceId);
              var newStatus = { status: 'fail' };
              if (paymentInfo) {
                newStatus['status'] = 'paid';
                paidInv = true;
              }
              var updatedAppoint = await scheduleAppointmentModel.findOneAndUpdate(
                {
                  _id: createdAppoint._id
                },
                {
                  $set: newStatus
                },
                { new: true }
              );
            }

            // True will call hospital to sign in
            var result = await SendToOther(data.source, createdAppoint, newInvoiceId, data.payment);
            console.log('====> SCHEDULE APPOINTMENT RESULT', result);
            if (!result || result.error) {
              let newStatus = { status: 'fail' };
              let errorMessage = result.error && result.msg ? result.msg : false;
              if (errorMessage) {
                newStatus = { status: 'fail', error_msg: errorMessage };
              }
              let updatedAppoint = await scheduleAppointmentModel.findOneAndUpdate(
                {
                  _id: createdAppoint._id
                },
                {
                  $set: newStatus
                },
                { new: true }
              );

              if (data.source == 'hong_duc') {
                // Refund
                // await CancelHongDuc(createdAppoint);
                var refund = await CreateRefund(createdAppoint, newInvoiceId, 1);
              }

              return Helper.successHandler(
                res,
                false,
                500,
                updatedAppoint,
                ErrUtil.GetERR('ProblemData', 'vi', errorMessage)
              );
            } else {
              if (!paidInv) paymentInfo = await invoiceService.PaymentInvoice(newInvoiceId);
              if (paymentInfo && result && result.status == 'draft')
                result = await scheduleAppointmentModel.findOneAndUpdate(
                  {
                    _id: createdAppoint._id
                  },
                  {
                    $set: {
                      status: 'paid',
                      modified_time: new Date()
                    }
                  },
                  { new: true }
                );

              Helper.successHandler(res, true, 200, result);
              var send = SendNoti(createdAppoint._id).then(suc => { });
              // Check paid to Payment
              return;
            }
          } catch (e) {
            console.log('something went wrong !');
            console.error(e);
            await scheduleAppointmentModel.findOneAndUpdate(
              {
                _id: createdAppoint._id,
                status: { $nin: ['registed', 'done', 'refund'] }
              },
              {
                $set: {
                  status: 'fail'
                }
              },
              {
                new: true
              }
            );
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("Server's error", 'en', e));
          }
        });
      });
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  },
  UpdateById: async function (req, res, next) {
    try {
      const data = req.body.one_health_msg;
      const params = req.params;
      const { id, code } = params;
      console.log(' data = ', data);
      if (((!id || id === '') && (!code || code === '')) || !data)
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
      let dbQuery = {};
      if (code && req.params.source) {
        dbQuery['source'] = req.params.source;
      }
      if (id) {
        dbQuery['_id'] = id;
      } else if (code) {
        dbQuery['code'] = code;
      }
      // De làm sau cần allow data nào update
      const statusTemplate = ['draft', 'paid', 'registed', 'fail', 'done', 'cancel'];
      let targetRecord = await scheduleAppointmentModel.findOne(dbQuery);
      if (!targetRecord) {
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));
      }
      let currentStatus = targetRecord.status;
      let nextStatus = data.status;

      console.log('nextStatus  ', nextStatus);
      if (statusTemplate.indexOf(nextStatus) === -1) {
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));
      } else if (
        statusTemplate.indexOf(currentStatus) === 0 &&
        statusTemplate.indexOf(nextStatus) > 1 &&
        statusTemplate.indexOf(nextStatus) != 5
      ) {
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));
      } else if (
        statusTemplate.indexOf(currentStatus) === 1 &&
        [1, 2, 3].indexOf(statusTemplate.indexOf(nextStatus)) === -1
      ) {
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));
      } else if (
        statusTemplate.indexOf(currentStatus) === 2 &&
        statusTemplate.indexOf(nextStatus) !== 4 &&
        statusTemplate.indexOf(nextStatus) != 5
      ) {
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));
      } else if (
        (statusTemplate.indexOf(currentStatus) === 3 && statusTemplate.indexOf(nextStatus) !== 3) ||
        (statusTemplate.indexOf(currentStatus) === 4 && statusTemplate.indexOf(nextStatus) !== 4)
      ) {
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));
      }
      let updateData = {};
      // Check exisit

      if (data.doctor) {
        if (targetRecord && data.doctor) {
          var doctor = await DoctorService.FindDoctorId(targetRecord.source, data.doctor);
          console.log('data.doctor ', doctor);
          if (doctor) {
            doctor.id = doctor._id;
            delete doctor._id;
            data.doctor = doctor;
          }
        }
      }

      // Hong duc cancel + refund
      if (data.status == 'cancel' && req.source == 'hong_duc' && targetRecord != 'cancel') {
        var route = '/other_hos/schedule_appointments/:id/cancel-status';
        var result = await Helper.RequestPromise({
          url: Config.url_server + route.replace(':id', targetRecord._id),
          method: 'PUT',
          headers: {
            his_token: req.headers.his_token || req.query.his_token || ''
          },
          body: {},
          json: true
        });

        return Helper.successHandler(res, true, 200, result);
      }

      if (id) {
        updateData = {
          $set: data,
          $addToSet: {
            update: {
              update_by: req.user._id ? req.user._id : null,
              date: new Date(),
              action: nextStatus
            }
          }
        };
      } else if (code) {
        updateData = {
          $set: data,
          $addToSet: {
            update: {
              date: new Date()
            }
          }
        };
      }
      let updateResult = await scheduleAppointmentModel.findOneAndUpdate(dbQuery, updateData, { new: true });
      if (data.status == 'done' && updateResult.status == 'done') {
        //Send Noti
        // Send Sms
      }
      Helper.successHandler(res, true, 200, updateResult);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  },
  Detail: async function (req, res, next) {
    try {
      var params = req.params;
      if (!params || (!params.id && !params.code))
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

      var condition = null;
      if (params.id) condition = { _id: params.id };
      else condition = { code: params.code };
      var data = await scheduleAppointmentModel.findOne(condition);
      if (!data) {
        return Helper.successHandler(res, false, 200, {}, ErrUtil.GetERR('IdInvalid', 'en'));
      }

      // console.log("data ==",data )
      let dataForClient = JSON.parse(JSON.stringify(data));
      if (dataForClient.exam_area) {
        var examArea = await ExamAreaModel.findOne({ _id: data.exam_area });
        dataForClient.exam_area = examArea;
      }

      if (dataForClient.exam_type) {
        var examTypes = await ExamTypeService.List({
          source: dataForClient.source,
          load_all: true
        });
        examTypes.forEach(item => {
          if (dataForClient.exam_type == item.type) dataForClient.exam_type = item;
        });
      }

      let profileInfo = await profileModel.Model.findOne({
        _id: dataForClient.profile
      });
      dataForClient['profile_birthday'] = profileInfo.birthday;
      dataForClient['profile'] = profileInfo;
      if (!dataForClient.patient_code || dataForClient.patient_code.trim() == '') {
        if (dataForClient.source == 'hong_duc') dataForClient.patient_code = profileInfo.his_profile.patient_code;
        else if (dataForClient.source == 'ung_buou') dataForClient.patient_code = profileInfo.ung_buou.patient_code;
        else if (dataForClient.source == 'nhi_dong')
          dataForClient.patient_code =
            profileInfo.nhi_dong && profileInfo.nhi_dong.patient_code ? profileInfo.nhi_dong.patient_code : '';
      }
      if (dataForClient.source == 'hong_duc') {
        if (dataForClient.num_order == 0) delete dataForClient.num_order;
        dataForClient.clinic = dataForClient.room_num;
      }
      scheduleSources.forEach(source => {
        if (dataForClient.source === source.key) {
          dataForClient.source = {
            name: source.name,
            key: source.key,
            guide: source.guide,
            address: source.address,
            allow_cancel: source.allow_cancel,
            msg_cancel: source.msg_cancel,
            note: source.note
          };
        }
      });
      let userBook = await UserModel.Model.findOne({ _id: dataForClient.user }, { username: 1 });
      if (userBook) dataForClient['user'] = userBook;
      var invoice = await invoiceModel.Model.findOne({
        cashType: 'out',
        invoiceType: 'schedule_appointment',
        schedule_appointment_id: dataForClient._id
      });

      if (invoice) dataForClient['invoice'] = invoice;
      if (dataForClient.source.key == 'nhi_dong') {
        delete dataForClient.exam_area;
        dataForClient.suggest_time = new Date(
          moment(moment(dataForClient.appoint_date).format('MM/DD/YYYY') + ' ' + dataForClient.time, 'MM/DD/YYYY HH:mm')
        );
      }

      if (dataForClient.source.key == 'ung_buou' && dataForClient.room_num) {
        //dataForClient =JSON.parse(JSON.stringify(dataForClient));
        dataForClient.clinic = dataForClient.room_num;
      }
      Helper.successHandler(res, true, 200, dataForClient);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  },
  CheckRegister: async function (req, res, next) {
    try {
      var query = req.query || {};
      var user = req.user;
      if (!query.source || !user)
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

      if (query.source == 'nhi_dong') {
        query.exam_area = '5c9873611f1f1d9603c67296';
        // query.room = "5ce5012243edc296166c7061"
      }

      var sources = await SourceService.List();
      var source = sources.filter(item => item.key == query.source);

      if (!source || source.length == 0)
        return Helper.successHandler(res, true, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

      var isRegisted = await CheckRegister(query.source, query);
      // if (!isRegisted || isRegisted.error) {
      //   let errorMessage = isRegisted.error && isRegisted.msg ? isRegisted.msg : false;
      //   return Helper.successHandler(
      //     res,
      //     false,
      //     500,
      //     {},
      //     ErrUtil.GetERR("CanNotRegisted", "en", errorMessage)
      //   );
      // }
      // Check promotion
      let filter = {
        buyer: user._id,
        status: 'new',
        expire: { $gte: new Date() }
      };
      //------- ExchangeId -----
      if (query.exchangeId) {
        let exchangeFind = await ExchangeModel.Model.findById(query.exchangeId);
        if (!exchangeFind) throw new CustomError('ProblemData', 'vi', 'Khuyến mãi đã chọn không hợp lệ');
        query.promotion_id = exchangeFind.promotion;
      }
      //----- End ExchangeId ----

      if (query.promotion_id) {
        let promotionResult = await PromotionModel.Model.findById(query.promotion_id);
        filter.promotion = promotionResult._id;
      }
      console.log('filter ====================', filter);

      var exchanges = await ExchangeModel.Model.aggregate([
        {
          $match: filter
        },
        {
          $lookup: {
            from: 'promotion_new',
            localField: 'promotion',
            foreignField: '_id',
            as: 'promotion'
          }
        },
        {
          $unwind: { path: '$promotion', preserveNullAndEmptyArrays: true }
        },
        {
          $match: {
            'promotion.serviceType': 'schedule_appointment',
            'promotion.source': query.source
          }
        },
        {
          $sort: { created_time: -1 }
        }
      ]);
      console.log('exchanges ====================', exchanges);

      var promotion = null;
      if (exchanges.length > 0) promotion = exchanges[0].promotion;

      var price = source[0].price;
      var examFee = await GetHospitalPrice(
        query.source,
        query.exam_area,
        query.exam_type,
        query.doctor,
        query.payment,
        query.profile,
        query.num_insurrance
      );

      var bookPrice = price;

      var payment = 0;
      if (examFee) price += examFee;
      if (bookPrice != 0) {
        payment = CheckPromotionDiscount(price, promotion);
      } else {
        payment = price;
      }
      if (payment < 0) payment = 0;
      let resp = {
        message: ScheduleConst.RegisterMsg,
        price: price,
        discount: price - payment,
        payment: payment
      }
      //Res extra promotion info 
      if (exchanges.length > 0) {
        resp = promotionInfoHelper(resp, promotion, exchanges[0]);
      }

      return Helper.successHandler(res, true, 200, resp);
    } catch (ex) {
      console.error(ex);
      return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  },
  HisGetDetail: async function (req, res, next) {
    var params = req.params;
    if (!params || (!params.id && !params.code))
      return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

    var condition = null;
    if (params.id) condition = { _id: params.id };
    else condition = { code: params.code };
    var data = await scheduleAppointmentModel.findOne(condition);
    if (!data) {
      return Helper.successHandler(res, false, 200, {}, ErrUtil.GetERR('IdInvalid', 'en'));
    }

    data = JSON.parse(JSON.stringify(data));
    data.profile = await profileModel.Model.findOne({ _id: data.profile });
    data.exam_area = await ExamAreaModel.findOne({ _id: data.exam_area });

    var respData = {
      patient: {
        name: data.name,
        location: data.location,
        sex: data.sex,
        birthday: moment(data.profile_birthday).format('DD/MM/YYYY'),
        patient_code: data.profile.his_profile.patient_code,
        num_insurrance: data.num_insurrance
      },
      appointment: {
        reason: data.reason,
        appoint_date: moment(data.appoint_date).format('DD/MM/YYYY hh:mm'),
        status: data.status,
        exam_area: data.exam_area ? data.exam_area.name : '',
        clinic: data.clinic,
        num_order: data.num_order
      }
    };

    Helper.successHandler(res, true, 200, respData);
  },
  Cancel_Appoint: async function (req, res, next) {
    try {
      var params = req.params;
      var his_token = req.headers.his_token || req.query.his_token;
      var user = req.user;
      if (!params.id) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

      var appoint = await scheduleAppointmentModel.findOne({
        _id: params.id,
        $or: [{ status: 'registed' }, { status: 'paid' }, { status: 'draft' }]
      });
      if (!appoint) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('IdInvalid', 'en'));

      var invoice = await invoiceModel.Model.findOne({
        schedule_appointment_id: appoint._id,
        invoiceType: 'schedule_appointment'
      });

      /* Check policy to cancel 
        Policy just for patient 
        Cancel from web no check policy 
      */

      var rate = 1;
      if (user && user.type == 3 && (!his_token || his_token == '')) {
        var offsetTime = new Date().getTime() - appoint.created_time.getTime(); // milisecond
        var allowCancel = false;
        //var limitDate = moment(moment().format('YYYY' + '/' +moment().format('YYYY')+ ).add(ScheduleConst)
        console.log('offset time =', offsetTime);
        // console.log(
        //   "TIME_CANCEL_FREE ",
        //   ScheduleConst.TIME_CANCEL_FREE * 60 * 1000
        // );
        // console.log(
        //   "NOT_ALLOW_CANCEL_AFTER  ",
        //   ScheduleConst.NOT_ALLOW_CANCEL_AFTER * 60 * 60 * 1000
        // );
        // console.log(
        //   "NOT_ALLOW_CANCEL_BEFORE_EXAM ",
        //   ScheduleConst.NOT_ALLOW_CANCEL_BEFORE_EXAM * 60 * 60 * 1000
        // );
        var cancelCount = scheduleAppointmentModel.count({
          cancel_by: user._id
        });

        if (offsetTime < ScheduleConst.TIME_CANCEL_FREE * 60 * 1000) {
          if (cancelCount >= ScheduleConst.CANCEL_LIMIT) {
            rate = ScheduleConst.RATE_CANCEL_REFUND;
          }
          allowCancel = true;
        }

        // NOT_ALLOW_CANCEL_BEFORE_EXAM
        // Priority
        var beforeExam = new Date(appoint.appoint_date).getTime() - new Date().getTime();
        console.log('beforeExam ', beforeExam);
        console.log('NOT_ALLOW_CANCEL_BEFORE_EXAM', ScheduleConst.NOT_ALLOW_CANCEL_BEFORE_EXAM * 60 * 60 * 1000);
        if (
          beforeExam < ScheduleConst.NOT_ALLOW_CANCEL_BEFORE_EXAM * 60 * 60 * 1000 &&
          offsetTime > ScheduleConst.TIME_CANCEL_FREE * 60 * 1000
        ) {
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR('ProblemData', 'en', 'Đã quá thời hạn hủy đặt khám.Bạn không thể hủy đặt khám được nữa.')
          );
        }
        console.log('TIME_CANCEL_FREE', ScheduleConst.TIME_CANCEL_FREE * 60 * 1000);
        // console.log('NOT_ALLOW_CANCEL_AFTER',ScheduleConst.NOT_ALLOW_CANCEL_AFTER * 60 * 60 * 1000);
        if (
          offsetTime > ScheduleConst.TIME_CANCEL_FREE * 60 * 1000 &&
          offsetTime < ScheduleConst.NOT_ALLOW_CANCEL_AFTER * 60 * 60 * 1000
        ) {
          rate = ScheduleConst.RATE_CANCEL_REFUND;
          allowCancel = true;
        }
        console.log('NOT_ALLOW_CANCEL_AFTER', ScheduleConst.NOT_ALLOW_CANCEL_AFTER * 60 * 60 * 1000);
        if (offsetTime > ScheduleConst.NOT_ALLOW_CANCEL_AFTER * 60 * 60 * 1000) {
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR('ProblemData', 'en', 'Đã quá thời hạn hủy đặt khám.Bạn không thể hủy đặt khám được nữa.')
          );
        }
      }

      var isCancel = false;
      console.log('invoice', invoice, 'isCancel', isCancel, 'appoint', appoint);

      if (invoice) {
        if (appoint.status != 'paid') {
          if (appoint.source == 'hong_duc') {
            // for Hong Duc
            isCancel = await CancelHongDuc(appoint);
          } else if (appoint.source == 'ung_buou') {
            // for Ung Buou
            isCancel = await CancelUngBuou(appoint);
          } else if (appoint.source == 'nhi_dong') {
            isCancel = await CancelNhiDong(appoint);
          } else if (appoint.source == 'drkhoa') {
            isCancel = await CancelDrKhoa(appoint);
          }
        } else {
          isCancel = true;
        }

        if (!isCancel) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));

        var isRefund = true;
        invoice.amount_refund = invoice.amount_refund || 0;
        if (invoice.amount_refund && invoice.amount_refund > 0) {
          isRefund = false;
        }

        if (invoice.status != 'paid') {
          isRefund = false;
        }
        console.log('isRefund', isRefund);
        if (isRefund) {
          var refund = await CreateRefund(appoint, invoice, rate);
          if (!refund) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));

          var dataUpdate = {
            status: 'refund'
          };

          if (user) dataUpdate.cancel_by = user._id;
          if (his_token && his_token != '') dataUpdate.cancel_by_his = true;
          var update = await scheduleAppointmentModel.update(
            { _id: appoint._id },
            {
              $set: dataUpdate,
              $addToSet: {
                update: {
                  date: new Date(),
                  action: 'refund'
                }
              }
            }
          );
        } else {
          var update = await scheduleAppointmentModel.update(
            { _id: appoint._id },
            {
              $set: {
                status: 'cancel',
                cancel_by: user._id
              },
              $addToSet: {
                update: {
                  date: new Date(),
                  action: 'cancel'
                }
              }
            }
          );
        }

        if (!update) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));

        Helper.successHandler(res, true, 200, update);
      }
    } catch (ex) {
      console.log(ex);
      return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  },
  /*
   * Check Insurrane
   * @author Minh Phu
   * @param query { Object }
   * @param query.profile { String } ID of profile.
   * @param query.num_insurrance { String } Number of Insurrance.
   */
  CheckInsurrance: async function (req, res, next) {
    try {
      var query = req.query || {};
      var user = req.user;
      if (query.num_insurrance) {
        if ((!query.profile && (!query.name || !query.birthday)) || !query.num_insurrance) {
          return Helper.successHandler(res, true, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));
        }
      }
      if (query.source == 'nhi_dong') {
        // neu la nhi dong set room mac dinh
        query.exam_area = '5c9873611f1f1d9603c67296';
        // query.room = "5ce5012243edc296166c7061"
      }

      console.log('query =', query);

      const disableDate = ['23/01', '24/01', '25/01', '26/01', '27/01', '28/01', '29/01'];
      if (query.appoint_date) {
        var toDay = moment(query.appoint_date).format('DD/MM');

        if (disableDate.indexOf(toDay) > -1) {
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR('ProblemData', 'vi', 'Bệnh viện nghỉ tết từ 23/01 - 31/01. Vui lòng đặt các ngày khác.')
          );
        }
      }

      var profile = null;
      if (query.profile) {
        profile = await profileModel.Model.findOne({ _id: query.profile });
        if (!profile) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('IdInvalid', 'en'));

        // Check exist
        if (query.appoint_date && query.time) {
          var begin = moment(query.appoint_date);
          var end = moment(query.appoint_date).add(24, 'hours');
          var checkExistCond = {
            appoint_date: {
              $gte: new Date(begin),
              $lte: new Date(end)
            },
            status: 'registed',
            time: query.time,
            profile: profile._id
          };
          console.log(JSON.stringify(checkExistCond));
          var exist = await scheduleAppointmentModel.findOne(checkExistCond);

          if (exist && exist._id)
            return Helper.successHandler(
              res,
              false,
              500,
              {},
              ErrUtil.GetERR('ProblemData', 'vi', 'Bạn đã đăng kí khung giờ này. Vui lòng kiểm tra lại')
            );
        }
      }

      // const disableDate = [
      //   '22/01',
      //   '23/01',
      //   '24/01',
      //   '25/01',
      //   '26/01',
      //   '27/01',
      //   '28/01',
      //   '29/01',
      //   '30/01',
      //   '31/01'
      // ]
      if (query.appoint_date) {
        var toDay = moment(query.appoint_date).format('DD/MM');

        if (disableDate.indexOf(toDay) > -1) {
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR('ProblemData', 'vi', 'Bệnh viện nghỉ tết từ 23/01 - 31/01. Vui lòng đặt các ngày khác.')
          );
        }
      }

      let checkDateValid = checkDateValidFunc(query.source, query.speciality, query.appoint_date, query.time);
      if (!checkDateValid)
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("ProblemData", 'vi', 'Thời gian đặt khám không hợp lệ.Vui lòng kiểm tra lại ngày giờ'));

      if (query.num_insurrance) {
        if (query.name && query.birthday) {
          profile = {
            name: query.name,
            birthday: query.birthday
          };
        }

        var data = {
          hoTen:
            profile.name && profile.name.trim() != '' ? profile.name : profile.last_name + ' ' + profile.first_name,
          ngaySinh: moment(profile.birthday).format('DD/MM/YYYY'),
          maThe: query.num_insurrance
        };

        var resp = await InsuranceUtil.GetInsuranceInfo(data);
        if (query.source && (query.source == 'hong_duc' || query.source == 'drkhoa')) {
          if (query.exam_type && query.exam_type != 'bhyt')
            resp = {
              result: true,
              message: '',
              data_response: {
                name: '',
                sex: '',
                birthday: '',
                expire: '',
                CodeHos: ''
              }
            };
        }

        if (!resp.result)
          return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InsurranceError', 'vi', resp.message));

        var insurranceInfo = resp.data_response;
        // Log schedule create to access times
        if (query.source) {
          var logResult = await LogScheduleService.Create({
            source: query.source,
            exam_area: query.exam_area || null,
            appoint_date: new Date(query.appoint_date) || null,
            time: query.time || null,
            user: user._id
          });

          console.log('logResult =', logResult);
        }
        if (query.source == 'ung_buou') {
          if (profile)
            var resp = await CheckUngBuou(query.exam_area, query.appoint_date, {
              time: query.time,
              profileId: profile ? profile._id : null,
              speciality: query.speciality
            });
          if (!resp || !resp.result)
            if (resp.resp && resp.resp.error && resp.resp.error.code == 'DISABLE_DATE')
              return Helper.successHandler(
                res,
                false,
                500,
                resp.resp,
                ErrUtil.GetERR('ProblemData', 'vi', resp.resp.error.message)
              );
            else
              return Helper.successHandler(
                res,
                false,
                500,
                resp.resp,
                ErrUtil.GetERR('ProblemData', 'vi', 'Thông tin đăng kí hoăc ngày đăng kí đã đầy.Vui lòng đăng kí lại.')
              );
        } else if (query.source == 'hong_duc') {
          var resp = await CheckHongDuc(query.exam_area, query.appoint_date, {
            time: query.time
          });
          console.log('resp ==', resp);
          if (!resp || !resp.result)
            if (resp.resp && resp.resp.error && resp.resp.error.code == 'DISABLE_DATE')
              return Helper.successHandler(
                res,
                false,
                500,
                resp.resp,
                ErrUtil.GetERR('ProblemData', 'vi', resp.resp.error.message)
              );
            else
              return Helper.successHandler(
                res,
                false,
                500,
                resp.resp,
                ErrUtil.GetERR('ProblemData', 'vi', 'Thông tin đăng kí hoăc ngày đăng kí đã đầy.Vui lòng đăng kí lại.')
              );
        }

        return Helper.successHandler(res, true, 200, {
          name: insurranceInfo.hoTen,
          sex: insurranceInfo.gioiTinh,
          birthday: insurranceInfo.ngaySinh,
          expire: insurranceInfo.gtTheDenMoi,
          CodeHos: insurranceInfo.maDKBDMoi // Mã Đk ban đầu mới (Mã BV)
        });
      } else {
        // Log schedule create to access times
        if (query.source) {
          console.log('query ', query);
          var logResult = await LogScheduleService.Create({
            source: query.source,
            exam_area: query.exam_area || null,
            appoint_date: new Date(query.appoint_date) || null,
            time: query.time || null,
            user: user._id
          });

          console.log('logResult =', logResult);
        }

        if (query.source == 'ung_buou') {
          var resp = await CheckUngBuou(query.exam_area, query.appoint_date, {
            time: query.time,
            profileId: query.profile || null,
            speciality: query.speciality
          });
          if (!resp || !resp.result)
            if (resp.resp && resp.resp.error && resp.resp.error.code == 'DISABLE_DATE')
              return Helper.successHandler(
                res,
                false,
                500,
                resp.resp,
                ErrUtil.GetERR('ProblemData', 'vi', resp.resp.error.message)
              );

          if (resp.result) return Helper.successHandler(res, true, 200, resp);
          else
            return Helper.successHandler(
              res,
              false,
              500,
              resp.resp,
              ErrUtil.GetERR(
                'ProblemData',
                'vi',
                'Thông tin đăng kí không đúng hoặc ngày đăng kí đã đầy.Vui lòng đăng kí lại.'
              )
            );
        } else if (query.source == 'hong_duc') {
          var resp = await CheckHongDuc(query.exam_area, query.appoint_date, {
            time: query.time
          });
          if (
            query.exam_type &&
            query.exam_type == 'bhyt' &&
            (!query.num_insurrance || query.num_insurrance.trim() == '')
          )
            return Helper.successHandler(
              res,
              false,
              500,
              resp.resp,
              ErrUtil.GetERR('ProblemData', 'vi', 'Bạn phải điền mã số BHYT.')
            );
          console.log('resp ==', resp);
          if (!resp || !resp.result)
            if (resp.resp && resp.resp.error && resp.resp.error.code == 'DISABLE_DATE')
              return Helper.successHandler(
                res,
                false,
                500,
                resp.resp,
                ErrUtil.GetERR('ProblemData', 'vi', resp.resp.error.message)
              );

          return Helper.successHandler(res, true, 200, {});
        } else if (query.source == 'nhi_dong') {
          var weight = query.weight ? query.weight : false;
          var height = query.height ? query.height : false;
          var resp = await CheckNhiDong(query.exam_area, query.appoint_date, {
            room: query.room,
            time: query.time,
            profile: profile,
            weight: weight,
            height: height,
            user_id: user._id,
            reason: query.reason ? query.reason : false
          });

          if (!resp) return Helper.successHandler(res, false, 500, resp.resp, ErrUtil.GetERR('ProblemData', 'vi'));

          if (!resp.result)
            return Helper.successHandler(
              res,
              false,
              500,
              resp.resp,
              ErrUtil.GetERR('ProblemData', 'vi', resp.resp.error.message)
            );
          return Helper.successHandler(res, true, 200, {});
        } else if (query.source == 'drkhoa') {
          var resp = await CheckDrKhoa(query.exam_area, query.appoint_date, {
            time: query.time
          });
          if (
            query.exam_type &&
            query.exam_type == 'bhyt' &&
            (!query.num_insurrance || query.num_insurrance.trim() == '')
          )
            return Helper.successHandler(
              res,
              false,
              500,
              resp.resp,
              ErrUtil.GetERR('ProblemData', 'vi', 'Bạn phải điền mã số BHYT.')
            );
          console.log('resp ==', resp);
          if (!resp || !resp.result)
            if (resp.resp && resp.resp.error && resp.resp.error.code == 'DISABLE_DATE')
              return Helper.successHandler(
                res,
                false,
                500,
                resp.resp,
                ErrUtil.GetERR('ProblemData', 'vi', resp.resp.error.message)
              );

          return Helper.successHandler(res, true, 200, {});
        }
      }
    } catch (ex) {
      console.error(ex);
      return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  },
  RegisterAgain: async function (req, res, next) {
    try {
      var params = req.params;
      var user = req.user;
      if (!params || !params.id) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));

      var appt = await scheduleAppointmentModel.findOne({ _id: params.id });

      if (!appt) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));

      var isRegisted = await CheckRegister(appt.source);
      if (!isRegisted || isRegisted.error) {
        let errorMessage = isRegisted.error && isRegisted.msg ? isRegisted.msg : false;
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('CanNotRegisted', 'en', errorMessage));
      }
      // Just register again if status = fail
      if (appt.status != 'fail')
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('CanNotRegisted', 'en'));

      var invoice = await invoiceModel.Model.findOne({
        cashType: 'out',
        invoiceType: 'schedule_appointment',
        schedule_appointment_id: appt._id
      });
      var userBook = await UserModel.Model.findOne({ _id: appt.user });

      // If not have invoice then create invoice and register
      if (!invoice) {
        let servicePrice = null;
        scheduleSources.forEach(source => {
          if (app.source === source.key) {
            servicePrice = source.price;
          }
        });
        var account = accountModel.Model.findOne({ user: appt.user });
        const { balance } = account;
        var exchanges = await ExchangeModel.Model.aggregate([
          {
            $match: {
              buyer: userBook._id,
              status: 'new',
              expire: { $gte: new Date() }
            }
          },
          {
            $lookup: {
              from: 'promotion_new',
              localField: 'promotion',
              foreignField: '_id',
              as: 'promotion'
            }
          },
          {
            $unwind: { path: '$promotion', preserveNullAndEmptyArrays: true }
          },
          {
            $match: {
              'promotion.serviceType': 'schedule_appointment',
              'promotion.source': data.source
            }
          },
          {
            $sort: { created_time: -1 }
          }
        ]);

        var promotion = null;
        if (exchanges.length > 0) promotion = exchanges[0].promotion;

        var payment = CheckPromotionDiscount(servicePrice, promotion);
        console.log('payment price ', payment);
        if (balance < payment) {
          Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('', 'en', "Your's balance is not enough !"));
        }

        var newInvoice = {
          creator: userBook._id,
          user: userBook._id,
          cashType: 'out',
          invoiceType: 'schedule_appointment',
          schedule_appointment_id: appt._id,
          originCredit: servicePrice,
          discountMoney: servicePrice - payment,
          discountCredit: servicePrice - payment,
          totalCredit: payment,
          originMoney: servicePrice,
          totalMoney: payment
        };

        invoice = await invoiceModel.Model.create(newInvoice);
        if (exchanges.length > 0)
          var updateExchange = await ExchangeModel.Model.update(
            { _id: exchanges[0]._id },
            {
              $set: {
                status: 'used'
              },
              $addToSet: {
                update_time: {
                  time: new Date(),
                  type: 'use_code'
                }
              }
            }
          );
      }

      var result = await SendToOther(appt.source, appt);
      if (!result || result.error) {
        let newStatus = { status: 'fail' };
        let errorMessage = result.error && result.msg ? result.msg : false;
        if (errorMessage) {
          newStatus = { status: 'fail', error_msg: errorMessage };
        }
        let updatedAppoint = await scheduleAppointmentModel.findOneAndUpdate(
          {
            _id: appt._id
          },
          {
            $set: newStatus
          },
          { new: true }
        );
        return Helper.successHandler(
          res,
          false,
          500,
          updatedAppoint,
          ErrUtil.GetERR('ProblemData', 'vi', errorMessage)
        );
      } else {
        var send = await SendNoti(appt._id);
        if (invoice && invoice.status == 'new') {
          var paymentInfo = await invoiceService.PaymentInvoice(invoice._id);
        }

        return Helper.successHandler(res, true, 200, result);
      }
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    }
  },
  GetInsuranceInfo: async function (req, res, next) {
    try {
      var query = req.query || {};
      var data = {
        hoTen: query.name,
        ngaySinh: query.birthday,
        maThe: query.num_insurrance
      };

      var resp = await InsuranceUtil.GetInsuranceInfo(data);
      if (!resp) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    }
  },
  CheckKhoaNoi4: async function (req, res, next) {
    try {
      var query = req.query || {};
      if (!query.profile)
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', 'Dữ liệu chưa đủ.'));

      if (query.source == 'ung_buou') {
        var profile = await profileModel.Model.findOne({ _id: query.profile });

        if (!profile)
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR('ProblemData', 'vi', 'Hồ sơ bênh nhân không đúng.')
          );

        var url = ScheduleConst.Check_Patient_Info_UB;
        var dataReq = {
          MaYTe: '',
          HoTen: '',
          GioiTinh: '',
          NamSinh: '',
          MaTinhThanh: ''
        };

        if (profile.ung_buou && profile.ung_buou.patient_code) {
          dataReq.MaYTe = profile.ung_buou.patient_code;
          var resp = await Helper.RequestPromise({
            url: url,
            method: 'POST',
            body: dataReq,
            json: true
          });

          var result = {};

          if (resp) {
            if (resp.code && resp.code == '200' && resp.detail) {
              resp.detail.forEach(item => {
                result = {
                  patient_code: item.MaYTe,
                  name: item.TenBenhNhan,
                  sex: item.GioiTinh == 'T' ? 'male' : 'female',
                  birthday: item.NamSinh,
                  // relative: Helper.ConvertVni2Uni((item.NguoiThan || '').trim()),
                  // phone: item.phone_number,
                  full_address: item.DiaChi,
                  ub_profile_code: item.SoHoSo // Mã HS UB
                };
              });
            }
          }

          if (result && result.ub_profile_code && result.ub_profile_code.trim() != '') {
            return Helper.successHandler(res, true, 200, { ub_profile_code: result.ub_profile_code });
          }

          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR(
              'UBMaHSNotFound',
              'vi',
              'Mã hồ sơ của bạn không phù hợp. Vui lòng liên hệ Khoa nội 4 để đc cung cấp số hồ sơ chính xác.'
            )
          );
        } else {
          return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('PatientCodeInvalid', 'vi'));
        }
      }
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  UpdateUBInfo: async function (req, res, next) {
    try {
      var params = req.params;
      var databody = req.body && req.body.one_health_msg ? req.body.one_health_msg : null;
      var data = {
        num_order: databody.num_order,
        room_num: databody.room_num,
        status: databody.status,
        patient_code: databody.patient_code,
        suggest_time: databody.suggest_time
      };
      console.log('UpdateUBInfo ==', data);
      if (!params.code && !data) {
        return Helper.successHandler(res, false, 400, {}, ErrUtil.GetERR('InvalidFormat', 'vi'));
      }

      var appt = await scheduleAppointmentModel.findOne({ code: params.code });

      // format UB : 7:30-8:00 or & 7:30
      if (data.suggest_time) {
        if (data.suggest_time.indexOf('-') > -1) {
          let arrTime = data.suggest_time.split('-');
          if (arrTime.length > 1) {
            var strSuggest = `${moment(appt.appoint_date).format('MM/DD/YYYY')} ${arrTime[0]}`;
            data.suggest_time = new Date(moment(strSuggest, 'MM/DD/YYYY HH:mm'));
          }
        } else {
          var strSuggest = `${moment(appt.appoint_date).format('MM/DD/YYYY')} ${data.suggest_time}`;
          data.suggest_time = new Date(moment(strSuggest, 'MM/DD/YYYY HH:mm'));
        }
      }

      let changeRegis = ['paid', 'registed'];

      if (data.status == 'registed' && changeRegis.indexOf(appt.status) == -1) {
        return Helper.successHandler(res, false, 400, {}, ErrUtil.GetERR('CanNotRegisted', 'vi'));
      }

      if (data.patient_code) {
        var update = await profileModel.Model.update(
          {
            _id: appt.profile
          },
          {
            $set: {
              ung_buou: {
                patient_code: data.patient_code
              }
            }
          }
        );
      }
      var newAppt = await scheduleAppointmentModel.findOneAndUpdate(
        {
          code: appt.code
        },
        {
          $set: data
        },
        { new: true }
      );

      if (appt.status == 'paid' && newAppt.status == 'registed') {
        // Send Noti STT
        var send = SendNoti(newAppt._id).then(suc => { });
      }

      return Helper.successHandler(res, true, 200, newAppt);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  GetUngBuou: async function (req, res, next) {
    try {
      var params = req.params;
      if (!params || (!params.id && !params.code))
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

      var condition = null;
      if (params.id) condition = { _id: params.id };
      else condition = { code: params.code };
      var data = await scheduleAppointmentModel.findOne(condition);
      if (!data) {
        return Helper.successHandler(res, false, 200, {}, ErrUtil.GetERR('IdInvalid', 'en'));
      }

      // console.log("data ==",data )
      let dataForClient = JSON.parse(JSON.stringify(data));
      if (dataForClient.exam_area) {
        var examArea = await ExamAreaModel.findOne({ _id: data.exam_area });
        dataForClient.exam_area = examArea;
      }

      if (dataForClient.exam_type) {
        var examTypes = await ExamTypeService.List({
          source: dataForClient.source,
          load_all: true
        });
        examTypes.forEach(item => {
          if (dataForClient.exam_type == item.type) dataForClient.exam_type = item;
        });
      }

      let profileInfo = await profileModel.Model.findOne({
        _id: dataForClient.profile
      });
      dataForClient['profile_birthday'] = profileInfo.birthday;
      dataForClient['profile'] = profileInfo;
      if (!dataForClient.patient_code || dataForClient.patient_code.trim() == '') {
        if (dataForClient.source == 'hong_duc') dataForClient.patient_code = profileInfo.his_profile.patient_code;
        else if (dataForClient.source == 'ung_buou') dataForClient.patient_code = profileInfo.ung_buou.patient_code;
        else if (dataForClient.source == 'nhi_dong')
          dataForClient.patient_code =
            profileInfo.nhi_dong && profileInfo.nhi_dong.patient_code ? profileInfo.nhi_dong.patient_code : '';
      }
      if (dataForClient.source == 'hong_duc') {
        if (dataForClient.num_order == 0) delete dataForClient.num_order;
        dataForClient.clinic = dataForClient.room_num;
      }
      scheduleSources.forEach(source => {
        if (dataForClient.source === source.key) {
          dataForClient.source = {
            name: source.name,
            key: source.key,
            guide: source.guide,
            address: source.address,
            allow_cancel: source.allow_cancel,
            msg_cancel: source.msg_cancel,
            note: source.note
          };
        }
      });
      let userBook = await UserModel.Model.findOne({ _id: dataForClient.user }, { username: 1 });
      if (userBook) dataForClient['user'] = userBook;
      var invoice = await invoiceModel.Model.findOne({
        cashType: 'out',
        invoiceType: 'schedule_appointment',
        schedule_appointment_id: dataForClient._id
      });

      if (invoice) dataForClient['invoice'] = invoice;
      if (dataForClient.source.key == 'nhi_dong') {
        delete dataForClient.exam_area;
        dataForClient.suggest_time = new Date(
          moment(moment(dataForClient.appoint_date).format('MM/DD/YYYY') + ' ' + dataForClient.time, 'MM/DD/YYYY HH:mm')
        );
      }

      if (dataForClient.source.key == 'ung_buou' && dataForClient.room_num) {
        //dataForClient =JSON.parse(JSON.stringify(dataForClient));
        dataForClient.clinic = dataForClient.room_num;
      }

      var ubLocation = JSON.parse(JSON.stringify(dataForClient.profile.location));

      var province = await ProvinceModel.FindProvinceWithHDId(dataForClient.profile.location.province.province_id);
      var district = await DistrictModel.FindDistrictWithHDId(dataForClient.profile.location.district.district_id);
      var ward = await WardModel.FindOneByIdWithPromise(dataForClient.profile.location.ward.ward_id);
      if (province && province.length > 0) {
        ubLocation.province = province[0];
      }

      if (district && district.length > 0) {
        ubLocation.district = district[0];
      }

      if (ward && ward.length > 0) {
        ubLocation.ward = ward[0];
      }

      ubLocation.full_address = `${ubLocation.address},${ubLocation.ward.vi_name},${ubLocation.district.vi_name},${ubLocation.province.vi_name}`;

      var dataClientUB = {
        code: dataForClient.code,
        appoint_date: moment(dataForClient.appoint_date).format('DD/MM/YYYY'),
        patient_code: dataForClient.patient_code,
        exam_area: {
          name: dataForClient.exam_area.name,
          ung_buou: dataForClient.exam_area.ung_buou
        },
        exam_type: {
          name: dataForClient.exam_type.name,
          type: dataForClient.exam_type.type
        },
        profile: {
          sex: dataForClient.profile.sex,
          birthday: moment(dataForClient.profile.birthday).format('DD/MM/YYYY'),
          name: dataForClient.profile.name,
          phone: dataForClient.profile.phone,
          patient_code: dataForClient.profile.ung_buou.patient_code,
          location: ubLocation
        },
        reason: dataForClient.reason,
        created_time: moment(dataForClient.created_time).format('DD/MM/YYYY HH:mm')
      };
      Helper.successHandler(res, true, 200, dataClientUB);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  GetListUngBuou: async function (req, res, next) {
    try {
      var query = req.query || {};
      query = Helper.DefaultListOption(query);
      query.source = 'ung_buou';
      let condition = {
        source: query.source
      };

      if (query.status) {
        condition.status = query.status;
      }

      let listStatus = ['draft', 'paid', 'registed', 'done', 'fail', 'refund', 'cancel', 'expire'];
      let list = await scheduleAppointmentModel.aggregate([
        {
          $match: condition
        },
        {
          $sort: { created_time: -1 }
        },
        {
          $skip: query.skip
        },
        {
          $limit: query.limit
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
          $unwind: { path: '$profile', preserveNullAndEmptyArrays: true, includeArrayIndex: 'arrayIndex' }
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
        }
      ]);

      let total = await scheduleAppointmentModel.count(condition);
      let reportQuery = {
        _id: ''
      };

      listStatus.forEach(item => {
        reportQuery[item] = {
          $sum: {
            $cond: [
              {
                $eq: ['$status', item]
              },
              1,
              0
            ]
          }
        };
      });

      let report = await scheduleAppointmentModel.aggregate([
        {
          $match: condition
        },
        {
          $group: reportQuery
        }
      ]);

      listAppt = [];
      for (let i = 0; i < list.length; i++) {
        let item = list[i];
        let ubLocation = JSON.parse(JSON.stringify(item.profile.location));

        let province = await ProvinceModel.FindProvinceWithHDId(item.profile.location.province.province_id);
        let district = await DistrictModel.FindDistrictWithHDId(item.profile.location.district.district_id);
        let ward = await WardModel.FindOneByIdWithPromise(item.profile.location.ward.ward_id);
        if (province && province.length > 0) {
          ubLocation.province = province[0];
        }

        if (district && district.length > 0) {
          ubLocation.district = district[0];
        }

        if (ward && ward.length > 0) {
          ubLocation.ward = ward[0];
        }

        ubLocation.full_address = `${ubLocation.address},${ubLocation.ward.vi_name},${ubLocation.district.vi_name},${ubLocation.province.vi_name}`;

        let dataClientUB = {
          code: item.code,
          appoint_date: moment(item.appoint_date).format('DD/MM/YYYY'),
          patient_code: item.patient_code,
          exam_area: {
            name: item.exam_area.name,
            ung_buou: item.exam_area.ung_buou
          },
          exam_type: {
            name: item.exam_type.name,
            type: item.exam_type.type
          },
          profile: {
            sex: item.profile.sex,
            birthday: moment(item.profile.birthday).format('DD/MM/YYYY'),
            name: item.profile.name,
            phone: item.profile.phone,
            patient_code: item.profile && item.profile.ung_buou ? item.profile.ung_buou.patient_code : '',
            location: ubLocation
          },
          reason: item.reason,
          created_time: moment(item.created_time).format('DD/MM/YYYY HH:mm')
        };

        listAppt.push(dataClientUB);
      }

      let clientData = {
        list: listAppt,
        total: total,
        report: report[0]
      };

      Helper.successHandler(res, true, 200, clientData);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    }
  },
  SendNotiForAppt: async function (req, res, next) {
    try {
      var params = req.params || {};
      if (!params.id) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));

      var appt = await scheduleAppointmentModel.findOne({ _id: params.id });
      if (!appt) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('IdInvalid'));

      var result = await SendNoti(appt._id);
      Helper.successHandler(res, true, 200, result);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    }
  }
};

async function CreateRefund(appoint, invoice, rate) {
  rate = rate || 1;
  // Create invoice refund
  var invRefund = new invoiceModel.Model({
    invoiceType: 'refund_schedule_appointment',
    invoiceRefund: invoice._id,
    originCredit: Math.round(invoice.totalCredit * rate),
    originMoney: Math.round(invoice.totalCredit * rate),
    totalCredit: Math.round(invoice.totalCredit * rate),
    totalMoney: Math.round(invoice.totalMoney * rate),
    user: appoint.user,
    creator: appoint.user,
    cashType: 'in',
    payment: 'prepay',
    schedule_appointment_id: appoint._id,
    note: 'Hoàn tiền từ hệ thống'
  });

  var createRefund = await invoiceModel.Model.create(invRefund);
  if (createRefund) {
    var updateInv = await invoiceModel.Model.findOneAndUpdate(
      { _id: invoice._id },
      {
        $set: {
          isRefund: true,
          refundType: 'full_part',
          amount_refund: (invoice.amount_refund || 0) + createRefund.totalCredit
        }
      }
    );
    var result = await invoiceService.PaymentInvoice(createRefund._id);
    return result;
  }

  return false;
}

async function PostToOtherSystem(appointmentId) {
  var appoint = await scheduleAppointmentModel.findById(appointmentId);
  var dataInsert = {
    patient_name: appoint.name,
    birthday: appoint.birthday,
    sex: appoint.sex,
    clinic_id: appoint.clinic.id,
    speciality_id: appoint.speciality.id,
    doctor_id: applicationCache.doctor.id,
    appoint_date: appoint.appoint_time,
    created_time: appoint.created_time
  };

  // GET ADDRESS TO SAVE - TEST
  // var province = await sqlServer.Query(`select * from tabMaTinh where MATINH_BC = ${appoint.location.province.province_id}`);
  // var district = await sqlServer.Query(`seleect * from tabMaQuan where MAQUAN_BC = ${appoint.location.district.district_id}`);
  // var wardId = await MappingWardModel.findOne({ droh_id : appoint.location.ward.ward_id });
  // dataInsert.province_id =  province['MATINH'];
  // data.district_id = district['MAQUAN'];
  // data.ward_id = wardId;
  // data.address = appoint.location.address;

  var sqlInsert = `INSERT INTO tabAPPOINTMENT (
        PatientName,
        Birthday,
        Sex,
        ProvinceId,
        DistrictId,
        WardId,
        Address,
        ClinicNum,
        SpecialityId,
        DoctorId,
        AppointmentTime
    )
    VALUES (
        ${dataInsert.patient_name},
        ${dataInsert.birthday},
        ${dataInsert.sex},
        ${dataInsert.province_id},
        ${dataInsert.district_id},
        ${dataInsert.ward_id},
        ${dataInsert.address},
        ${dataInsert.clinic_id},
        ${dataInsert.speciality_id},
        ${dataInsert.doctor_id},
        ${dataInsert.appoint_date}
    );`;

  var created = await sqlServer.Query(sqlInsert);

  console.log('create == ', create);
  return created;
}

/* tabAPPOINTMENT */
// CREATE TABLE tabAPPOITMENT (
//     Id int,
//     PatientName varchar(255),
//     Birthday DateTime,
//     Sex int,
// 	ProvinceId  int,
// 	DistrictId  int,
// 	WardId  int,
// 	Address  varchar(255),
// 	ClinicId  int,
// 	SpecialityId  int,
// 	DoctorId int,
// 	AppointmentTime DateTime,
// );

// function Test (){
//     var user = await UserModel.Model.findOne({ username : '0904531347' });
//     var profile = await profileModel.Model.findOne({user : user._id, deleted : { $ne : true } });
//     var testData = {
//         user : user._id,
//         profile : profile._id,
//         name : profile.name,
//         birthday : profile.birhday,
//         sex : profile.sex,
//         location : profile.location,
//         sepeciality : {
//             id : '1',
//             name : 'Khoa khám bệnh'
//         },
//         clinic : "",
//         doctor : {},
//         appoint_time : {
//             date : Date.now,
//             time : '7:00-8:00'
//         },
//         source : 'nhi_dong',
//         code : 'ASP00001',
//         seq : 1
//     }

//     var url = "/"
// }

//
async function CheckRegister(source, data) {
  // Request Other
  var result = false;

  // If Request True
  if (source == 'nhi_dong') {
    if (!data.room) return false;

    var room = await ApptRoomModel.findOne({ _id: data.room });
    if (!room || !room._id || !room.nhi_dong) return false;
  } else if (source == 'ung_buou') {
    var exam = await ExamAreaModel.findOne({ _id: data.exam_area });
    if (exam && exam.ung_buou == 'KNO4') {
      //---------- Check Exam Type match & NgayKham & BuoiKham ----
      let date_appoint = moment(data.appoint_date).format('DD/MM/YYYY');
      let exam_type = data.exam_type == 1 ? 'khám Thường' : 'khám Dịch Vụ';
      let doctors = await UngBuouApi.GetDoctorsByFilter(data.doctor, date_appoint, data.exam_type, data.shift);

      if (doctors.length == 0) {
        doctors = await UngBuouApi.GetDoctorsByFilter(data.doctor, '', data.exam_type, '');
        let date_available = [];

        for (var i = 0; i < doctors.length; i++) {
          let doctor = doctors[i];
          date_available.push(moment(new Date(doctor.NgayKham)).format('DD/MM/YYYY'));
        }
        console.log('date_available', date_available);

        let errorMessage =
          date_available.length > 0
            ? 'Không có lịch khám cho dịch vụ ' + exam_type + '. Bạn có thể đặt vào ngày ' + date_available.toString()
            : 'Không có lịch khám cho dịch vụ ' + exam_type + '. Vui lòng chọn dịch vụ khám, hoặc chọn bác sỹ khác';

        return { error: true, msg: errorMessage };
      }
      //-----------------------------------------------------------

      //------- Check SoHoSo -------
      if (!data.ub_profile_code) {
        return { error: true, msg: 'Không tồn tại Số hồ sơ bệnh nhân' };
      }
      //----------------------------
    }
  }
  return (result = true);
}

async function SendToOther(source, appt, invId, payment) {
  try {
    var result = false;
    console.log('Call other ==');
    switch (source) {
      case 'ung_buou':
        if (ScheduleConst.ub_v2) result = await UngBuouBookScheduleV2(appt);
        else result = await UngBuouBookSchedule(appt);
        break;
      case 'hong_duc':
        result = await HongDucBookSchedule(appt, invId, payment);
        break;
      case 'nhi_dong':
        result = await NhiDongBookSchedule(appt);
        break;
      case 'drkhoa':
        result = await DrKhoaBookSchedule(appt);
        break;
    }

    if (result) {
      // Send Noti and SMS
    }

    return result;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}
// Check Have Order num
async function CheckUngBuou(examAreaId, appointDate, objParam) {
  try {
    console.log('appointDate ', appointDate);
    var dayOfWeek = moment(appointDate).day();
    console.log('dayOfWeek', dayOfWeek);
    var disablesDOW = false;
    var list = ScheduleConst.DISABLE_DATE_DAY_OF_WEEK;

    if (objParam.speciality && objParam.speciality == 'ngoai_gio') {
      return {
        result: true,
        resp: {}
      };
    }

    list.ung_buou.forEach(item => {
      if (item == dayOfWeek) disablesDOW = true;
    });

    if (objParam.speciality && objParam.speciality == 'ngoai_gio') {
      return {
        result: true,
        resp: {}
      };
    }

    if (disablesDOW)
      return {
        result: false,
        resp: {
          error: {
            code: 'DISABLE_DATE',
            message: 'Ngày bệnh viện không làm việc vui lòng đặt ngày khác.'
          }
        }
      };
    var examArea = await ExamAreaModel.findOne({ _id: examAreaId });

    if (examArea.ung_buou && examArea.ung_buou == 'KNO4') {
      return {
        result: true,
        resp: {}
      };
    }

    if (!examArea)
      return {
        result: false,
        resp: {}
      };

    var appointDate = moment(appointDate);

    if (objParam.time) {
      var time = ParseTime(objParam.time);
      if (time) {
        appointDate = new Date(appointDate.add(time, 'minutes'));
      }
    }

    var data = {
      DichVu: examArea.ung_buou,
      NgayYeuCau: moment(appointDate).format('DD/MM/YYYY HH:mm'),
      LoaiGia: '27'
    };

    var headers = {
      username: 'TESTOH',
      password: 'mYLDG9PdBn9ejgHe'
    };
    // Check local
    var today = new Date(moment(moment(appointDate).format('MM/DD/YYYY'), 'MM/DD/YYYY'));
    var nextday = new Date(
      moment(
        moment(appointDate)
          .add(1, 'days')
          .format('MM/DD/YYYY'),
        'MM/DD/YYYY'
      )
    );
    var conditionCheck = {
      status: { $in: ['registed', 'paid'] },
      appoint_date: {
        $gte: today,
        $lt: nextday
      }
    };

    if (objParam.profileId) conditionCheck.profile = objParam.profileId;
    var exist = await scheduleAppointmentModel.findOne(conditionCheck);
    if (exist)
      return {
        result: false,
        resp: {},
        error: 'Ngày đã đăng kí.'
      };

    if (ScheduleConst.ub_v2)
      return {
        result: true,
        resp: {}
      };

    var resp = await Helper.RequestPromise({
      url: ScheduleConst.CHeck_UB,
      method: 'POST',
      headers: headers,
      body: data,
      json: true
    });

    console.log('CheckUngBuou resp ==', resp);
    // Format response
    //   {
    //     "code": null,
    //     "message": null,
    //     "MaYTe": null,
    //     "STT": null,
    //     "SoPhong": null,
    //     "NgayYeuCau": null,
    //     "Check": false
    // }

    if (!resp || !resp.Check)
      return {
        result: false,
        resp: resp
      };

    return {
      result: true,
      resp: resp
    };
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

async function CheckHongDuc(examAreaId, appointDate, objParam) {
  var examArea = await ExamAreaModel.findOne({ _id: examAreaId });
  var dayOfWeek = moment(appointDate).day();
  console.log('dayOfWeek ', dayOfWeek);
  var disablesDOW = false;
  var list = ScheduleConst.DISABLE_DATE_DAY_OF_WEEK;
  list.hong_duc.forEach(item => {
    if (item == dayOfWeek) disablesDOW = true;
  });
  console.log(disablesDOW);
  if (disablesDOW)
    return {
      result: false,
      resp: {
        error: {
          code: 'DISABLE_DATE',
          message: 'Ngày bệnh viện không làm việc vui lòng đặt ngày khác.'
        }
      }
    };

  body = {
    doctor_name: '', // [option] full name
    doctor_id: '', // [option]
    service_code: '',
    date: '2019/01/30' // YYYY/MM/DD
  };

  var hisExam = null;

  if (examArea) {
    var hisExam = await HisExamModel.findOne({ code: examArea.hong_duc });
  }

  var data = {
    service_code: hisExam.code || '',
    date: moment(appointDate).format('YYYY/MM/DD')
  };

  var sources = await SourceService.List();
  var source = sources.filter(item => item.key == 'hong_duc');

  //console.log('source ==',source)
  if (source.length > 0 && !source[0].pay_hospital_fee) {
    var resp = {
      success: true,
      data: ['08:00', '08:30', '09:00'],
      error: {
        code: 200,
        message: 'Success'
      }
    };

    resp.data = TimeService.LIST_DEFAULT({ source: 'hong_duc' });

    return {
      result: true,
      resp: resp
    };
  }

  if (objParam && objParam.doctor) data.doctor_id = objParam.doctor;

  var route = AppConst.HIS_CHECK_TIME_AVAI;
  var server = AppConst.HIS_DEV;
  if (AppConst.ENV != 'dev') server = AppConst.HIS_LIVE;

  var headers = {
    Authorization: 'Basic ' + AppConst.HIS_AUTH,
    appKey: AppConst.HIS_TOKEN,
    'content-Type': 'application/json'
  };

  var resp = await Helper.RequestPromise({
    url: server + route,
    headers: headers,
    method: 'POST',
    body: data,
    json: true
  });

  // for test
  // var resp = {
  //   success: true,
  //   data: [
  //     "08:00", "08:30", "09:00"
  //   ],
  //   error: {
  //     code: 200,
  //     message: "Success"
  //   }
  // }

  if (!resp || !resp.success) {
    return {
      result: false,
      resp: resp
    };
  }

  if (!objParam.time)
    return {
      result: false,
      resp: resp
    };

  if (objParam.time && resp.data.indexOf(objParam.time) > -1) {
    return {
      result: true,
      resp: resp
    };
  }

  return {
    result: false,
    resp: resp
  };
}

async function CheckNhiDong(examAreaId, appointDate, objParam) {
  try {
    var examArea = await ExamAreaModel.findOne({ _id: examAreaId });
    var dayOfWeek = moment(appointDate).day();
    console.log('dayOfWeek ', dayOfWeek);
    var disablesDOW = false;
    var list = ScheduleConst.DISABLE_DATE_DAY_OF_WEEK;
    list.nhi_dong.forEach(item => {
      if (item == dayOfWeek) disablesDOW = true;
    });
    console.log(disablesDOW);
    if (disablesDOW)
      return {
        result: false,
        resp: {
          error: {
            code: 'DISABLE_DATE',
            message: 'Ngày bệnh viện không làm việc vui lòng đặt ngày khác.'
          }
        }
      };
    //------------ Check Weight + height ------------//
    if (ScheduleConst.Sources[1].require_weight && !objParam.weight) {
      return {
        result: false,
        resp: {
          error: {
            code: 'INVALID_WEIGHT',
            message: 'Vui lòng nhập vào cân nặng'
          }
        }
      };
    }

    if (ScheduleConst.Sources[1].require_height && !objParam.height) {
      return {
        result: false,
        resp: {
          error: {
            code: 'INVALID_HEIGHT',
            message: 'Vui lòng nhập vào chiều cao'
          }
        }
      };
    }
    //-----------------------------------------------//

    //------------ Check Reason ------------//
    // if(!objParam.reason){
    //   return {
    //     result: false,
    //     resp: {
    //       error: {
    //         code: "INVALID_REASON",
    //         message: "Vui lòng nhập vào lý do"
    //       }
    //     }
    //   };
    // }
    //-----------------------------------------------//

    //--------Check limit day appoint in week --------//
    let first_date_of_week = moment(appointDate).startOf('week');
    let last_date_of_week = moment(appointDate).endOf('week');

    let total_book = await scheduleAppointmentModel.count({
      $and: [
        { appoint_date: { $gt: new Date(first_date_of_week) } },
        { appoint_date: { $lt: new Date(last_date_of_week) } }
      ],
      user: objParam.user_id
    });

    if (total_book > ScheduleConst.Sources[1].allowable_limit) {
      return {
        result: false,
        resp: {
          error: {
            code: 'OVER_LIMIT',
            message: 'Bạn chỉ có thể đặt khám tối đa ' + ScheduleConst.Sources[1].allowable_limit + ' lần/tuần'
          }
        }
      };
    }
    //-----------------------------------------------//

    //------- Check date book within 2 week -------//
    let end_date = moment()
      .startOf('week')
      .add(13, 'days');
    if (moment(appointDate) > end_date) {
      return {
        result: false,
        resp: {
          error: {
            code: 'DISABLE_DATE',
            message: 'Bạn chỉ được phép đặt trước ngày ' + end_date.format('DD/MM/YYYY')
          }
        }
      };
    }
    //-------------------------------------------//

    //------------- Check patient code ---------//
    if (
      !ScheduleConst.Sources[1].allow_patient_empty &&
      (!objParam.profile.nhi_dong ||
        !objParam.profile.nhi_dong.patient_code ||
        objParam.profile.nhi_dong.patient_code.trim() == '')
    ) {
      return {
        result: false,
        resp: {
          error: {
            code: 'ProfileInvalid',
            message: 'Thông tin trong hồ sơ không có mã bệnh nhân bệnh viện Nhi Đồng.'
          }
        }
      };
    }
    //------------------------------------------//

    // Check shilf in room
    if (!objParam.room)
      return {
        result: false,
        resp: {
          error: {
            code: 'ROOM_REQUIRED',
            message: 'Phòng khám là bắt buộc.'
          }
        }
      };
    var room = await ApptRoomModel.findOne({ _id: objParam.room });
    if (!room || !room._id)
      return {
        result: false,
        resp: {
          error: {
            code: 'ROOM_INVALID',
            message: 'Phòng khám không hoạt động.'
          }
        }
      };

    var shift = await GetBlockAndSeq(appointDate, objParam.time);
    if (!shift)
      return {
        result: false,
        resp: {
          error: {
            code: 'SHIFT_INVALID',
            message: 'Bạn không thể chọn đươc ca này.'
          }
        }
      };

    if (room.shift.indexOf(shift.block) == -1)
      return {
        result: false,
        resp: {
          error: {
            code: 'SHIFT_INVALID',
            message: 'Bạn không thể chọn đươc ca này.'
          }
        }
      };

    return {
      result: true
    };
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

async function CheckDrKhoa(examAreaId, appointDate, objParam) {
  var examArea = await ExamAreaModel.findOne({ _id: examAreaId });
  var dayOfWeek = moment(appointDate).day();
  console.log('dayOfWeek ', dayOfWeek);
  var disablesDOW = false;
  var list = ScheduleConst.DISABLE_DATE_DAY_OF_WEEK;
  list.hong_duc.forEach(item => {
    if (item == dayOfWeek) disablesDOW = true;
  });
  console.log(disablesDOW);
  if (disablesDOW)
    return {
      result: false,
      resp: {
        error: {
          code: 'DISABLE_DATE',
          message: 'Ngày bệnh viện không làm việc vui lòng đặt ngày khác.'
        }
      }
    };

  body = {
    doctor_name: '', // [option] full name
    doctor_id: '', // [option]
    service_code: '',
    date: '2019/01/30' // YYYY/MM/DD
  };

  var hisExam = null;

  if (examArea) {
    var drKhoaExam = await drKhoaExamModel.findOne({ code: examArea.drkhoa });
  }

  var data = {
    service_code: drKhoaExam.code || '',
    date: moment(appointDate).format('YYYY/MM/DD')
  };

  var sources = await SourceService.List();
  var source = sources.filter(item => item.key == 'hong_duc');

  //console.log('source ==',source)
  if (source.length > 0 && !source[0].pay_hospital_fee) {
    var resp = {
      success: true,
      data: ['08:00', '08:30', '09:00'],
      error: {
        code: 200,
        message: 'Success'
      }
    };

    resp.data = TimeService.LIST_DEFAULT({ source: 'drkhoa' });

    return {
      result: true,
      resp: resp
    };
  }

  if (objParam && objParam.doctor) data.doctor_id = objParam.doctor;

  var route = AppConst.HIS_CHECK_TIME_AVAI;
  var server = AppConst.DRKHOA_DEV;
  if (AppConst.ENV != 'dev') server = AppConst.DRKHOA_LIVE;

  var headers = {
    Authorization: 'Basic ' + AppConst.DRKHOA_AUTH,
    appKey: AppConst.DRKHOA_TOKEN,
    'content-Type': 'application/json'
  };

  var resp = await Helper.RequestPromise({
    url: server + route,
    headers: headers,
    method: 'POST',
    body: data,
    json: true
  });

  // for test
  // var resp = {
  //   success: true,
  //   data: [
  //     "08:00", "08:30", "09:00"
  //   ],
  //   error: {
  //     code: 200,
  //     message: "Success"
  //   }
  // }

  if (!resp || !resp.success) {
    return {
      result: false,
      resp: resp
    };
  }

  if (!objParam.time)
    return {
      result: false,
      resp: resp
    };

  if (objParam.time && resp.data.indexOf(objParam.time) > -1) {
    return {
      result: true,
      resp: resp
    };
  }

  return {
    result: false,
    resp: resp
  };
}
// Booking
async function UngBuouBookSchedule(appt) {
  try {
    var profile = await profileModel.Model.findOne({ _id: appt.profile });
    var examArea = await ExamAreaModel.findOne({ _id: appt.exam_area });
    var user = await UserModel.Model.findOne({ _id: appt.user }, { username: 1 });

    if (examArea.ung_buou == 'KNO4') {
      var result = await BookUngBuouKhoaNoi4(appt._id);

      return result;
    }
    // Find Location UB
    var province = await ProvinceModel.FindOneByIdWithPromise(profile.location.province.province_id);
    var district = await DistrictModel.FindOneByIdWithPromise(profile.location.district.district_id);
    var ward = await WardModel.FindOneByIdWithPromise(profile.location.ward.ward_id);

    if (!province || province.length == 0 || !district || district.length == 0 || !ward || ward.length == 0)
      return false;
    // Response Example
    data = {
      HoTen: 'Phú',
      GioiTinh: 'male',
      NamSinh: '1991',
      MaTinhThanh: '701',
      MaQuanHuyen: '70101',
      MaXaPhuong: '7010101',
      SoNha: '1 Quang Trung',
      DichVu: '',
      ChanDoan: '',
      NgayYeuCau: '20/11/2018 10:30',
      SoBHYT: 'DN4797915196419',
      NgayHetHan: '31/12/2019',
      MaKCB: '79463',
      LoaiGia: 27,
      MaDatCho: 'SA000123', // DrOH code,
      SoDienThoai: '0904531347' // DrOH Username
    };

    var appt_dateTime = moment(appt.appoint_date).format('DD/MM/YYYY HH:mm');
    // if(appt.time)
    //   appt_dateTime  =  moment(appt.appoint_date).format('DD/MM/YYYY') + ' '+ appt.time

    data = {
      HoTen: profile.name && profile.name != '' ? profile.name : profile.last_name + ' ' + profile.first_name,
      GioiTinh: profile.sex,
      NamSinh: moment(profile.birthday).format('YYYY'),
      MaTinhThanh:
        province[0] && province[0].ub_id
          ? province[0].ub_id.toString()
          : profile.location.province.province_id.toString(),
      MaQuanHuyen:
        district[0] && district[0].ub_id
          ? district[0].ub_id.toString()
          : profile.location.district.district_id.toString(),
      // MaXaPhuong: (ward[0] && ward[0].ub_id) ? ward[0].ub_id.toString() : (profile.location.ward && profile.location.ward.ward_id) ? profile.location.ward.ward_id.toString() : "",
      MaXaPhuong: ward[0] && ward[0].ub_id ? ward[0].ub_id.toString() : '',
      SoNha: profile.location.address,
      DichVu: examArea.ung_buou,
      ChanDoan: appt.reason,
      NgayYeuCau: appt_dateTime,
      LoaiKham: appt.exam_type,
      SoBHYT: appt.num_insurance,
      NgayHetHan: appt.num_expire,
      MaKCB: appt.num_code_sign_up,
      MaDatCho: appt.code,
      SoDienThoai: user.username
    };

    //for test
    // console.log("request data ",data);
    // var resData = {
    //   "code": "200",
    //   "message": "OK",
    //   "MaYTe": "701421.1814000008", // UB Patient Code.
    //   "STT": "11001",
    //   "SoPhong": "TSUT318",
    //   "NgayYeuCau": "13/12/2018 11:00"
    // }

    // if (!resData || resData.code != "200")
    //   return false;
    // var dataUpdate = {
    //   status: "registed",
    //   clinic: resData.SoPhong,
    //   num_order: resData.STT,
    //   suggest_time: new Date(moment(resData.NgayYeuCau, 'DD/MM/YYYY hh:mm'))
    // };

    // if (resData.MaYTe)
    //   dataUpdate.patient_code = resData.MaYTe;
    // var updateAppt = false;
    // if (resData) {
    //   updateAppt = await scheduleAppointmentModel.findOneAndUpdate(
    //     {
    //       _id: appt._id
    //     },
    //     {
    //       $set: dataUpdate,
    //       $addToSet: {
    //         update: {
    //           date: new Date()
    //         }
    //       }
    //     },
    //     {
    //       new: true
    //     }
    //   );

    //   if (!profile.ung_buou || !profile.ung_buou.patient_code || profile.ung_buou.patient_code == "") {
    //     var ung_buou = profile.ung_buou || {};
    //     ung_buou.patient_code = resData.MaYTe;
    //     console.log("ung_buou.patient_code  ", resData.MaYTe)
    //     var updateProfile = await profileModel.Model.update({ _id: profile._id }, { $set: { ung_buou: ung_buou } });
    //   }

    // }
    // console.log("updateAppt", updateAppt);

    // return updateAppt;
    //end Test
    if (examArea.ung_buou == 'KNO4') {
      // Book Khoa noi 4
    } else {
      var headers = {
        username: 'TESTOH',
        password: 'mYLDG9PdBn9ejgHe'
      };

      var resData = await Helper.RequestPromise({
        url: ScheduleConst.Create_Appoint_UB,
        method: 'POST',
        headers: headers,
        body: data,
        json: true
      });

      console.log('resp ==', resData);

      // resData =  {
      //   "code": "200",
      //   "message": "OK",
      //   "MaYTe": "701421.1814000008", // UB Patient Code.
      //   "STT": "11001",
      //   "SoPhong": "TSUT318",
      //   "NgayYeuCau": "13/12/2018 11:00"
      // }

      if (!resData || resData.code != '200') return false;
      var dataUpdate = {
        status: 'registed',
        clinic: resData.SoPhong,
        num_order: resData.STT,
        suggest_time: new Date(moment(resData.NgayYeuCau, 'DD/MM/YYYY hh:mm'))
      };

      if (resData.MaYTe) dataUpdate.patient_code = resData.MaYTe;
      var updateAppt = false;
      if (resData) {
        updateAppt = await scheduleAppointmentModel.findOneAndUpdate(
          {
            _id: appt._id
          },
          {
            $set: dataUpdate,
            $addToSet: {
              update: {
                date: new Date()
              }
            }
          },
          {
            new: true
          }
        );

        if (!profile.ung_buou || !profile.ung_buou.patient_code || profile.ung_buou.patient_code == '') {
          var ung_buou = profile.ung_buou || {};
          ung_buou.patient_code = resData.MaYTe;
          console.log('ung_buou.patient_code  ', resData.MaYTe);
          var updateProfile = await profileModel.Model.update({ _id: profile._id }, { $set: { ung_buou: ung_buou } });
        }
      }
      console.log('updateAppt', updateAppt);

      return updateAppt;
    }
  } catch (ex) {
    console.log(ex);
    return false;
  }
}
// Booking Ung Buou V2
async function UngBuouBookScheduleV2(appt) {
  try {
    var examArea = await ExamAreaModel.findOne({ _id: appt.exam_area });
    if (examArea.ung_buou == 'KNO4') {
      var result = await BookUngBuouKhoaNoi4(appt._id);

      return result;
    } else {
      var profile = await profileModel.Model.findOne({ _id: appt.profile });
      if (profile.ung_buou && profile.ung_buou.patient_code)
        var update = await scheduleAppointmentModel.update(
          {
            _id: appt._id
          },
          {
            $set: {
              patient_code: profile.ung_buou.patient_code
            }
          }
        );

      SendMailNotiUngBuou(appt._id)
        .then(suc => { })
        .catch(err => { });
    }

    return appt;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

async function NhiDongBookSchedule(appt) {
  try {
    var profile = await profileModel.Model.findOne({ _id: appt.profile });
    var examArea = await ExamAreaModel.findOne({ _id: appt.exam_area });
    var user = await UserModel.Model.findOne({ _id: appt.user }, { username: 1 });
    // Find Location UB
    var province = await ProvinceModel.FindOneByIdWithPromise(profile.location.province.province_id);
    var district = await DistrictModel.FindOneByIdWithPromise(profile.location.district.district_id);
    var ward = await WardModel.FindOneByIdWithPromise(profile.location.ward.ward_id);

    if (!province || province.length == 0 || !district || district.length == 0 || !ward || ward.length == 0)
      return false;
    // Response Example
    data = {
      HoTen: 'Phú',
      GioiTinh: 'male',
      NamSinh: '1991',
      MaTinhThanhBC: '701',
      MaQuanHuyenBC: '70101',
      MaXaPhuongBC: '7010101',
      SoNha: '1 Quang Trung',
      DichVu: '',
      ChanDoan: '',
      NgayYeuCau: '20/11/2018 10:30',
      SoBHYT: 'DN4797915196419',
      NgayHetHan: '31/12/2019',
      MaKCB: '79463',
      LoaiGia: 27,
      MaDatCho: 'SA000123', // DrOH code,
      SoDienThoai: '0904531347' // DrOH Username
    };

    var appt_dateTime = moment(appt.appoint_date).format('YYYY-MM-DD HH:mm');
    // if(appt.time)
    //   appt_dateTime  =  moment(appt.appoint_date).format('DD/MM/YYYY') + ' '+ appt.time

    data = {
      HoTen: profile.name,
      GioiTinh: profile.sex,
      NamSinh: moment(profile.birthday).format('YYYY'),
      MaTinhThanhBC: profile.location.province.province_id.toString(), // Mã BC
      MaQuanHuyenBC: profile.location.district.district_id.toString(), // Mã BC
      MaTinh: province[0] && province[0].nd_id ? province[0].nd_id.toString() : null,
      MaHuyen: district[0] && district[0].nd_id ? district[0].nd_id.toString() : null,
      MaPhuong: ward[0] && ward[0].nd_id ? ward[0].nd_id.toString() : null,
      SoNha: profile.location.address,
      DichVu: examArea.nhi_dong,
      ChanDoan: appt.reason,
      NgayYeuCau: appt_dateTime,
      LoaiKham: appt.exam_type,
      SoBHYT: appt.num_insurance,
      NgayHetHan: appt.num_expire,
      MaKCB: appt.num_code_sign_up,
      MaDatCho: appt.code,
      SoDienThoai: user.username,
      CanNang: appt.weight,
      ChieuCao: appt.height ? appt.height : null,
      Phong: appt.room_num
    };

    data.NgaySinh = moment(profile.birthday).format('YYYY-MM-DD HH:mm');

    var timeInfo = GetBlockAndSeq(appt.appoint_date);
    console.log('timeInfo ', timeInfo);
    (data.Ca = timeInfo.block), (data.STT = timeInfo.STT);
    // GET STT
    var lisSTT = await MSSQLHelper.FindSTT(
      data.Phong,
      data.Ca,
      moment(appt.appoint_date).format('YYYY-MM-DD'),
      'wait_regis'
    );
    console.log('STT', lisSTT);
    var stt = null;
    if (lisSTT && lisSTT.recordset && lisSTT.recordset.length > 0) {
      let dsSTT = [];
      lisSTT.recordset.forEach(item => {
        dsSTT.push(item.STT);
      });

      // data.STT = stt.STT;
      data.STT = CalculateSTT(appt.time, dsSTT);
      console.log('data.STT', data.STT);
      stt = lisSTT.recordset.filter(item => item.STT.toString() == data.STT.toString())[0];
      console.log('data.STT', data.STT);
    } else {
      // Het so
      return false;
    }
    var blocks = ScheduleConst.blocks;
    //console.log('DEBUG profile', profile.nhi_dong)
    // Get Ma HS
    var searchProfile = await MSSQLHelper.SearchMaHS(
      profile.nhi_dong && profile.nhi_dong.patient_code ? profile.nhi_dong.patient_code : '',
      Helper.ConvertUni2Vni(profile.name),
      profile.sex,
      moment(profile.birthday).format('MM/DD/YYYY'),
      Helper.ConvertUni2Vni(profile.gurdian_name || '')
    );
    //console.log(" search HS ", searchProfile);
    if (searchProfile.recordset && searchProfile.recordset.length > 0) {
      //  console.log('DEBUG NHI DONG HAVE PROFILE')
      let nhidongProfile = searchProfile.recordset[0];
      console.log('DEBUG NHI DONG nhidongProfile', nhidongProfile);
      if (
        nhidongProfile &&
        nhidongProfile.MaHoSo &&
        (!profile.nhi_dong || !profile.nhi_dong.patient_code || profile.nhi_dong.patient_code.trim() == '')
      ) {
        console.log('DEBUG NHI DONG update patient_code', nhidongProfile);
        profile = await profileModel.Model.findOneAndUpdate(
          { _id: profile._id },
          { $set: { nhi_dong: { patient_code: nhidongProfile['MaHoSo'].trim() } } },
          { new: true }
        );
      }
    }

    if (data.ChanDoan) data.ChanDoan = data.ChanDoan.toLowerCase();

    let sqlInsert = `insert into dbo.tabDatKham (MaDatKham,HoTen,
    GioiTinh,
    NamSinh,
    NgaySinh,
    MaTinhBC,
    MaHuyenBC,
    MaTinh,
    MaHuyen,
    MaPhuong,
    SoNha,
    ChuyenKhoa,
    LyDo,
    Vni_LyDo,
    NgayKham,
    LoaiKham,
    SoBHYT,
    NgayHetHan,
    MaKCB,
    SoDienThoai,
    Ca,
    STT,
    Vni_name,
    TrangThai,
    ThoiGianCapNhat,
    MaHS,
    CanNang,
    ChieuCao,
    Phong)
    values(
      '${data.MaDatCho}',
    N'${data.HoTen}',
    '${data.GioiTinh}',
    '${data.NamSinh}',
    '${data.NgaySinh}',
    '${data.MaTinhThanhBC}',
    '${data.MaQuanHuyenBC}',
    '${data.MaTinh}',
    '${data.MaHuyen}',
    '${data.MaPhuong}',
    N'${data.SoNha}',
    '${data.DichVu}',
    '${data.ChanDoan}',
    '${Helper.ConvertUni2Vni(data.ChanDoan).toLowerCase()}',
    '${data.NgayYeuCau}',
    '',
    '${data.SoBHYT ? data.SoBHYT : ''}',
    '${data.num_expire ? data.num_expire : ''}',
    '${data.MaKCB ? data.MaKCB : ''}',
    '${data.SoDienThoai}',
    ${data.Ca},
    ${data.STT},
    '${Helper.ConvertUni2Vni(data.HoTen)}',
    'registed',
    '${moment().format('YYYY-MM-DD HH:mm')}',
    '${profile.nhi_dong && profile.nhi_dong.patient_code ? profile.nhi_dong.patient_code : ''}',
    ${data.CanNang},
    ${data.ChieuCao},
    '${data.Phong}'
    )`;

    console.log('sql ==', sqlInsert);
    var result = await MSSQLHelper.Query(sqlInsert);
    // call Book STT

    var updateSTT = await MSSQLHelper.DatKhamNhiDong(
      appt.room_num || '512',
      data.Ca,
      moment(appt.appoint_date).format('YYYY-MM-DD HH:mm'),
      data.STT
    );
    console.log(' updateSTT ', updateSTT);

    var dataUpdate = {
      status: 'registed',
      num_order: data.STT
    };

    console.log(' appt._id ==', appt._id);
    // Update used STT
    if (stt) {
      var result = await MSSQLHelper.UpdateSTTSQL(stt.Ma, 'registed');
      console.log('UpdateSTTSQL result ', result);
    }

    var updateAppt = await scheduleAppointmentModel.findOneAndUpdate(
      {
        _id: appt._id
      },
      {
        $set: dataUpdate,
        $addToSet: {
          update: {
            date: new Date()
          }
        }
      },
      {
        new: true
      }
    );

    //console.log('updateAppt  ',updateAppt );
    // For test insert into DB
    return updateAppt;
  } catch (ex) {
    console.log(ex);
    return false;
  }
}
async function HongDucBookSchedule(appt, invId, payment) {
  try {
    var profile = await profileModel.Model.findOne({ _id: appt.profile });
    var examArea = await ExamAreaModel.findOne({ _id: appt.exam_area });
    var inv = await invoiceModel.Model.findOne({ _id: invId });
    var data = {
      patient_code: '123456', // [option]
      patient_name: '', // full name
      date_of_birth: '1999/03/20', // YYYY/MM/DD
      gender: 'male', // male, female
      phone_number: '0904531346',
      marital_status: 0, // 0: chua lạp gia dinh, 1 da lap gia dinh [option]
      insurance_code: '', // Insurance code
      location: {
        province: {
          vi_name: 'H? Ch? Minh',
          province_id: 700
        },
        district: {
          vi_name: 'Qu?n G? V?p',
          district_id: 70011
        },
        ward: {
          vi_name: 'Ph??ng 3',
          ward_id: 7001111
        },
        address: '32 Th?ng Nh?t'
      },
      doctor_id: '', //[option]
      doctor_name: 'Ho?ng Trung H?i', //[option]
      exam_content: 'kham benh  t??ng t?',
      exam_area: 'ng?c', //[option]
      exam_time: '2018-07-25 10:05:11', // GMT+0
      service_code: 'CT-momemco', // [option]
      order_code: 'LH00017',
      invoice: {
        // [option]
        code: 'INV001233',
        origin_money: 100000,
        total_money: 100000,
        amount_unpay: 10000,
        amount_paid: 0,
        amount_tax: 0, // 0-100, -1 la khong thue
        modified_time: '2018-07-25 10:05:11',
        created_time: '2018-07-25 10:05:11',
        discount_money: 0,
        status: 'paid'
      }
    };

    var data = {
      patient_code: profile.his_profile.patient_code, // [option]
      patient_name: appt.name, // full name
      insurance_code: appt.num_insurance,
      date_of_birth: moment(profile.birthday).format('YYYY/MM/DD'), // YYYY/MM/DD
      gender: appt.sex, // male, female
      phone_number: appt.phone,
      location: appt.location,
      // exam_time: moment(appt.appoint_date).utc().format("YYYY-MM-DD HH:mm:ss"), // GMT+0
      exam_time: appt.appoint_date,
      order_code: appt.code
    };

    //Sync location OH && BVHD
    data.location = await AddressGateway.HongDucAddressGateway(data.location);

    var sources = await SourceService.List();
    var source = sources.filter(item => item.key == 'hong_duc');

    if (source.length > 0 && source[0].pay_hospital_fee) {
      if (inv && (!payment || payment == 'pay_all')) {
        data.invoice = {
          code: inv.code,
          origin_money: inv.originMoney,
          total_money: inv.totalMoney,
          amount_unpay: 0,
          amount_paid: inv.totalMoney,
          amount_tax: 0, // 0-100, -1 la khong thue
          modified_time: inv.modified_time,
          created_time: inv.created_time,
          discount_money: inv.discountCredit,
          status: inv.status
        };
      }

      if (examArea) data.service_code = examArea.hong_duc;
    }

    if (appt.doctor) {
      data.doctor_id = appt.doctor.id;
      data.doctor_name = appt.doctor.name;
    }

    var route = AppConst.HIS_REGIS_APPOINT;
    var server = AppConst.HIS_DEV;
    if (AppConst.ENV != 'dev') server = AppConst.HIS_LIVE;

    var headers = {
      Authorization: 'Basic ' + AppConst.HIS_AUTH,
      appKey: AppConst.HIS_TOKEN,
      'content-Type': 'application/json'
    };

    var result = await Helper.RequestPromise({
      url: server + route,
      headers: headers,
      method: 'POST',
      body: data,
      json: true
    });

    // Example
    // result = {
    //   success: true,
    //   data: {
    //     patient_code: 123456,
    //     patient_id: 123456,
    //     exam_room: "Lau 3, phong so 2",
    //     queue_number: 99,
    //     exam_time: "2018-07-25 10:05:11", // GMT+0
    //   },
    //   error: {
    //     code: 200,
    //     message: "Success"
    //   }
    // }

    var hisExam = await HisExamModel.findOne({ code: examArea.hong_duc });

    var dataUpdate = {
      hong_duc_meta: result,
      his_service_code: examArea.hong_duc,
      his_service_id: hisExam.service_id || ''
    };

    console.log(result);
    if (result.success) {
      console.log('JSON result ', result);
      var resData = result.data;
      dataUpdate.status = 'registed';
      dataUpdate.clinic = resData.exam_room;
      dataUpdate.num_order = resData.queue_number || 0;
      (dataUpdate.patient_code = resData.patient_code),
        (dataUpdate.suggest_time = new Date(moment.utc(resData.exam_time)));
      var updateAppt = false;
      if (
        !profile.his_profile ||
        !profile.his_profile.patient_code ||
        profile.his_profile.patient_code == '' ||
        (resData.patient_code && profile.his_profile.patient_code.toString() != resData.patient_code.toString())
      ) {
        var his_profile = profile.his_profile;
        his_profile.patient_code = resData.patient_code;
        var updateProfile = await profileModel.Model.update(
          { _id: profile._id },
          { $set: { his_profile: his_profile } }
        );
      }

      if (resData) {
        var updateAppt = await scheduleAppointmentModel.findOneAndUpdate(
          {
            _id: appt._id
          },
          {
            $set: dataUpdate,
            $addToSet: {
              update: {
                date: new Date()
              }
            }
          },
          {
            new: true
          }
        );

        await GetSTTAppointment(appt._id);
      }
      // Update STT

      return updateAppt;
    } else {
      await scheduleAppointmentModel.findOneAndUpdate(
        {
          _id: appt._id
        },
        {
          $set: dataUpdate,
          $addToSet: {
            update: {
              date: new Date()
            }
          }
        },
        {
          new: true
        }
      );
    }

    return false;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}
async function DrKhoaBookSchedule(appt, invId, payment) {
  try {
    var profile = await profileModel.Model.findOne({ _id: appt.profile });
    var examArea = await ExamAreaModel.findOne({ _id: appt.exam_area });
    var inv = await invoiceModel.Model.findOne({ _id: invId });
    var data = {
      patient_code: '123456', // [option]
      patient_name: '', // full name
      date_of_birth: '1999/03/20', // YYYY/MM/DD
      gender: 'male', // male, female
      phone_number: '0904531346',
      marital_status: 0, // 0: chua lạp gia dinh, 1 da lap gia dinh [option]
      insurance_code: '', // Insurance code
      location: {
        province: {
          vi_name: 'H? Ch? Minh',
          province_id: 700
        },
        district: {
          vi_name: 'Qu?n G? V?p',
          district_id: 70011
        },
        ward: {
          vi_name: 'Ph??ng 3',
          ward_id: 7001111
        },
        address: '32 Th?ng Nh?t'
      },
      doctor_id: '', //[option]
      doctor_name: 'Ho?ng Trung H?i', //[option]
      exam_content: 'kham benh  t??ng t?',
      exam_area: 'ng?c', //[option]
      exam_time: '2018-07-25 10:05:11', // GMT+0
      service_code: 'CT-momemco', // [option]
      order_code: 'LH00017',
      invoice: {
        // [option]
        code: 'INV001233',
        origin_money: 100000,
        total_money: 100000,
        amount_unpay: 10000,
        amount_paid: 0,
        amount_tax: 0, // 0-100, -1 la khong thue
        modified_time: '2018-07-25 10:05:11',
        created_time: '2018-07-25 10:05:11',
        discount_money: 0,
        status: 'paid'
      }
    };

    var data = {
      patient_code: profile.drkhoa.patient_code, // [option]
      patient_name: appt.name, // full name
      insurance_code: appt.num_insurance,
      date_of_birth: moment(profile.birthday).format('YYYY/MM/DD'), // YYYY/MM/DD
      gender: appt.sex, // male, female
      phone_number: appt.phone,
      location: appt.location,
      // exam_time: moment(appt.appoint_date).utc().format("YYYY-MM-DD HH:mm:ss"), // GMT+0
      exam_time: appt.appoint_date,
      order_code: appt.code
    };

    //Sync location OH && BVHD
    data.location = await AddressGateway.HongDucAddressGateway(data.location);

    var sources = await SourceService.List();
    var source = sources.filter(item => item.key == 'drkhoa');

    if (source.length > 0 && source[0].pay_hospital_fee) {
      if (inv && (!payment || payment == 'pay_all')) {
        data.invoice = {
          code: inv.code,
          origin_money: inv.originMoney,
          total_money: inv.totalMoney,
          amount_unpay: 0,
          amount_paid: inv.totalMoney,
          amount_tax: 0, // 0-100, -1 la khong thue
          modified_time: inv.modified_time,
          created_time: inv.created_time,
          discount_money: inv.discountCredit,
          status: inv.status
        };
      }

      if (examArea) data.service_code = examArea.drkhoa;
    }

    if (appt.doctor) {
      data.doctor_id = appt.doctor.id;
      data.doctor_name = appt.doctor.name;
    }

    var route = AppConst.HIS_REGIS_APPOINT;
    var server = AppConst.DRKHOA_DEV;
    if (AppConst.ENV != 'dev') server = AppConst.DRKHOA_LIVE;

    var headers = {
      Authorization: 'Basic ' + AppConst.DRKHOA_AUTH,
      appKey: AppConst.DRKHOA_TOKEN,
      'content-Type': 'application/json'
    };

    var result = await Helper.RequestPromise({
      url: server + route,
      headers: headers,
      method: 'POST',
      body: data,
      json: true
    });

    // Example
    // result = {
    //   success: true,
    //   data: {
    //     patient_code: 123456,
    //     patient_id: 123456,
    //     exam_room: "Lau 3, phong so 2",
    //     queue_number: 99,
    //     exam_time: "2018-07-25 10:05:11", // GMT+0
    //   },
    //   error: {
    //     code: 200,
    //     message: "Success"
    //   }
    // }

    if (result.success) {
      console.log('JSON result ', result);
      var resData = result.data;
      var dataUpdate = {
        status: 'registed',
        clinic: resData.exam_room,
        patient_code: resData.patient_code,
        suggest_time: new Date(moment.utc(resData.exam_time))
      };

      if (resData.queue_number) dataUpdate.num_order = resData.queue_number;
      var updateAppt = false;
      if (
        !profile.drkhoa ||
        !profile.drkhoa.patient_code ||
        profile.drkhoa.patient_code == '' ||
        (resData.patient_code && profile.drkhoa.patient_code.toString() != resData.patient_code.toString())
      ) {
        var drkhoa = profile.drkhoa;
        drkhoa.patient_code = resData.patient_code;
        var updateProfile = await profileModel.Model.update({ _id: profile._id }, { $set: { drkhoa: drkhoa } });
      }

      if (resData) {
        var updateAppt = await scheduleAppointmentModel.findOneAndUpdate(
          {
            _id: appt._id
          },
          {
            $set: dataUpdate,
            $addToSet: {
              update: {
                date: new Date()
              }
            }
          },
          {
            new: true
          }
        );
      }

      return updateAppt;
    }

    return false;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}
// End Book

// Cancel
async function CancelHongDuc(appt) {
  var data = {
    patient_code: '123456', // [option]
    patient_name: '', // full name
    date_of_birth: '1999/03/20', // YYYY/MM/DD
    gender: 'male', // male, female
    phone_number: '',
    marital_status: 0, // 0: chua lạp gia dinh, 1 da lap gia dinh [option]

    location: {
      province: {
        vi_name: 'H? Ch? Minh',
        province_id: 700
      },
      district: {
        vi_name: 'Qu?n G? V?p',
        district_id: 70011
      },
      ward: {
        vi_name: 'Ph??ng 3',
        ward_id: 7001111
      },
      address: '32 Th?ng Nh?t'
    },

    doctor_id: '', //[option]
    doctor_name: 'Ho?ng Trung H?i', //[option]

    exam_content: 'kham benh  t??ng t?',
    exam_area: 'ng?c', //[option]
    exam_time: '2018-07-25 10:05:11', // GMT+0

    insurance_code: 'DN2345675834563', // so the bhyt

    order_code: 'LH00017', // [require]

    status: 'cancel' // cancel, draft, regist
  };
  var profile = await profileModel.Model.findOne({ _id: appt.profile });
  var examArea = await ExamAreaModel.findOne({ _id: appt.exam_area });
  if (appt.status != 'paid') {
    data = {
      patient_code: profile.his_profile.patient_code, // [option]
      patient_name: appt.name, // full name
      insurance_code: profile.num_insurance,
      date_of_birth: moment(profile.birthday).format('YYYY/MM/DD'), // YYYY/MM/DD
      gender: appt.sex, // male, female
      phone_number: appt.phone,
      location: appt.location,
        // exam_time: moment(appt.appoint_date)
      //   .utc()
      //   .format('YYYY-MM-DD hh:mm:ss'), // GMT+0
      exam_time: appt.appoint_date, // GMT+0
      order_code: appt.code,
      exam_content: appt.reason,
      status: 'cancel'
    };

    // 300: lỗi không thể cập nhật
    // 301: lỗi đã đang ký khám
    // 302: lỗi không tồn tại
    // 400: lỗi ko xác định

    //Sync location OH && BVHD
    data.location = await AddressGateway.HongDucAddressGateway(data.location);
    //api/patient_info/upadte_appointment
    var route = AppConst.HIS_UPDATE_APPOINT;
    var server = AppConst.HIS_DEV;
    if (AppConst.ENV != 'dev') server = AppConst.HIS_LIVE;

    var headers = {
      Authorization: 'Basic ' + AppConst.HIS_AUTH,
      appKey: AppConst.HIS_TOKEN,
      'content-Type': 'application/json'
    };

    // var resp = {
    //   success: true,
    //   data: {
    //     patient_code: 123456,
    //     patient_id: 123456,
    //     exam_room: "Lau 3, phong so 2",
    //     queue_number: 99,
    //     exam_time: "2018-07-25 10:05:11", // GMT+0
    //   },
    //   error: {
    //     code: 200,
    //     message: "Success"
    //   }
    // }
    var resp = await Helper.RequestPromise({
      url: server + route,
      headers: headers,
      method: 'POST',
      body: data,
      json: true
    });

    if (resp.success) {
      return true;
    }
  } else {
    return true;
  }

  return false;
}

async function CancelUngBuou(appt) {
  try {
    var data = {
      MaDatCho: 'SA000216'
    };

    var exam_area = await ExamAreaModel.findOne({ _id: appt.exam_area });
    console.log('exam_area', exam_area);
    if (!exam_area || exam_area.ung_buou != 'KNO4') {
      data = {
        MaDatCho: appt.code
      };
      var headers = {
        username: 'TESTOH',
        password: 'mYLDG9PdBn9ejgHe'
      };

      var resp = await Helper.RequestPromise({
        url: ScheduleConst.Delete_UB,
        method: 'DELETE',
        headers: headers,
        body: data,
        json: true
      });

      //if (!resp || resp.code != '200') return false;
    } else {
      data = {
        MaHangCho: appt.ung_buou_meta.HangCho_Id
      };
      var headers = {
        username: 'TESTOH',
        password: 'mYLDG9PdBn9ejgHe'
      };

      var resp = await Helper.RequestPromise({
        url: ScheduleConst.Delete_UB_Noi4,
        method: 'DELETE',
        headers: headers,
        body: data,
        json: true
      });

      if (!resp || resp.code != '200') return false;
    }

    return true;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

async function CancelNhiDong(appt) {
  try {
    //Wait for write new function
    return true;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

async function CancelDrKhoa(appt) {
  var data = {
    patient_code: '123456', // [option]
    patient_name: '', // full name
    date_of_birth: '1999/03/20', // YYYY/MM/DD
    gender: 'male', // male, female
    phone_number: '',
    marital_status: 0, // 0: chua lạp gia dinh, 1 da lap gia dinh [option]

    location: {
      province: {
        vi_name: 'H? Ch? Minh',
        province_id: 700
      },
      district: {
        vi_name: 'Qu?n G? V?p',
        district_id: 70011
      },
      ward: {
        vi_name: 'Ph??ng 3',
        ward_id: 7001111
      },
      address: '32 Th?ng Nh?t'
    },

    doctor_id: '', //[option]
    doctor_name: 'Ho?ng Trung H?i', //[option]

    exam_content: 'kham benh  t??ng t?',
    exam_area: 'ng?c', //[option]
    exam_time: '2018-07-25 10:05:11', // GMT+0

    insurance_code: 'DN2345675834563', // so the bhyt

    order_code: 'LH00017', // [require]

    status: 'cancel' // cancel, draft, regist
  };
  var profile = await profileModel.Model.findOne({ _id: appt.profile });
  var examArea = await ExamAreaModel.findOne({ _id: appt.exam_area });
  if (appt.status != 'paid') {
    data = {
      patient_code: appt.patient_code, // [option]
      patient_name: appt.name, // full name
      insurance_code: profile.num_insurance,
      date_of_birth: moment(profile.birthday).format('YYYY/MM/DD'), // YYYY/MM/DD
      gender: appt.sex, // male, female
      phone_number: appt.phone,
      location: appt.location,
      // exam_time: moment(appt.appoint_date)
      //   .utc()
      //   .format('YYYY-MM-DD hh:mm:ss'), // GMT+0
      exam_time: appt.appoint_date, // GMT+0
      order_code: appt.code,
      exam_content: appt.reason,
      status: 'cancel'
    };

    //Sync location OH && BVHD
    data.location = await AddressGateway.HongDucAddressGateway(data.location);
    //api/patient_info/upadte_appointment
    var route = AppConst.HIS_UPDATE_APPOINT;
    var server = AppConst.DRKHOA_DEV;
    if (AppConst.ENV != 'dev') server = AppConst.DRKHOA_LIVE;

    var headers = {
      Authorization: 'Basic ' + AppConst.DRKHOA_AUTH,
      appKey: AppConst.DRKHOA_TOKEN,
      'content-Type': 'application/json'
    };

    // var resp = {
    //   success: true,
    //   data: {
    //     patient_code: 123456,
    //     patient_id: 123456,
    //     exam_room: "Lau 3, phong so 2",
    //     queue_number: 99,
    //     exam_time: "2018-07-25 10:05:11", // GMT+0
    //   },
    //   error: {
    //     code: 200,
    //     message: "Success"
    //   }
    // }
    var resp = await Helper.RequestPromise({
      url: server + route,
      headers: headers,
      method: 'POST',
      body: data,
      json: true
    });

    if (resp.success) {
      return true;
    }
  } else {
    return true;
  }

  return false;
}

// Mockup register true
function TestOtherSystem(source) {
  var data = {
    patient: {
      patient_code: '00123'
    },
    clinic: 'V103', // Phòng khám
    num_order: '003',
    source: 'hong_duc' // Default
  };
  switch (source) {
    case 'ung_buou':
      data.source = source;
      break;
    case 'nhi_dong':
      data.source = source;
      break;
    case 'hong_duc':
      data.source = source;
      break;
  }

  return data;
}

function CheckPromotionDiscount(amount, promotion) {
  var discount = 0;
  console.log('promotion schedule == ', promotion);
  if (promotion)
    if (promotion.discountType == 'percent') {
      discount = Math.floor((amount * promotion.discount) / 100);
    } else if (promotion.discountType == 'amount') {
      discount = promotion.discount;
    }

  amount = amount - discount;
  return amount;
}

async function GetHospitalPrice(source, examAreaId, examType, doctorId, payment, profileId, numInsurrance) {
  try {
    var price = 0;
    console.log(examAreaId);
    var examArea = await ExamAreaModel.findOne({ _id: examAreaId });
    console.log('examArea  ', examArea);
    var sources = await SourceService.List();
    var sourceHos = sources.filter(item => item.key == source);

    if (sourceHos.length > 0)
      if (sourceHos[0].pay_hospital_fee) {
        if (source == 'hong_duc' && examArea && (!payment || payment == 'pay_all')) {
          // if set up use pay for hospital
          // Check source exam type, doctorId to calculator price
          // for test get default 15000
          // if (doctorId){
          //   // If have doctor then get price KH-YC
          //   examArea.hong_duc = 'KH-YC'
          // }
          var hisExam = await HisExamModel.findOne({ code: examArea.hong_duc });
          console.log('kiem tran kham yc ', hisExam);
          if (hisExam) {
            // Test default service
            var examTypes = await ExamTypeService.List({ source: source });
            console.log('examTypes ', examTypes);
            var profile = await profileModel.Model.findOne({ _id: profileId });
            if (examType && profile) {
              var chooseType = examTypes.filter(item => item.type == examType);
              if (chooseType[0] && chooseType[0].type == 'bhyt' && numInsurrance) {
                // Check dung tuyen thi lay gia bhyt

                // request BHYT
                var data = {
                  hoTen:
                    profile.name && profile.name.trim() != ''
                      ? profile.name
                      : profile.last_name + ' ' + profile.first_name,
                  ngaySinh: moment(profile.birthday).format('DD/MM/YYYY'),
                  maThe: numInsurrance
                };

                var resp = await InsuranceUtil.GetInsuranceInfo(data);
                console.log('resp.data_response.maDKBD ', resp.data_response ? resp.data_response.maDKBD : null);
                console.log('sourceHos[0].Ma_DK_BHYT  ', sourceHos[0].Ma_DK_BHYT);

                if (resp && resp.data_response.maDKBD == sourceHos[0].Ma_DK_BHYT) {
                  price = hisExam.insurance_price;
                } else {
                  price = hisExam.service_price;
                }
              } else price = hisExam.service_price;
            } else price = hisExam.service_price;
          }
        }

        if (source == 'drkhoa' && examArea && (!payment || payment == 'pay_all')) {
          // if set up use pay for hospital
          // Check source exam type, doctorId to calculator price
          // for test get default 15000
          var hisExam = await drKhoaExamModel.findOne({ code: examArea.drkhoa });

          if (hisExam) {
            // Test default service
            var examTypes = await ExamTypeService.List({ source: source });
            console.log('examTypes ', examTypes);
            var profile = await profileModel.Model.findOne({ _id: profileId });
            if (examType && profile) {
              var chooseType = examTypes.filter(item => item.type == examType);
              if (chooseType[0] && chooseType[0].type == 'bhyt' && numInsurrance) {
                // Check dung tuyen thi lay gia bhyt

                // request BHYT
                var data = {
                  hoTen:
                    profile.name && profile.name.trim() != ''
                      ? profile.name
                      : profile.last_name + ' ' + profile.first_name,
                  ngaySinh: moment(profile.birthday).format('DD/MM/YYYY'),
                  maThe: numInsurrance
                };

                var resp = await InsuranceUtil.GetInsuranceInfo(data);
                console.log('resp.data_response.maDKBD ', resp.data_response ? resp.data_response.maDKBD : null);
                console.log('sourceHos[0].Ma_DK_BHYT  ', sourceHos[0].Ma_DK_BHYT);

                if (resp && resp.data_response.maDKBD == sourceHos[0].Ma_DK_BHYT) {
                  price = hisExam.insurance_price;
                } else {
                  price = hisExam.service_price;
                }
              } else price = hisExam.service_price;
            } else price = hisExam.service_price;
          }
        }
      }

    if (source == 'ung_buou' && sourceHos[0] && sourceHos[0].price_by_spec[examArea.ung_buou]) {
      price = sourceHos[0].price_by_spec[examArea.ung_buou];
    }
  } catch (ex) {
    console.error(ex);
    return false;
  }

  return price;
}

async function SendNoti(apptId) {
  var appointment = await scheduleAppointmentModel.findOne({ _id: apptId });
  var firebaseToken = await FireBaseModel.Model.findOne({
    user: appointment.user
  });
  var user = await UserModel.Model.findOne({ _id: appointment.user });
  var profile = await profileModel.Model.findOne({ _id: appointment.profile });
  // Send Noti

  var sources = await SourceService.List();
  var source = sources.filter(item => item.key == appointment.source);
  let notiData = null;
  var detail = '';

  switch (appointment.status) {
    case 'registed':
      notiData = JSON.parse(JSON.stringify(ScheduleConst.Notification.Schedule.REGISTED));
      notiData.title = notiData.title.replace('@hospitalName@', source[0].name);
      if (appointment.source != 'nhi_dong' && appointment.num_order && appointment.num_order.toString().trim() != '') {
        detail += `Số thứ tự của bạn là ${appointment.num_order}.`;
      }

      if (appointment.clinic && appointment.num_order.toString().trim() != '') {
        detail += ` Phòng ${appointment.clinic}`;
      }

      if (!appointment.suggest_time) {
        if (appointment.appoint_date) detail += ` Ngày ${moment(appointment.appoint_date).format('DD/MM/YYYY')}`;

        if (appointment.time) {
          var time = moment(appointment.appoint_date).format('HH:mm');
          detail += ` vào lúc ${time}`;
        }
      } else {
        detail += ` Ngày ${moment(appointment.suggest_time).format('DD/MM/YYYY')}`;
        var time = moment(appointment.suggest_time).format('HH:mm');
        detail += ` vào lúc ${time}`;
      }

      console.log('detai == ', detail);
      notiData.body = notiData.body.replace('@Detail@', detail);
      notiData.type = '38';
      notiData.extra.schedule = appointment._id;
      notiData.extra.time = appointment.appoint_date;
      if (source && source.length > 0) notiData.extra.have_time = source[0].enable_time;
      if (appointment.source) {
        try {
          await PushNotification.SendNotificationWithPromise(notiData, firebaseToken.token);
        } catch (error) {
          console.error('[SendNoti4]', error);
        }
      }
      // Send SMS
      var detailSMS = '';
      if (appointment.num_order && appointment.num_order.toString().trim() != '') {
        detailSMS += `Ma benh nhan ${appointment.patient_code}. So thu tu cua ban la  ${appointment.num_order}.`;
      }

      if (appointment.clinic && appointment.num_order.toString().trim() != '') {
        detailSMS += ` Phong ${appointment.clinic}`;
      }

      if (!appointment.suggest_time) {
        if (appointment.appoint_date) detailSMS += ` Ngay ${moment(appointment.appoint_date).format('DD/MM/YYYY')}`;

        if (appointment.time) {
          var time = moment(appointment.appoint_date).format('HH:mm');
          detailSMS += ` vao luc ${time}`;
        }
      } else {
        detailSMS += ` Ngay ${moment(appointment.suggest_time).format('DD/MM/YYYY')}`;
        var time = moment(appointment.suggest_time).format('HH:mm');
        detailSMS += ` vao luc ${time}`;
      }

      if (appointment.room_num) {
        detailSMS += ` , ${Helper.convertViToEng(appointment.room_num)}`;
      }

      if (appointment.shift && appointment.shift.name) {
        detailSMS += ` , ${Helper.convertViToEng(appointment.shift.name)}`;
      }

      var smsData = ScheduleConst.SMS.Schedule.REGISTED;
      smsData = smsData.replace('@Detail@', detailSMS);

      var phone = profile && profile.phone ? profile.phone : user.username;
      var SMS = await SMSService.SendSMS(phone, smsData);

      break;
    case 'paid':
      notiData = JSON.parse(JSON.stringify(ScheduleConst.Notification.Schedule.WAIT_ACCESS));
      if (appointment.source == 'ung_buou') {
        notiData.body = notiData.body.replace('@Detail@', detail);
        notiData.type = '38';
        notiData.extra.schedule = appointment._id;
        notiData.extra.time = appointment.appoint_date;
        if (appointment.source) {
          try {
            await PushNotification.SendNotificationWithPromise(notiData, firebaseToken.token);
          } catch (error) {
            console.error('[SendNoti4]', error);
          }
        }
      }
      break;
  }
}

function ParseTime(time) {
  // time format 24 hours Ext 07:14, 13:00,
  if (time.trim() == '') return false;

  var arrTime = time.split(':');
  if (arrTime.length < 2) return false;

  // convert to min
  var minute = parseInt(arrTime[0].trim()) * 60 + parseInt(arrTime[1].trim());
  console.log('minute ', minute);
  return minute;
}

// Call check
async function ChangeDraftToFail() {
  try {
    var appts = await scheduleAppointmentModel.update(
      { status: 'draft' },
      {
        $set: { status: 'fail' },
        $addToSet: {
          update: {
            date: new Date(),
            action: 'change_status'
          }
        }
      },
      { multi: true }
    );
    // Update to fail
  } catch (ex) {
    console.error(ex);
  }
}

//
async function ChangeToExpire() {
  try {
    var expire = moment().add(-ScheduleConst.EXPIRE_AFTER, 'h');
    //console.log("expiredDate", expire);
    var appts = await scheduleAppointmentModel.update(
      { status: 'registed', appoint_date: { $lt: new Date(expire) } },
      {
        $set: { status: 'expire' },
        $addToSet: {
          update: {
            date: new Date(),
            action: 'change_status'
          }
        }
      },
      { multi: true }
    );
    // Update to expire
  } catch (ex) {
    console.error(ex);
  }
}

// Get block and STT
function GetBlockAndSeq(time, strTime) {
  try {
    var blocks = ScheduleConst.blocks;
    var time = strTime || moment(time).format('HH:mm');
    var minTime = Helper.ConvertStrTimeToInt(time);
    var result = {
      block: 1,
      STT: 0
    };

    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i];
      var arrTime = block.offset.split('-');
      var minBegin = Helper.ConvertStrTimeToInt(arrTime[0].trim());
      var minTo = Helper.ConvertStrTimeToInt(arrTime[arrTime.length - 1].trim());
      console.log('minBegin,minTo,minTime', minBegin, minTo, minTime);
      if (minBegin <= minTime && minTime <= minTo) {
        result.block = block.id;
        result.STT = block.times.indexOf(time) + 1;
        console.log(result);
        return result;
      }
    }

    return false;
  } catch (ex) {
    console.error(ex);
  }
}

let dsSTT = [];

function GenSTT() {
  for (var i = 1; i <= 50; i++) {
    if (i % 2 != 0) dsSTT.push(i);
  }
}

function CalculateSTT(time, dsSTT) {
  var timeInfo = GetBlockAndSeq(null, time);
  var blocks = ScheduleConst.blocks;
  var block = null;
  for (var i = 0; i < blocks.length; i++) {
    if (timeInfo.block == blocks[i].id) {
      block = blocks[i];
    }
  }

  if (!block) return false;
  var maxSTT = 50;
  var maxHours = 4; // hours
  var minPerSTT = (4 * 60) / maxSTT;
  var offset = block.offset;
  var arrTime = offset.split('-');
  var startTime = Helper.ConvertStrTimeToInt(arrTime[0]); // min
  var selectedTime = Helper.ConvertStrTimeToInt(time);
  var duration = Math.floor(selectedTime - startTime); // min
  var sugeSTT = Math.floor(duration / minPerSTT);
  console.log(' dsSTT', dsSTT);
  var arrAllowTime = [];
  for (var i = 0; i < dsSTT.length; i++) {
    var startTime = 7 * 60; // min
    // parse to Houres
    var strTime = ParseMinToHours(startTime + dsSTT[i] * minPerSTT);
    arrAllowTime.push({
      time: strTime,
      STT: dsSTT[i]
    });
  }
  console.log(' arrAllowTime', arrAllowTime);

  console.log(' minPerSTT', minPerSTT);
  console.log('startTime,selectedTime ,duration,sugeSTT', startTime, selectedTime, duration, sugeSTT);
  if (dsSTT.indexOf(sugeSTT) > -1) {
    return sugeSTT;
  } else {
    while (dsSTT.indexOf(sugeSTT) == -1 && sugeSTT <= dsSTT[dsSTT.length - 1]) {
      sugeSTT++;
      if (dsSTT.indexOf(sugeSTT) > -1) {
        return sugeSTT;
      }
    }
  }
}

function ConvertStrTimeToInt(time) {
  try {
    // Format HH:mm
    // Default return min
    var time = time || '';
    var min = 0;
    if (time != '') {
      let arrTime = time.split(':');
      if (arrTime.length > 1) min = parseInt(arrTime[0]) * 60 + parseInt(arrTime[1]);
    }

    return min;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

function ParseMinToHours(time) {
  var hour = Math.floor(time / 60);
  var min = Math.floor(time % 60);
  console.log('min', min);
  return (hour < 10 ? '0' + hour : hour) + ':' + (min < 10 ? '0' + min : min);
}

async function BookUngBuouKhoaNoi4(apptId) {
  try {
    var appt = await scheduleAppointmentModel.findOne({
      _id: apptId
    });

    var profile = await profileModel.Model.findOne({ _id: appt.profile });
    var examArea = await ExamAreaModel.findOne({ _id: appt.exam_area });

    var user = await UserModel.Model.findOne({ _id: appt.user }, { username: 1 });
    // Find Location UB
    var province = await ProvinceModel.FindOneByIdWithPromise(profile.location.province.province_id);
    var district = await DistrictModel.FindOneByIdWithPromise(profile.location.district.district_id);
    var ward = await WardModel.FindOneByIdWithPromise(profile.location.ward.ward_id);

    if (!province || province.length == 0 || !district || district.length == 0 || !ward || ward.length == 0)
      return {
        error: true,
        msg: 'Không tìm thấy thông tin tỉnh/thành hoặc quận/huyện hoặc phường/xã này trên hệ thống bệnh viện ung bướu'
      };

    var data = {
      MaYTe: '701421.16099080',
      MaLichKham: '8'
    };
    // Get Lich Kham
    var lichKhamId = await SearchLichKhamId({
      doctor_id: appt.doctor.id,
      appoint_date: moment(appt.appoint_date).format('DD/MM/YYYY'),
      shift_id: appt.shift.id,
      exam_type: appt.exam_type
    });

    if (!lichKhamId) {
      console.log('Không tìm thấy lịch khám.');
      return { error: true, msg: 'Không tìm thấy lịch khám' };
    }

    data = {
      MaYTe: profile.ung_buou.patient_code,
      MaLichKham: lichKhamId.toString()
    };

    // var dataReqLich = {
    //   MaBacSi:"1908",
    //   NgayKham:"10/08/2019",
    //   BuoiKham : 1
    // }

    // var respLich = await Helper.RequestPromise({
    //   url: ScheduleConst.List_Doctor_Noi4,//khoa noi 4 ,
    //   method: 'POST',
    //   body: dataReqLich,
    //   json: true
    // })

    // if (respLich.code == '200' && respLich.list.length > 0){
    //   data.LichKham_Id = respLich.list[0].LichKham_Id;
    // }

    var resData = {
      code: '200',
      message: null,
      hangcho: {
        HangCho_Id: 11,
        MaYTe: '701421.16099080',
        TenBenhNhan: 'Nguyễn Thị Ánh Nguyệt',
        NamSinh: 1979,
        GioiTinh: 'G',
        DiaChi: '79/392, Khu Phố 1, Phường Tân Mai, Thành phố Biên Hòa, Đồng Nai',
        BacSiKham: 'MAI THANH CÚC',
        NgayKham: '2019-08-10T00:00:00',
        BuoiKham: 2,
        STT: 2,
        LichKham_Id: 8,
        SoLuuTru: '0000094/19',
        SoBenhAn: '19C.060517/NT',
        TrangThai: 'ChoTiepNhan',
        PhongKham: 'Phòng khám số 1'
      }
    };

    if (AppConst.ENV == 'prod') {
      resData = await Helper.RequestPromise({
        url: ScheduleConst.Create_Apptoint_UB_Noi4, //khoa noi 4 ,
        method: 'POST',
        body: data,
        json: true
      });
    }

    //var resData = {"code": "201", "message": "Het So"};
    console.log('Noi 4 data resp', resData);
    //check full stt
    if (resData && resData.code == '201') {
      return { error: true, msg: 'Đã hết số thứ tự đặt khám' };
    }

    if (!resData || resData.code != '200') return false;

    //console.log("resData",resData)
    var dataUpdate = {
      status: 'registed',
      // clinic: resData.SoPhong,
      num_order: resData.hangcho.STT,
      room_num: resData.hangcho.PhongKham || '',
      // suggest_time: new Date(moment(resData.NgayYeuCau, "DD/MM/YYYY hh:mm"))
      ung_buou_meta: resData.hangcho
    };

    console.log('Update noi 4', dataUpdate);

    if (resData.MaYTe) dataUpdate.patient_code = resData.MaYTe;
    var updateAppt = false;
    if (resData) {
      updateAppt = await scheduleAppointmentModel.findOneAndUpdate(
        {
          _id: appt._id
        },
        {
          $set: dataUpdate,
          $addToSet: {
            update: {
              date: new Date()
            }
          }
        },
        {
          new: true
        }
      );
    }
    console.log('updateAppt', updateAppt);

    return updateAppt;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

async function SearchLichKhamId(params) {
  try {
    // Ext :
    // param = {
    //   doctoc_id : 1,
    //   appoint_date : '10/08/2019',
    //   shift_id : 1 ,
    //   exam_type : 1
    // }

    let data = {
      MaBacSi: params.doctor_id.toString(),
      NgayKham: params.appoint_date,
      LoaiDichVu: params.exam_type,
      BuoiKham: params.shift_id.toString()
    };

    var resp = await Helper.RequestPromise({
      url: ScheduleConst.List_Doctor_Noi4,
      method: 'POST',
      body: data,
      json: true
    });

    if (!resp.code) resp.code = '200';
    if (resp && resp.code == '200') {
      if (resp.list && resp.list.length > 0) return resp.list[0].LichKham_Id;
    }

    return false;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

async function SendMailNotiUngBuou(apptId) {
  try {
    let url = ScheduleConst.Send_Noti_UB;
    var headers = {
      username: 'TESTOH',
      password: 'mYLDG9PdBn9ejgHe'
    };
    let appt = await scheduleAppointmentModel.findOne({ _id: apptId });
    let updated = await Helper.RequestPromise({
      url: url,
      method: 'POST',
      headers: headers,
      qs: {
        maDatKham: appt.code
      },
      data: {
        maDatKham: appt.code
      },
      json: true
    });
    console.log('SendMailNotiUngBuou ', updated);

    return updated;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}
/*
 * Check Date & Hour for Ung buou 
 * @tam_soat appointment before 17:00
 * @ngoai_gio appoinment before 21:00
 **/
function checkDateValidFunc(source, speciality, appoint_date, time) {
  appointDate = moment(appoint_date).format("YYYY-MM-DD");
  let dateNow = moment(new Date()).format("YYYY-MM-DD");
  let hourNow = moment(new Date()).format("HH:mm");
  let appointHour = time;
  if (dateNow > appointDate) return false;
  if (dateNow < appointDate) return true;

  if (source == "ung_buou") {
    switch (speciality) {
      case 'tam_soat':
        if (hourNow > appointHour) return false;
        if (appointHour && appointHour > "17:00") return false;
        break;
      case 'ngoai_gio':
        if (hourNow > appointHour) return false;
        if (appointHour && appointHour > "21:00") return false;
        break;
      default:
        return true;
    }
  }
  return true;
}

function promotionInfoHelper(resp, promotion, exchange) {
  resp.promotion = {
    expire: exchange.expire,
    created_time: exchange.created_time,
    promotion: {
      _id: promotion._id,
      title: promotion.title,
      discount: promotion.discount,
      serviceType: promotion.serviceType,
      banner: promotion.banner,
      payment: promotion.payment,
      promotionCode: exchange.promotionCode,
    },
    exchangeId: exchange._id
  }
  return resp;
}

setInterval(async () => {
  // 5 min test
  // Just call when is master
  // Sync change draft to fail
  console.log('global.isMaster = ', global ? global.isMaster : false);
  if (global && global.isMaster) {
    ChangeDraftToFail().then(suc => {
      console.log(suc);
    });
    ChangeToExpire().then(suc => {
      console.log(suc);
    });
  }
}, 60 * 1000);
