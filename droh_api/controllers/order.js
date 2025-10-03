/**
 * Created by Admin on 6/13/2017.
 */

var path = require("path");
var formatCurrency = require("format-currency");
var moment = require("moment");
var Helper = require("../helper/helper");
var logger = require("../helper/logger");
var Validator = require("../helper/validator");
var OrderModel = require("../models/order");
var UserModel = require("../models/user");
var HealthServiceModel = require("../models/health_service");
var AccountModel = require("../models/account");
var FirebaseModel = require("../models/firebase_token");
var ServiceModel = require("../models/service");
var ParaclinicalModel = require("../models/paraclinical");
var ProfileModel = require("../models/profile");
var InvoiceModel = require("../models/invoice");
var InvoiceItemModel = require("../models/invoice_item");
var SerialExamModel = require("../HIS_API/model/series_exam");
var ImageModel = require("../models/image");
// Promotion Module
var PromotionModel = require("../promotion_module/promotion/promotionModel");
var ExchangeController = require("../promotion_module/exchange/exchangeController");
var ServiceDiscountPolicy = require("../promotion_module/service_discount_policy");
var ExchangeModel = require("../promotion_module/exchange/exchangeVoucher");

// Helper
var OHCardHelper = require("../helper/oh_card");
var Transaction = require("../helper/transaction");
var PushNotification = require("../helper/push_notification");
var ServiceDiscountPolicy = require("../promotion_module/service_discount_policy");
var CustomError           = require('../helper/custom_error');
// Service
var UserService = require("../service/user");
var InvoiceService = require("../service/invoice");
var Error = require("../helper/error");
var mongoose = require("mongoose");
var Constait = require("../contants");
var logModel = {
  funcName: "",
  fileName: "order",
  type: "controller"
};
var logObj = "";
var nconf = require("nconf");
nconf
  .argv()
  .env()
  .file({ file: appRoot + "/config/config.json" });
var Config = require("../config/config.json");
var Constant = require("../contants");
var formatCurrencyOps = {
  minimumFractionDigits: 0
};

const TITLE_DEFAULT = "Chỉ định từ bác sĩ";
const LogDebug      = require('../helper/log_debug');
var OrderController = {
  GetList: function(req, res) {
    logModel.funcName = "GetList";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("GetList!!!", logObj);
    try {
      var query = req.query;
      var options = {};
      if (query) {
        if (query.page) {
          options.page = query.page;
        }

        if (query.status) {
          options.status = query.status;
        }

        if (query.user) {
          options.user = query.user;
        }

        if (query.service) {
          options.service = query.service;
        }

        if (query.search) {
          options.search = query.search;
        }

        if (query.category_type) {
          options.category_type = query.category_type;
        }
      }

      OrderModel.GetList(function(err, result) {
        if (err) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          return;
        }

        result.forEach(item => {
          if (item.status == 6) item.status = 4;

          if (!item.service || !item.service._id)
            item.service = {
              title: TITLE_DEFAULT,
              service_img: {
                url: path.join(Config.image.url + Constant.DEFAULT_SERVICE_URL)
              }
            };
        });

        Helper.ResponseFormat(res, true, result);
      }, options);
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  FindOneByID: function(req, res) {
    logModel.funcName = "FindOneByID";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("FindOneByID!!!", logObj);
    try {
      var param = req.params;
      var query = req.query;
      var options = {};
      var headers = req.headers;
      if (!param || !param.id) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("001", "Request invalid format")
        );
        return;
      }

      OrderModel.FindOneByID(param.id, async function(err, result) {
        if (err) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          return;
        }

        result = JSON.parse(JSON.stringify(result));

        if (result.length > 0) result = result[0];

        if (!result.service || !result.service._id)
          result.service = {
            title: TITLE_DEFAULT,
            service_img: {
              url: path.join(Config.image.url + Constant.DEFAULT_SERVICE_URL)
            }
          };

        if (result.categoryType == "request_paraclinical") {
          result.phone = result.profile.phone;
        }

        //---------- Takeblood --------------
        if (result.categoryType == "take_blood") {
          let shipper_id = result.takeblood_info.shipper ? result.takeblood_info.shipper : null;
          let shipper = null;
          if(shipper_id){
            //shipper = '58d1ed1d63796820d0f35055';
            shipper = await UserModel.FindShipperInfo(shipper_id);
            if(shipper.sex){
              shipper.sex = shipper.sex == 1 ? "male": "female";
            }
          }
          result.takeblood_info.shipper_info = shipper;

          //Get Feedback
          if(result.status == 5 && result.takeblood_info.feedback.list_img.length > 0){
            let feedback_imgs = result.takeblood_info.feedback.list_img;
            let list_feedback_imgs = [];
            for (var i = 0; i < feedback_imgs.length; i++) {
              let feedback_img = await ImageModel.Model.findById(feedback_imgs[i]);
              if(feedback_img){
                feedback_img = Config.image.url + feedback_img.url;
                list_feedback_imgs.push(feedback_img);
              }
            }
            result.takeblood_info.feedback.list_img = list_feedback_imgs;
          }
          //--end Get Feedback
          delete result.takeblood_info.locus_meta;
        }
        //----------------------------------

        console.log("result.profile ", result.profile);
        if (result.profile) {
          result.first_name = result.profile.first_name;
          result.last_name = result.profile.last_name;
          result.location = result.profile.location;
          result.birthday = result.profile.birthday;
        }

        var checkInvoice = query.checkinvoice || headers.checkinvoice || null;
        var invoiceId = null;
        var invoice = null;
        if (result.invoice) invoiceId = result.invoice._id || result.invoice;

        console.log("checkInvoice ", checkInvoice);
        console.log("invoiceId ", invoiceId);
        if (checkInvoice)
          invoice = await InvoiceService.CheckPromotionAndFindPromotionInfo(
            invoiceId,
            null,
            false
          );

        result.invoice = invoice;
        Helper.ResponseFormat(res, true, [result]);
        //Helper.ResponseFormat(res,true,result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  /** Check Order Info before CREATE
    * Render Order Code
    * Check Allow Create Order 
    * Check Service Registed
    **/
  checkBeforeCreate: async (req, res, next) => {
    try{
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;

      var valid = Validator.ValidCreateOrder(data);
      if (!valid.status) {
        return Helper.ResponseFormat(res, false, {}, valid.error);
      }
      //----check User -----
      let user = await UserModel.Model.findById({_id: data.user});
      if(!user){
        throw new CustomError('ProblemData', 'vi', 'Không tồn tại tài khoản này');
      }
      //--------------------

      //----check Profile ----
      var profile = await ProfileModel.Model.findOne({_id: data.profile});
      if(!profile) throw new CustomError('ProblemData', 'vi', 'Không tồn tại hồ sơ này');
      //----------------------

      //----check Account ----
      var account = await AccountModel.Model.findOne({user: user._id});
      if(!account) throw new CustomError('ProblemData', 'vi', 'Không tồn tại ví của tài khoản này');
      //----------------------

      //-- Check exist service --
      let serviceInfo = await HealthServiceModel.Model.findById(data.service);
      if(!serviceInfo){
        throw new CustomError('ProblemData', 'vi', 'Dịch vụ không tồn tại');
      }
      //------------------------

      //----- check Allow ----
      var checked = await CheckAllowCreateOrder(req, profile, serviceInfo, data.services_reg);
      console.log("checked =====", checked);
      if (!checked || !checked.success) {
        throw new CustomError('ProblemData', 'vi', checked ? checked.message : "Problem with data");
      }
      //----------------------

      // ---- check sign dich vụ ---
      var existed = await CheckExist(
        user._id,
        serviceInfo._id,
        profile._id,
        data.services_reg
      );
      if (existed) {
        return Helper.successHandler(res,false,500,{},
          {
            name: "SignedService",
            status: 500,
            message: "Dịch vụ đã đăng kí"
          }
        );
      }
      //---------------------------
      return Helper.ResponseFormat(res, true, true);
    }catch(ex){
      LogDebug.error(ex);
      return Helper.exceptionHandler(res, ex);
    }
  },
  Create: function(req, res) {
    console.log("======================================= CREATE ORDER =========================================");
    logModel.funcName = "Create";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("Create!!!", logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;

      console.log("data 1 ===", data);
      var valid = Validator.ValidCreateOrder(data);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      // Check user Exist;
      UserModel.GetOneByID(data.user, function(err, result) {
        if (err) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          LogDebug.error(err);
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("004", "ID invalid")
          );
          LogDebug.error(err);
          return;
        }

        var userInfo = result[0];
        // Check exist service
        HealthServiceModel.FindOneByID(data.service, async function(
          err,
          result
        ) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("002", "problem with data")
            );
            LogDebug.error(err);
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("004", "ID invalid")
            );
             LogDebug.error(err);
            return;
          }

          var serviceInfo = result[0];
          // Check sign up service
          if (serviceInfo.source)
            data.source = serviceInfo.source
          // check province,district, ward.
          UserService.GetProvinceDistrictWard(
            data.province,
            data.district,
            data.ward,
            function(err, result) {
              if (err) {
                Helper.ResponseFormat(
                  res,
                  false,
                  {},
                  Error.GetError("002", "problem with data")
                );
                return;
              }

              if (result.province) {
                data.province = result.province;
              }

              if (result.district) {
                data.district = result.district;
              }

              if (result.ward) {
                data.ward = result.ward;
              }

              OHCardHelper.GenCodeBySeq("order", "seq", "SV", async function(
                err,
                result
              ) {
                if (err) {
                  Helper.ResponseFormat(
                    res,
                    false,
                    {},
                    Error.GetError("002", "problem with data")
                  );
                   LogDebug.error(err);
                  return;
                }

                if (!result || !result.code || !result.seq) {
                  Helper.ResponseFormat(
                    res,
                    false,
                    {},
                    Error.GetError("002", "problem with data")
                  );
                   LogDebug.error(err);
                  return;
                }

                var codeInfo = result;
                var amount = serviceInfo.price;
                var money_per_credit = cash_info.money_per_credit;
                var credit = Math.floor(amount / money_per_credit);
                var discount = 0;
                var total_money = amount - Math.round(amount * discount);
                var total_credit = credit - Math.round(credit * discount);
                var newOrder = OrderModel.Model();

                (newOrder.user = userInfo._id),
                  (newOrder.service = serviceInfo._id),
                  (newOrder.note = ""),
                  (newOrder.code = codeInfo.code),
                  (newOrder.seq = codeInfo.seq),
                  (newOrder.status = 1),
                  (newOrder.amount = amount),
                  (newOrder.credit = credit),
                  (newOrder.discount = discount),
                  (newOrder.total_money = total_money),
                  (newOrder.total_credit = total_credit),
                  (newOrder.created_time = Helper.GetCurrentDate()),
                  (newOrder.modified_time = Helper.GetCurrentDate()),
                  (newOrder.categoryType = serviceInfo.categoryType);
                  //console.log(" data.source  ===",data.source)
                if (data.source){
                  newOrder.source = data.source
                }

                if (serviceInfo.his_service_pack)
                  newOrder.his_service_pack_code =
                    serviceInfo.his_service_pack_code;
                console.log("data.serial_exam ", data.serial_exam);
                if (data.serial_exam && data.serial_exam != "") {
                  var serialExam = await SerialExamModel.findOne({
                    _id: data.serial_exam
                  });
                  if (
                    serialExam &&
                    serialExam.status == "draft" &&
                    !serialExam.locked
                  )
                    newOrder.serial_exam = serialExam._id;
                }
                if (!req.lang) req.lang = "vi";
                if (data.profile && data.profile.trim() != "") {
                  var profile = await ProfileModel.Model.findOne({
                    _id: data.profile
                  });
                  var checked = await CheckAllowCreateOrder(
                    req,
                    profile,
                    serviceInfo,
                    data.services_reg
                  );
                  if (!checked || !checked.success) {
                    return Helper.successHandler(
                      res,
                      false,
                      501,
                      {},
                      {
                        name: checked ? checked.name : "ProblemData",
                        message: checked ? checked.message : "Problem with data"
                      }
                    );
                     LogDebug.error(err);
                  }
                  newOrder.profile = profile._id;
                  newOrder.phone = profile.phone || profile.phones[0];
                }

                if (data.first_name) {
                  newOrder.first_name = data.first_name;
                }

                if (data.last_name) {
                  newOrder.last_name = data.last_name;
                }

                if (data.phone) {
                  newOrder.phone = data.phone;
                }

                var location = {};
                if (data.address) {
                  location.address = data.address;
                }

                if (data.province && data.province.province_id) {
                  location.province = data.province;
                }

                if (data.district && data.district.district_id) {
                  location.district = data.district;
                }

                if (data.ward && data.ward.ward_id) {
                  location.ward = data.ward;
                }

                Helper.ConsoleLog(location);
                newOrder.location = location;
                // Create Or Update Profile
                if (!newOrder.profile) {
                  var profileInput = {
                    _id: userInfo._id,
                    first_name: data.first_name,
                    last_name: data.last_name,
                    phone: data.phone,
                    location: newOrder.location,
                    sex: data.sex ? data.sex : null,
                    birthday: data.birthday ? data.birthday : null,
                    relationship: data.relationship ? data.relationship : null
                  };

                  console.log("profileInput ", profileInput);
                  var createProfile = await CreateIfNotExsit(profileInput);
                  console.log("createProfile ", createProfile);
                  var checked = await CheckAllowCreateOrder(
                    req,
                    createProfile,
                    serviceInfo,
                    data.services_reg
                  );

                  if (!checked || !checked.success) {
                    return Helper.successHandler(
                      res,
                      false,
                      501,
                      {},
                      {
                        name: checked ? checked.name : "ProblemData",
                        message: checked ? checked.message : "Problem with data"
                      }
                    );
                     LogDebug.error(err);
                  }

                  if (createProfile) {
                    newOrder.profile = createProfile._id;
                  }
                }

                //check sign dich vụ
                var existed = await CheckExist(
                  newOrder.user,
                  newOrder.service,
                  newOrder.profile,
                  data.services_reg
                );
                if (existed) {
                  return Helper.successHandler(
                    res,
                    false,
                    500,
                    {},
                    {
                      name: "SignedService",
                      status: 500,
                      message: "Dịch vụ đã đăng kí"
                    }
                  );
                }
                // Create order with payment = 1 - default
                newOrder.payment_type = 1;
                AccountModel.FindOneByUserID(userInfo._id, async function(
                  err,
                  result
                ) {
                  if (err) {
                    Helper.ResponseFormat(
                      res,
                      false,
                      {},
                      Error.GetError("002", "problem with data")
                    );
                     LogDebug.error(err);
                    return;
                  }

                  if (result.length == 0) {
                    Helper.ResponseFormat(
                      res,
                      false,
                      {},
                      Error.GetError("A001", "Account is not exsited")
                    );
                    return;
                  }

                  var accountInfo = result[0];
                  if (data.payment_type == 2) {
                    if (newOrder.categoryType == "examination") {
                      if (!data.services_reg) {
                        data.services_reg = [];
                        serviceInfo.services.forEach(service => {
                          data.services_reg.push(service.service_id);
                        });
                      }

                      var servicesCheck = await ReturnPayment(
                        data.services_reg,
                        serviceInfo._id,
                        req.user._id
                      );
                      var payment = 0;
                      servicesCheck.forEach(service => {
                        payment += service.payment_price;
                      });

                      console.log("must payment ", payment);
                      var paymentInfo = await CheckAmountPayment(
                        data.services_reg,
                        serviceInfo._id,
                        req.user._id,
                        "prepay"
                      );
                      console.log("paymentInfo ==", paymentInfo);
                      if (
                        !paymentInfo ||
                        accountInfo.balance < paymentInfo.payment
                      )
                        return Helper.ResponseFormat(
                          res,
                          false,
                          {},
                          Error.GetError(
                            "A005",
                            "Account balance not enought to pay for service please cash in credit."
                          )
                        );
                    } else {
                      var invoice = await InvoiceService.checkPromotionForHealthService(
                        req.user._id,
                        data.service,
                        "prepay"
                      );
                      var checkAccount = await InvoiceService.CheckAccountEnougthPaymentInvoice(
                        invoice
                      );
                      if (!checkAccount) {
                        Helper.ResponseFormat(
                          res,
                          false,
                          {},
                          Error.GetError(
                            "A005",
                            "Account balance not enought to pay for service please cash in credit."
                          )
                        );
                        return;
                      }
                    }

                    newOrder.payment_type = 2;
                  }

                  if (newOrder.categoryType == "examination" || newOrder.categoryType == "out_hospital") {
                    var services = serviceInfo.services;
                    // Check disable service 
                   
                    console.log("data.services_reg ", data.services_reg);

                    if (data.services_reg)
                      for (var i = services.length - 1; i >= 0; i--)
                        if (
                          services[i] &&
                          data.services_reg.indexOf(services[i].service_id) ==
                            -1
                        ) {
                          services.splice(i, 1);
                          //i++;
                          // console.log("services == ",services)
                        }

                    console.log("services.length ", services.length);
                    if (services.length == 0)
                      return Helper.successHandler(
                        res,
                        false,
                        500,
                        {},
                        {
                          name: "ServiceInvalid",
                          status: 500,
                          message: "Service not exist."
                        }
                      );

                    var checkDisable = await CheckDisabledV2(services, data.source)
                    if (checkDisable.haveDisabled)
                        return Helper.successHandler(res,false,500,{}, {
                          name: "HaveDisableService",
                          status: 500,
                          message: "Không thể đăng kí vì có dich vụ bị khóa."
                        })

                    if (checkDisable.sourceNotMatch)
                        return Helper.successHandler(res,false,500,{}, {
                          name: "WrongSourceService",
                          status: 500,
                          message: "Không thể đăng kí vì có dich vụ không trùng bệnh viện đăng ký."
                        })

                    var diagnose = serviceInfo.diagnose || serviceInfo.title;
                    var success = await CreateListParaclinical(
                      newOrder.user,
                      services,
                      newOrder,
                      diagnose
                    );
                    if (success) {
                      newOrder.paraclinicals = success.paraclinicals;
                      services = success.services;
                      newOrder = success.order;
                    }

                    var discount = 0,
                      total = 0,
                      origin_amount = 0;
                    services.forEach(service => {
                      origin_amount += service.normal_price;
                      discount += service.discount || 0;
                      console.log(
                        "typeof service.payment_price ",
                        typeof service.payment_price
                      );
                      total +=
                        typeof service.payment_price !== "number"
                          ? service.normal_price
                          : service.payment_price;
                    });

                    console.log(" origin_amount ==", origin_amount);
                    newOrder.amount = origin_amount;
                    newOrder.credit = origin_amount;
                    newOrder.total_credit = total;
                    newOrder.total_money = total;
                    newOrder.discount = discount;
                  }


                  console.log("newOrder =====",newOrder)
                  OrderModel.Create(newOrder,  async function(err, result) {
                    if (err) {
                      Helper.ResponseFormat(
                        res,
                        false,
                        {},
                        Error.GetError("002", "problem with data")
                      );
                       LogDebug.error(err);
                      return;
                    }

                    var createOrder = result;

                    if (createOrder.sendNotiData && typeof createOrder.sendNotiData === 'object') {
                      try {
                        const { dataSendNoti, token } = createOrder.sendNotiData;
                        await PushNotification.SendNotificationWithPromise(dataSendNoti, token);
                      } catch (pushNotiError) {
                        console.error('[push_noti] fail with error: ', pushNotiError.message, pushNotiError);
                      }
                    }

                    if (data.payment_type == 2) {
                      // Find Account
                      var currentDate = Helper.GetCurrentDate();
                      var years = currentDate.getFullYear();
                      var month = currentDate.getMonth() + 1;
                      var strMonth = month.toString();
                      if (strMonth.length < 2) {
                        strMonth = "0" + strMonth;
                      }
                    }
                    var condQuery = {
                      promo_category : 'special',
                      promotion : { $ne : null },
                      service_examination: newOrder.service,
                      active: true,
                      delete: { $ne: true },
                      $and: [
                        {
                          start_time: {
                            $lte: new Date()
                          }
                        },
                        {
                          expire_time: {
                            $gte: new Date()
                          }
                        }
                      ]
                    }

                    console.log("condQuery ",condQuery);
                    var discountPolicies = await ServiceDiscountPolicy.model.find(condQuery);

                    // Update exchange used 
                    if (discountPolicies.length >0){
                      console.log('discountPolicies ',discountPolicies)
                      discountPolicies.forEach(async (item) =>{
                        var condition = {
                          buyer : createOrder.user,
                          promotion : item.promotion,
                          status : 'new'
                        }

                        //console.log("update exchange",condition)
                        var updateExchane = await ExchangeModel.Model.update(condition,{ status : 'used' })

                        console.log("updateExchane ",updateExchane)
                      })
                    }


                    Helper.ResponseFormat(res, true, {
                      _id: result._id,
                      code: result.code
                    });
                  });
                });
              });
            }
          );
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  /*
  * V2 - Create Order 
  * Include change: extra params: exchangeId 
  * Change check & Compare: Price And Payent And Account balance 
  * check Promotion In Invoice Service With new function 
  */
  CreateV2: function(req, res) {
    console.log("======================================= CREATE ORDER =========================================");
    logModel.funcName = "Create";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("Create!!!", logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      var promotionId = false;

      console.log("data 1 ===", data);
      var valid = Validator.ValidCreateOrder(data);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      // Check user Exist;
      UserModel.GetOneByID(data.user, function(err, result) {
        if (err) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          LogDebug.error(err);
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("004", "ID invalid")
          );
          LogDebug.error(err);
          return;
        }

        var userInfo = result[0];
        // Check exist service
        HealthServiceModel.FindOneByID(data.service, async function(
          err,
          result
        ) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("002", "problem with data")
            );
            LogDebug.error(err);
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("004", "ID invalid")
            );
             LogDebug.error(err);
            return;
          }
          //------- Promotion ID ------
          if(data.exchangeId){
            let exchangeResult = await ExchangeModel.Model.findById(data.exchangeId);
                promotionId = exchangeResult && exchangeResult.promotion 
                              ? exchangeResult.promotion 
                              : false;
                console.log("promotionId =================", promotionId);
          }
          //------- End Promotion ID -----

          var serviceInfo = result[0];
          // Check sign up service
          if (serviceInfo.source)
            data.source = serviceInfo.source
          // check province,district, ward.
          UserService.GetProvinceDistrictWard(
            data.province,
            data.district,
            data.ward,
            function(err, result) {
              if (err) {
                Helper.ResponseFormat(
                  res,
                  false,
                  {},
                  Error.GetError("002", "problem with data")
                );
                return;
              }

              if (result.province) {
                data.province = result.province;
              }

              if (result.district) {
                data.district = result.district;
              }

              if (result.ward) {
                data.ward = result.ward;
              }

              OHCardHelper.GenCodeBySeq("order", "seq", "SV", async function(
                err,
                result
              ) {
                if (err) {
                  Helper.ResponseFormat(
                    res,
                    false,
                    {},
                    Error.GetError("002", "problem with data")
                  );
                   LogDebug.error(err);
                  return;
                }

                if (!result || !result.code || !result.seq) {
                  Helper.ResponseFormat(
                    res,
                    false,
                    {},
                    Error.GetError("002", "problem with data")
                  );
                   LogDebug.error(err);
                  return;
                }

                var codeInfo = result;
                var amount = serviceInfo.price;
                var money_per_credit = cash_info.money_per_credit;
                var credit = Math.floor(amount / money_per_credit);
                var discount = 0;
                var total_money = amount - Math.round(amount * discount);
                var total_credit = credit - Math.round(credit * discount);
                var newOrder = OrderModel.Model();

                (newOrder.user = userInfo._id),
                  (newOrder.service = serviceInfo._id),
                  (newOrder.note = ""),
                  (newOrder.code = codeInfo.code),
                  (newOrder.seq = codeInfo.seq),
                  (newOrder.status = 1),
                  (newOrder.amount = amount),
                  (newOrder.credit = credit),
                  (newOrder.discount = discount),
                  (newOrder.total_money = total_money),
                  (newOrder.total_credit = total_credit),
                  (newOrder.created_time = Helper.GetCurrentDate()),
                  (newOrder.modified_time = Helper.GetCurrentDate()),
                  (newOrder.categoryType = serviceInfo.categoryType);
                  //console.log(" data.source  ===",data.source)
                if (data.source){
                  newOrder.source = data.source
                }

                if (serviceInfo.his_service_pack)
                  newOrder.his_service_pack_code =
                    serviceInfo.his_service_pack_code;
                console.log("data.serial_exam ", data.serial_exam);
                if (data.serial_exam && data.serial_exam != "") {
                  var serialExam = await SerialExamModel.findOne({
                    _id: data.serial_exam
                  });
                  if (
                    serialExam &&
                    serialExam.status == "draft" &&
                    !serialExam.locked
                  )
                    newOrder.serial_exam = serialExam._id;
                }
                if (!req.lang) req.lang = "vi";
                if (data.profile && data.profile.trim() != "") {
                  var profile = await ProfileModel.Model.findOne({
                    _id: data.profile
                  });
                  var checked = await CheckAllowCreateOrder(
                    req,
                    profile,
                    serviceInfo,
                    data.services_reg
                  );
                  if (!checked || !checked.success) {
                    return Helper.successHandler(
                      res,
                      false,
                      501,
                      {},
                      {
                        name: checked ? checked.name : "ProblemData",
                        message: checked ? checked.message : "Problem with data"
                      }
                    );
                     LogDebug.error(err);
                  }
                  newOrder.profile = profile._id;
                  newOrder.phone = profile.phone || profile.phones[0];
                }

                if (data.first_name) {
                  newOrder.first_name = data.first_name;
                }

                if (data.last_name) {
                  newOrder.last_name = data.last_name;
                }

                if (data.phone) {
                  newOrder.phone = data.phone;
                }

                var location = {};
                if (data.address) {
                  location.address = data.address;
                }

                if (data.province && data.province.province_id) {
                  location.province = data.province;
                }

                if (data.district && data.district.district_id) {
                  location.district = data.district;
                }

                if (data.ward && data.ward.ward_id) {
                  location.ward = data.ward;
                }

                Helper.ConsoleLog(location);
                newOrder.location = location;
                // Create Or Update Profile
                if (!newOrder.profile) {
                  var profileInput = {
                    _id: userInfo._id,
                    first_name: data.first_name,
                    last_name: data.last_name,
                    phone: data.phone,
                    location: newOrder.location,
                    sex: data.sex ? data.sex : null,
                    birthday: data.birthday ? data.birthday : null,
                    relationship: data.relationship ? data.relationship : null
                  };

                  console.log("profileInput ", profileInput);
                  var createProfile = await CreateIfNotExsit(profileInput);
                  console.log("createProfile ", createProfile);
                  var checked = await CheckAllowCreateOrder(
                    req,
                    createProfile,
                    serviceInfo,
                    data.services_reg
                  );

                  if (!checked || !checked.success) {
                    return Helper.successHandler(
                      res,
                      false,
                      501,
                      {},
                      {
                        name: checked ? checked.name : "ProblemData",
                        message: checked ? checked.message : "Problem with data"
                      }
                    );
                     LogDebug.error(err);
                  }

                  if (createProfile) {
                    newOrder.profile = createProfile._id;
                  }
                }

                //check sign dich vụ
                var existed = await CheckExist(
                  newOrder.user,
                  newOrder.service,
                  newOrder.profile,
                  data.services_reg
                );
                if (existed) {
                  return Helper.successHandler(
                    res,
                    false,
                    500,
                    {},
                    {
                      name: "SignedService",
                      status: 500,
                      message: "Dịch vụ đã đăng kí"
                    }
                  );
                }
                // Create order with payment = 1 - default
                newOrder.payment_type = 1;
                AccountModel.FindOneByUserID(userInfo._id, async function(
                  err,
                  result
                ) {
                  if (err) {
                    Helper.ResponseFormat(
                      res,
                      false,
                      {},
                      Error.GetError("002", "problem with data")
                    );
                     LogDebug.error(err);
                    return;
                  }

                  if (result.length == 0) {
                    Helper.ResponseFormat(
                      res,
                      false,
                      {},
                      Error.GetError("A001", "Account is not exsited")
                    );
                    return;
                  }

                  var accountInfo = result[0];
                  if (data.payment_type == 2) {
                    if (newOrder.categoryType == "examination") {
                      if (!data.services_reg) {
                        data.services_reg = [];
                        serviceInfo.services.forEach(service => {
                          data.services_reg.push(service.service_id);
                        });
                      }
                      /* @resServiceIds, serviceExaminationId, userId, checkDiscount, promotionId*/
                      var servicesCheck = await OverRideOldFunc.ReturnPayment(
                        data.services_reg,
                        serviceInfo._id,
                        req.user._id,
                        true,
                        promotionId
                      );
                      var payment = 0;
                      servicesCheck.forEach(service => {
                        payment += service.payment_price;
                      });

                      console.log("must payment ", payment);

                      /*@services_reg, healthServiceId, userId, payment, promotionId*/
                      var paymentInfo = await OverRideOldFunc.CheckAmountPayment(
                        data.services_reg,
                        serviceInfo._id,
                        req.user._id,
                        "prepay",
                        promotionId
                      );
                      console.log("paymentInfo ==", paymentInfo);
                      if (
                        !paymentInfo ||
                        accountInfo.balance < paymentInfo.payment
                      )
                        return Helper.ResponseFormat(
                          res,
                          false,
                          {},
                          Error.GetError(
                            "A005",
                            "Account balance not enought to pay for service please cash in credit."
                          )
                        );
                    } else {
                      /*@userId, healthServiceId, payment, regServices, promotionId*/
                      var invoice = await InvoiceService.checkPromotionForHealthServiceOverride(
                        req.user._id,
                        data.service,
                        "prepay",
                        [],
                        promotionId
                      );
                      var checkAccount = await InvoiceService.CheckAccountEnougthPaymentInvoice(
                        invoice
                      );
                      if (!checkAccount) {
                        Helper.ResponseFormat(
                          res,
                          false,
                          {},
                          Error.GetError(
                            "A005",
                            "Account balance not enought to pay for service please cash in credit."
                          )
                        );
                        return;
                      }
                    }

                    newOrder.payment_type = 2;
                  }
                  //-------------- tạo data newOrder Gói khám ------
                  if (newOrder.categoryType == "examination" || newOrder.categoryType == "out_hospital") {
                    var services = serviceInfo.services;
                    // Check disable service 
                   
                    console.log("data.services_reg ", data.services_reg);

                    if (data.services_reg)
                      for (var i = services.length - 1; i >= 0; i--)
                        if (
                          services[i] &&
                          data.services_reg.indexOf(services[i].service_id) ==
                            -1
                        ) {
                          services.splice(i, 1);
                          //i++;
                          // console.log("services == ",services)
                        }

                    console.log("services.length ", services.length);
                    if (services.length == 0)
                      return Helper.successHandler(
                        res,
                        false,
                        500,
                        {},
                        {
                          name: "ServiceInvalid",
                          status: 500,
                          message: "Service not exist."
                        }
                      );

                    var checkDisable = await CheckDisabledV2(services, data.source)
                    if (checkDisable.haveDisabled)
                        return Helper.successHandler(res,false,500,{}, {
                          name: "HaveDisableService",
                          status: 500,
                          message: "Không thể đăng kí vì có dich vụ bị khóa."
                        })

                    if (checkDisable.sourceNotMatch)
                        return Helper.successHandler(res,false,500,{}, {
                          name: "WrongSourceService",
                          status: 500,
                          message: "Không thể đăng kí vì có dich vụ không trùng bệnh viện đăng ký."
                        })

                    var diagnose = serviceInfo.diagnose || serviceInfo.title;
                    /*@userId, services, order, diagnose, promotionId*/
                    var success = await OverRideOldFunc.CreateListParaclinical(
                      newOrder.user,
                      services,
                      newOrder,
                      diagnose
                    );
                    if (success) {
                      newOrder.paraclinicals = success.paraclinicals;
                      services = success.services;
                      newOrder = success.order;
                    }

                    var discount = 0,
                      total = 0,
                      origin_amount = 0;
                    services.forEach(service => {
                      origin_amount += service.normal_price;
                      discount += service.discount || 0;
                      console.log(
                        "typeof service.payment_price ",
                        typeof service.payment_price
                      );
                      total +=
                        typeof service.payment_price !== "number"
                          ? service.normal_price
                          : service.payment_price;
                    });

                    console.log(" origin_amount ==", origin_amount);
                    newOrder.amount = origin_amount;
                    newOrder.credit = origin_amount;
                    newOrder.total_credit = total;
                    newOrder.total_money = total;
                    newOrder.discount = discount;
                  }else{//Dịch vụ khác ----
                    newOrder.amount       = invoice.originMoney;
                    newOrder.credit       = invoice.originCredit;
                    newOrder.total_credit = invoice.totalCredit;
                    newOrder.total_money  = invoice.totalMoney;
                    newOrder.discount     = invoice.discountCredit;
                  }
                  //---------- End -----------

                  if(promotionId) newOrder.promotion_event = promotionId;
                  
                  console.log("newOrder =====",newOrder)
                  OrderModel.Create(newOrder,  async function(err, result) {
                    if (err) {
                      Helper.ResponseFormat(
                        res,
                        false,
                        {},
                        Error.GetError("002", "problem with data")
                      );
                       LogDebug.error(err);
                      return;
                    }

                    var createOrder = result;

                    if (createOrder.sendNotiData && typeof createOrder.sendNotiData === 'object') {
                      try {
                        const { dataSendNoti, token } = createOrder.sendNotiData;
                        await PushNotification.SendNotificationWithPromise(dataSendNoti, token);
                      } catch (pushNotiError) {
                        console.error('[push_noti] fail with error: ', pushNotiError.message, pushNotiError);
                      }
                    }

                    if (data.payment_type == 2) {
                      // Find Account
                      var currentDate = Helper.GetCurrentDate();
                      var years = currentDate.getFullYear();
                      var month = currentDate.getMonth() + 1;
                      var strMonth = month.toString();
                      if (strMonth.length < 2) {
                        strMonth = "0" + strMonth;
                      }
                    }
                    var condQuery = {
                      promo_category : 'special',
                      promotion : { $ne : null },
                      service_examination: newOrder.service,
                      active: true,
                      delete: { $ne: true },
                      $and: [
                        {
                          start_time: {
                            $lte: new Date()
                          }
                        },
                        {
                          expire_time: {
                            $gte: new Date()
                          }
                        }
                      ]
                    }

                    //------ Update Used exchange Voucher ---------
                    if(promotionId && data.exchangeId){
                      let exchangeResult = await ExchangeModel.Model.findById(data.exchangeId);
                      await ExchangeModel.Model.update({_id: exchangeResult._id},{ status : 'used' })
                    }else{
                      console.log("condQuery ",condQuery);
                      var discountPolicies = await ServiceDiscountPolicy.model.find(condQuery);

                      // Update exchange used 
                      if (discountPolicies.length >0){
                        console.log('discountPolicies ',discountPolicies)
                        discountPolicies.forEach(async (item) =>{
                          var condition = {
                            buyer : createOrder.user,
                            promotion : item.promotion,
                            status : 'new'
                          }

                          //console.log("update exchange",condition)
                          var updateExchane = await ExchangeModel.Model.update(condition,{ status : 'used' })

                          console.log("updateExchane ",updateExchane)
                        })
                      }
                    }
                    //------ End Update Used exchange Voucher ---------

                    Helper.ResponseFormat(res, true, {
                      _id: result._id,
                      code: result.code
                    });
                  });
                });
              });
            }
          );
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  PatientUpdate: function(req, res) {
    logModel.funcName = "PatientUpdate";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("PatientUpdate!!!", logObj);
    try {
      var param = req.params;
      if (!param || !param.id) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          Error.GetError("001", "Request invalid format")
        );
        return;
      }
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      var valid = Validator.ValidUpdateOrderByPatient(data);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      var updateInfo = {};
      if (data.status) {
        if (data.status != 3) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("Q010", "Status invalid")
          );
          return;
        }

        updateInfo.status = data.status;
      }

      if (data.first_name) {
        updateInfo.first_name = data.first_name;
      }

      if (data.last_name) {
        updateInfo.last_name = data.last_name;
      }

      if (data.address) {
        updateInfo["location.address"] = data.address;
      }

      // Check valid Order
      return OrderModel.FindOneByID(data.order, function(err, result) {
        if (err) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("002", "problem with data")
          );
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("004", "ID invalid")
          );
          return;
        }

        var orderInfo = { ...result[0] };
        if (data.status == orderInfo.status) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("Q010", "Status invalid")
          );
          return;
        }

        if (orderInfo.user._id != param.id) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            Error.GetError("U011", "User invalid please check id again")
          );
          return;
        }

        Helper.ConsoleLog(updateInfo);
        Helper.ConsoleLog(data.order);
        if (updateInfo.status && updateInfo.status == 3)
          updateInfo.cancel_by = "user";
        return OrderModel.UpdateByID(data.order, updateInfo, async function(
          err,
          result
        ) {
          if (err) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError("002", "problem with data")
            );
            return;
          }
          if (updateInfo.status == 3)
            var result = await CancelParaclincal(
              data.order,
              orderInfo.payment_type == 2 ? "prepay" : "postpaid"
            );
          Helper.ResponseFormat(res, true, result);
          Helper.ConsoleLog(orderInfo.payment_type);
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(
        res,
        false,
        {},
        Error.GetError("003", "Unknown error")
      );
    }
  },
  ApplyPromotion: async function(req, res) {
    var params = req.params;
    if (!params || !params.id) {
      return Helper.successHandler(
        res,
        false,
        400,
        {},
        {
          name: "InvalidFormat",
          message: "Request invalid format",
          status: 400
        }
      );
    }
    var body = Helper.RequestFormatBody(req);
    var data = body.one_health_msg || {};

    if (!data.username || !data.promotion_code)
      return Helper.successHandler(
        res,
        false,
        400,
        {},
        {
          name: "InvalidFormat",
          message: "Request invalid format",
          status: 400
        }
      );

    var user = await UserModel.Model.findOne({
      username: data.username,
      type: 3,
      status: 2
    });
    if (!user)
      return Helper.successHandler(
        res,
        false,
        400,
        {},
        { name: "UserNotFound", message: "User not found", status: 400 }
      );

    var order = await OrderModel.Model.findById(params.id);
    if (!order)
      return Helper.successHandler(
        res,
        false,
        400,
        {},
        { name: "OrderNotFound", message: "Order not found", status: 400 }
      );

    // console.log(" order.user ", order.user);
    // console.log("user._id ", user._id);
    if (order.user.toString() !== user._id.toString())
      return Helper.successHandler(
        res,
        false,
        400,
        {},
        { name: "DataInvalid", message: "Data invalid", status: 400 }
      );

    var invoice = await InvoiceModel.Model.findOne({ _id: order.invoice });
    var apply = await ExchangeController.APPLY_WITH_USERNAME(
      user,
      data.promotion_code
    );

    if (invoice.status == "paid" || invoice.status == "cancel")
      return Helper.successHandler(res, false, 500, {
        name: "InvalidStatus",
        status: 500,
        message: "Invoice is paid.Not allow apply promotion "
      });
    if (!apply)
      return Helper.successHandler(
        res,
        false,
        500,
        {},
        { name: "ApplyPromoFail", status: 500, message: "Apply promotion fail" }
      );
    if (apply) {
      //invoice = JSON.parse(JSON.stringify(invoice));

      var promotion = await PromotionModel.Model.findById(apply.promotion);
      if (promotion) promotion = JSON.parse(JSON.stringify(promotion));
      promotion.exchangeExpire = apply.expire;
      promotion.exchangeStatus = apply.status;
      invoice.checkPromotion = false;
      invoice = InvoiceService.CheckPromotion(invoice, [promotion]);
      console.log("invoice discount ==", invoice.discountMoney);
      var updated = false;
      if (invoice.promotion == promotion._id)
        updated = await ApplyNewDiscount(invoice);

      if (!updated)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: "ProblemData", status: 500, message: "Problem with data" }
        );

      var updateExhange = await InvoiceService.UpdateExchage(
        apply._id,
        invoice._id
      );
      Helper.successHandler(res, true, 200, updated);
    }
  },
  CheckRegister: async function(req, res, next) {
    try {
      var query = req.query || {};
      if (!query.app_service_id || !query.services_reg || !query.payment)
        return Helper.successHandler(
          res,
          false,
          403,
          {},
          {
            name: "InvalidFormat",
            status: 403,
            message: "Request invalid format."
          }
        );
      var exam = await HealthServiceModel.Model.findById(query.app_service_id);
      if (!exam)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: "ServiceInvalid", status: 500, message: "Service ID invalid" }
        );

      

      var regServices = JSON.parse(query.services_reg);

      var user = query.user || req.user._id;
      let forLuckyMoney = query["lucky-money"] === "true" ? true : false;
      // console.log("user == ", user);
      var services = [];

      if (!query.promotion && !forLuckyMoney) {
        // console.log("req.user._id ", user);
         console.log(" exam._id ", exam._id);
        var exchanges = await ExchangeModel.Model.aggregate()
          .match({
            buyer: mongoose.Types.ObjectId(user),
            expire: { $gte: new Date() },
            status: "new"
          })
          .lookup({
            from: "promotion_new",
            localField: "promotion",
            foreignField: "_id",
            as: "promotion"
          })
          .unwind({ path: "$promotion", preserveNullAndEmptyArrays: true })
          .match({
            $or: [
              { "promotion.serviceType": "promo_exam" },
              { "promotion.serviceType": "service" },
              { "promotion.serviceType": "allService" }
            ]
          })
          .sort({created_time: 1})
         
        //console.log("exchange ==", exchanges);
        // console.log("date ", new Date().toISOString());
        var promotionService = null;
        var hasServiceExam = false;
        for (var i = 0; i < exchanges.length; i++) {
          var pro = exchanges[i];
          // console.log("test ", pro.promotion.serviceId, exam._id);
          if (!pro.promotion) continue;

          if(!pro.promotion.serviceId && pro.promotion.serviceType == "allService" && !promotionService){
            promotionService = pro.promotion._id;
          }
            
          if (pro.promotion.serviceId && pro.promotion.serviceId.toString() === exam._id.toString()) {
            // console.log("match ===");
            // console.log(
            //   "pro.promotion.serviceType ",
            //   pro.promotion.serviceType
            // );
            if (pro.promotion.serviceType == "promo_exam")
              hasServiceExam = true;
            else if (pro.promotion.serviceType == "service")
              if (!promotionService && pro.promotion) {
                promotionService = pro.promotion._id;
              }
          }
        }

        //Helper.successHandler(res, true, 200, promotionService);
        console.log("hasServiceExam ============", hasServiceExam);

        // console.log("hasServiceExam ", hasServiceExam, promotionService);
        if (!hasServiceExam && promotionService){
          //------ Check Discount Policy ---------
          var check_discount_policy = false;
          services  = await ReturnPayment(regServices, query.app_service_id, user);
          for (var i = 0; i < services.length; i++) {
            if(services[i].discount > 0) check_discount_policy = true;
          } 
          //--------------------------------------

          if(!check_discount_policy)
            query.promotion = mongoose.Types.ObjectId(promotionService);
        }

        // console.log("query.promotion ", query.promotion);
      }

      if (query.promotion) {
        var promotion = await PromotionModel.Model.findById(query.promotion);
        //console.log("promotion.serviceType  ", promotion);
        if (promotion.serviceType == "service" || promotion.serviceType == "allService")
          services = await CheckPromotionService(
            promotion,
            query.app_service_id,
            regServices
          );
        else
          services = await ReturnPayment(
            regServices,
            query.app_service_id,
            user
          );
      } else
        services = await ReturnPayment(regServices, query.app_service_id, user);

      //promotion.serviceTypeconsole.log("services", services);
      if (!services)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: "ServiceInvalid", status: 500, message: "Service ID invalid" }
        );
      var payment_price = 0;
      var discount = 0;
      services.forEach(service => {
        //var paymentAmount =  service.payment_price  || service.normal_price;
        //payment_price += paymentAmount;
        discount += service.discount || 0;
      });

      var serviceNotReg = [];
      exam.services.forEach(service => {
        if (regServices.indexOf(service.service_id) == -1) {
          service = JSON.parse(JSON.stringify(service));
          service.discount = service.discount ? service.discount : 0;
          service.payment_price = service.normal_price - service.discount;

          serviceNotReg.push(service);
        }
      });
      // let exam_parse = JSON.parse(JSON.stringify(exam));
      // //Check list service source 
      // if(exam_parse.source) {
      //   var checkDisable = await CheckDisabledV2(services, exam_parse.source)
      //   if (checkDisable.haveDisabled)
      //       return Helper.successHandler(res,false,500,{}, {
      //         name: "HaveDisableService",
      //         status: 500,
      //         message: "Không thể đăng kí vì có dich vụ bị khóa."
      //       })

      //   if (checkDisable.sourceNotMatch)
      //       return Helper.successHandler(res,false,500,{}, {
      //         name: "WrongSourceService",
      //         status: 500,
      //         message: "Không thể đăng kí vì có dich vụ không trùng bệnh viện đăng ký."
      //       })
      // }

      services = services.concat(serviceNotReg);

      // console.log("services ==", services);
      var draftInvoice = null;
      if (query.payment == "prepay")
        draftInvoice = await InvoiceService.checkPromotionForHealthService(
          user,
          exam._id,
          "prepay",
          regServices
        );
      else if (query.payment == "postpaid")
        draftInvoice = await InvoiceService.checkPromotionForHealthService(
          user,
          exam._id,
          "postpaid",
          regServices
        );

      if (draftInvoice) {
        if (discount > 0) {
          draftInvoice.discountCredit = 0;
          draftInvoice.discountMoney = 0;
        }

        draftInvoice.discountCredit += discount;
        draftInvoice.discountMoney += discount;
        draftInvoice.totalMoney =
          draftInvoice.originMoney - draftInvoice.discountMoney;
        draftInvoice.totalCredit =
          draftInvoice.originCredit - draftInvoice.discountCredit;
        if (draftInvoice.totalMoney < 0) {
          draftInvoice.discountCredit = draftInvoice.discountMoney =
            draftInvoice.totalMoney;
          draftInvoice.totalMoney = draftInvoice.totalCredit = 0;
        }
      }

      //console.log("draftInvoice == ", draftInvoice)

      payment_price = draftInvoice.totalCredit;
      if (discount > draftInvoice.originCredit) {
        discount = draftInvoice.originCredit;
      }

      var resp = {
        price: draftInvoice.originCredit,
        payment: forLuckyMoney ? draftInvoice.originCredit : payment_price,
        discount: discount,
        services: services,
      };

      var condPara = { 
        created_time : { $gte : new Date( moment().format('MM-DD-YYYY')) },
        patient : user,
        status : { $ne : 6 },
        'services.service_id' : { $in : regServices }
      }

      if (query.profile)
        condPara.profile = query.profile


      // Check Warning 
      var parasReg = await ParaclinicalModel.Model.find(condPara,{ 
        'services.vi_name' : 1
      })

      console.log("parasReg ",parasReg)
      if (parasReg && parasReg.length > 0){
        var servicesRegisted = "";
        var symbol = "";
        parasReg.forEach(item =>{
          servicesRegisted += symbol + item.services[0].vi_name;
          symbol=","
        })

        resp.popup = {
          warning : true,
          msg : `Tài khoản của bạn đã đăng kí dịch vụ ${servicesRegisted}. bạn có muốn tiếp tục.`
        }
      }

      Helper.successHandler(res, true, 200, resp);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(
        res,
        false,
        500,
        {},
        { name: "ProblemData", status: 500, message: "Problem with data" }
      );
    }
  },
  /*
  * V2 - New Design App
  * include: exchangeId -> find promotion 
  * check Service with type 'examination' or 'out_hospital' to get list services
  * call Promotion apply in Invoice 
  * @Ghi chú: Hàm tính khuyến mãi sẽ nằm trong hàm checkPromotionForHealthServiceOverride
  * @Các bước ở trên chỉ để lấy ra services đối với loại gói khám
  */
  CheckRegisterV2: async function(req, res, next) {
    try {
      var query = req.query || {};
      if (!query.app_service_id || !query.services_reg || !query.payment)
        return Helper.successHandler(
          res,
          false,
          403,
          {},
          {
            name: "InvalidFormat",
            status: 403,
            message: "Request invalid format."
          }
        );
      //------ Get promtion by exchange -----
      var promotionId = false;
      if(query.exchangeId){
        let exchangeFind = await ExchangeModel.Model.findById(query.exchangeId);
        if(!exchangeFind) throw new CustomError('ProblemData', 'vi', 'Yêu cầu không hợp lệ');
        query.promotion = exchangeFind.promotion;
        promotionId = exchangeFind.promotion;
      }
      //------ Get promtion by exchange -----

      var exam = await HealthServiceModel.Model.findById(query.app_service_id);
      if (!exam)
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          { name: "ServiceInvalid", status: 500, message: "Service ID invalid" }
        );

      var regServices = JSON.parse(query.services_reg);

      var user = query.user || req.user._id;
      let forLuckyMoney = query["lucky-money"] === "true" ? true : false;
      var services = [];
      var discount = 0;
      //------ Process with examination ----
      if(exam.services && exam.services.length > 0 && regServices.length > 0){
        // console.log("user == ", user);
        if (!query.promotion && !forLuckyMoney) {
          // console.log("req.user._id ", user);
           console.log(" exam._id ", exam._id);
          var exchanges = await ExchangeModel.Model.aggregate()
            .match({
              buyer: mongoose.Types.ObjectId(user),
              expire: { $gte: new Date() },
              status: "new"
            })
            .lookup({
              from: "promotion_new",
              localField: "promotion",
              foreignField: "_id",
              as: "promotion"
            })
            .unwind({ path: "$promotion", preserveNullAndEmptyArrays: true })
            .match({
              $or: [
                { "promotion.serviceType": "promo_exam" },
                { "promotion.serviceType": "service" },
                { "promotion.serviceType": "allService" }
              ]
            })
            .sort({created_time: 1})
           
          //console.log("exchange ==", exchanges);
          // console.log("date ", new Date().toISOString());
          var promotionService = null;
          var hasServiceExam = false;
          for (var i = 0; i < exchanges.length; i++) {
            var pro = exchanges[i];
            // console.log("test ", pro.promotion.serviceId, exam._id);
            if (!pro.promotion) continue;

            if(!pro.promotion.serviceId && pro.promotion.serviceType == "allService" && !promotionService){
              promotionService = pro.promotion._id;
            }
              
            if (pro.promotion.serviceId && pro.promotion.serviceId.toString() === exam._id.toString()) {
              // console.log("match ===");
              // console.log(
              //   "pro.promotion.serviceType ",
              //   pro.promotion.serviceType
              // );
              if (pro.promotion.serviceType == "promo_exam")
                hasServiceExam = true;
              else if (pro.promotion.serviceType == "service")
                if (!promotionService && pro.promotion) {
                  promotionService = pro.promotion._id;
                }
            }
          }

          //Helper.successHandler(res, true, 200, promotionService);
          console.log("hasServiceExam ============", hasServiceExam);

          // console.log("hasServiceExam ", hasServiceExam, promotionService);
          if (!hasServiceExam && promotionService){
            //------ Check Discount Policy ---------
            var check_discount_policy = false;
            services  = await ReturnPayment(regServices, query.app_service_id, user);
            for (var i = 0; i < services.length; i++) {
              if(services[i].discount > 0) check_discount_policy = true;
            } 
            //--------------------------------------

            if(!check_discount_policy)
              query.promotion = mongoose.Types.ObjectId(promotionService);
          }

          // console.log("query.promotion ", query.promotion);
        }

        if (query.promotion) {
          var promotion = await PromotionModel.Model.findById(query.promotion);
          //console.log("promotion.serviceType  ", promotion);
          if (promotion.serviceType == "service" || promotion.serviceType == "allService")
            services = await CheckPromotionService(
              promotion,
              query.app_service_id,
              regServices
            );
          else{
            console.log("query.promotion =============", query.promotion);
            services = await OverRideOldFunc.ReturnPayment(
              regServices,
              query.app_service_id,
              user,
              true,
              query.promotion
            );
            console.log("services =============", services);
          }
        } else
          services = await ReturnPayment(regServices, query.app_service_id, user);

        //promotion.serviceTypeconsole.log("services", services);
        if (!services)
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            { name: "ServiceInvalid", status: 500, message: "Service ID invalid" }
          );
        var payment_price = 0;
        LogDebug.info(services);
        services.forEach(service => {
          //var paymentAmount =  service.payment_price  || service.normal_price;
          //payment_price += paymentAmount;
          discount += service.discount || 0;
        });

        var serviceNotReg = [];
        exam.services.forEach(service => {
          if (regServices.indexOf(service.service_id) == -1) {
            service = JSON.parse(JSON.stringify(service));
            service.discount = service.discount ? service.discount : 0;
            service.payment_price = service.normal_price - service.discount;

            serviceNotReg.push(service);
          }
        });
        // let exam_parse = JSON.parse(JSON.stringify(exam));
        // //Check list service source 
        // if(exam_parse.source) {
        //   var checkDisable = await CheckDisabledV2(services, exam_parse.source)
        //   if (checkDisable.haveDisabled)
        //       return Helper.successHandler(res,false,500,{}, {
        //         name: "HaveDisableService",
        //         status: 500,
        //         message: "Không thể đăng kí vì có dich vụ bị khóa."
        //       })

        //   if (checkDisable.sourceNotMatch)
        //       return Helper.successHandler(res,false,500,{}, {
        //         name: "WrongSourceService",
        //         status: 500,
        //         message: "Không thể đăng kí vì có dich vụ không trùng bệnh viện đăng ký."
        //       })
        // }

        services = services.concat(serviceNotReg);
      }
      //------- End process ---------------

      // console.log("services ==", services);
      var draftInvoice = null;
      if (query.payment == "prepay")
        /*userId, healthServiceId, payment, regServices, promotionId*/
        draftInvoice = await InvoiceService.checkPromotionForHealthServiceOverride(
          user,
          exam._id,
          "prepay",
          regServices,
          promotionId
        );
      else if (query.payment == "postpaid")
        /*userId, healthServiceId, payment, regServices, promotionId*/
        draftInvoice = await InvoiceService.checkPromotionForHealthServiceOverride(
          user,
          exam._id,
          "postpaid",
          regServices,
          promotionId
        );

      if (draftInvoice) {
        if (discount > 0) {
          draftInvoice.discountCredit = 0;
          draftInvoice.discountMoney = 0;
        }

        draftInvoice.discountCredit += discount;
        draftInvoice.discountMoney += discount;
        draftInvoice.totalMoney =
          draftInvoice.originMoney - draftInvoice.discountMoney;
        draftInvoice.totalCredit =
          draftInvoice.originCredit - draftInvoice.discountCredit;
        if (draftInvoice.totalMoney < 0) {
          draftInvoice.discountCredit = draftInvoice.discountMoney =
            draftInvoice.totalMoney;
          draftInvoice.totalMoney = draftInvoice.totalCredit = 0;
        }
      }

      //console.log("draftInvoice == ", draftInvoice)

      payment_price = draftInvoice.totalCredit;
      if (discount > draftInvoice.originCredit) {
        discount = draftInvoice.originCredit;
      }

      var resp = {
        price: draftInvoice.originCredit,
        payment: forLuckyMoney ? draftInvoice.originCredit : payment_price,
        discount: draftInvoice.discountCredit,
        services: services,
      };
      //------ Process for examination ----
      if(regServices.length > 0){
        var condPara = { 
          created_time : { $gte : new Date( moment().format('MM-DD-YYYY')) },
          patient : user,
          status : { $ne : 6 },
          'services.service_id' : { $in : regServices }
        }

        if (query.profile)
          condPara.profile = query.profile


        // Check Warning 
        var parasReg = await ParaclinicalModel.Model.find(condPara,{ 
          'services.vi_name' : 1
        })

        console.log("parasReg ",parasReg)
        if (parasReg && parasReg.length > 0){
          var servicesRegisted = "";
          var symbol = "";
          parasReg.forEach(item =>{
            servicesRegisted += symbol + item.services[0].vi_name;
            symbol=","
          })

          resp.popup = {
            warning : true,
            msg : `Tài khoản của bạn đã đăng kí dịch vụ ${servicesRegisted}. bạn có muốn tiếp tục.`
          }
        }
      }
      //----- End Process ----

      //--- Promotion info ---
      if(resp.discount > 0 && draftInvoice.promotion){
        resp = await promotionInfoHelper(resp, draftInvoice.promotion, user);
      }
      //----End Info----

      Helper.successHandler(res, true, 200, resp);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(
        res,
        false,
        500,
        {},
        { name: "ProblemData", status: 500, message: "Problem with data" }
      );
    }
  },
  CheckAllowCreateOrder,
  CheckExist,
  ReturnPayment,
  CreateListParaclinical,
  CreateListParaclinicalTemp,
  UpdateOrder,
  CheckHisRegisted: async function (req, res, next){
    try{
      var query = req.query || {};
      var user = query.user || req.user._id;
      var search_date = moment(new Date()).format("YYYY/MM/DD");
      if (!query.services_reg || !user || !query.profile)
        return Helper.successHandler(
          res,
          false,
          403,
          {},
          {
            name: "InvalidFormat",
            status: 403,
            message: "Request invalid format."
          }
        );

      // Find newest profile
      var profile = await ProfileModel.Model.findOne({
        _id: query.profile
      });
      if (profile && profile.his_profile && profile.his_profile.patient_code) {
         var HIS_SERVER = Constant.ENV == "dev" ? Constant.HIS_DEV : Constant.HIS_LIVE;
        //========= Get Patient Id ======
          var his_profile = await Helper.RequestPromise({
            url: HIS_SERVER + Constant.HIS_PROFILES_FIND,
            method: "POST",
            body: {
              patient_code: profile.his_profile.patient_code,
            },
            json: true,
            headers: {
              appKey: Constant.HIS_TOKEN
            }
          });
          console.log("his_profile ==");
          console.log(his_profile);

          if(!his_profile || !his_profile.data[0]){
            throw new CustomError("ProblemData", 'vi', "Không tìm thấy thông tin hồ sơ từ hệ thống HIS");
          }

          if (!his_profile.success){
            throw new CustomError("ProblemData", 'vi', "Lỗi từ HIS: " + patient.error.message ? patient.error.message : "");
          }

          his_profile = his_profile.data[0];
        //===============================

        //============= Check HIS old profiles ============
          var his_services = await Helper.RequestPromise({
            url: HIS_SERVER + Constant.HIS_SERVICES_HISTORY,
            method: "POST",
            body: {
              patient_id: his_profile.person_id,
              // service_code: "CT-bung" ,   // [Option]
              create_date: search_date,    // YYYY/MM/DD // [Option]
            },
            json: true,
            headers: {
              appKey: Constant.HIS_TOKEN
            }
          });
        //=================================================

        console.log("his_services =====");
        console.log(JSON.stringify(his_services));

        if(!his_services || !his_services.success || !his_services.data){
          return Helper.successHandler(res, true, 200, {message: "Lỗi từ HIS: không load được dữ liệu"});
        }

        his_services = his_services.data;
        let list_registed = [];
        for (var i = 0; i < his_services.length; i++) {
           let service = his_services[i];
           if(query.services_reg.includes(service.item_id)){
              list_registed.push(service);
           }
        }

        if(list_registed.length == 0){
          return Helper.successHandler(res, true, 200, true);
        }

        return Helper.successHandler(res, false, 500, {}, {
          name: "HIS_SERVICE_REGISTED",
          message: "",
          data: list_registed
        });
      }
    }catch (ex) {
      //return Helper.exceptionHandler(res, ex);
      LogDebug.error(ex);
      return Helper.successHandler(res, true, 200, {message:"Lỗi:" + ex.message});
    }
  }
};

async function CancelParaclincal(orderId, payment_type) {
  try {
    var status = "cancel";
    if (payment_type == "prepay") status = "refund";
    var result = await ParaclinicalModel.Model.update(
      { order: orderId },
      { $set: { paraclinical_status: status } },
      { multi: true }
    );
  } catch (ex) {
    console.log(ex);
    return false;
  }

  return true;
}

async function CreateListParaclinical(userId, services, order, diagnose) {
  // Find Service
  try {

    if(order.categoryType == "out_hospital"){
      return CreateListOutHospitalParaclinical(userId, services, order, diagnose);
    }

    services = services || [];
    var discountPolicies = await ServiceDiscountPolicy.model.find({
      service_examination: order.service,
      active: true,
      delete: { $ne: true },
      $and: [
        {
          start_time: {
            $lte: new Date()
          }
        },
        {
          expire_time: {
            $gte: new Date()
          }
        }
      ]
    });
    services = await CheckDiscount(
      services,
      discountPolicies,
      userId,
      order.service
    );
    console.log("services === ", services);
    var listSuccess = [];
    for (var i = 0; i < services.length; i++) {
      item = services[i];
      var newParaclincal = new ParaclinicalModel.Model();
      newParaclincal.categoryType = "examination";
      newParaclincal.patient = userId;
      newParaclincal.order = order._id;
      if (order.profile) newParaclincal.profile = order.profile;
      newParaclincal.note = "Gói khám";
      newParaclincal.diagnose = diagnose || "Khám tổng quát";
      var total = item.normal_price;
      var discount = 0;
      if (item.discounted) {
        discount = item.discount || 0;
        total = total - discount;
      }

      if (!order.promotion_event && item.promotion_event)
        order.promotion_event = item.promotion_event;
      newParaclincal.discount = item.discount;
      newParaclincal.total = total;
      newParaclincal.total_credit = total / cash_info.money_per_credit;
      newParaclincal.money_per_credit = cash_info.money_per_credit;
      if (item.promotion_examination)
        newParaclincal.promotion_examination = item.promotion_examination;
      newParaclincal.status = 1;
      if (order.payment_type == 2) {
        newParaclincal.status = 2;
        newParaclincal.payment_type = 2;
      } else {
        newParaclincal.status = 3;
        newParaclincal.payment_type = 1;
      }
      newParaclincal.created_time = new Date();
      newParaclincal.modified_time = new Date();
      newParaclincal.type = item.type || "option";
      newParaclincal.services = [item];
      if (order.source)
      newParaclincal.source = order.source
      console.log(newParaclincal);
      var createdParaclinical = await ParaclinicalModel.Model.create(
        newParaclincal
      );
      console.log("createdParaclinical == ", createdParaclinical);
      if (createdParaclinical) {
        listSuccess.push(createdParaclinical._id);
      }
    }

    return {
      paraclinicals: listSuccess,
      services: services,
      order: order
    };
  } catch (ex) {
    console.log(ex);
    return false;
  }
}

async function CreateListOutHospitalParaclinical(userId, services, order, diagnose) {
  // Find Service
  try {
    services = services || [];
    var discountPolicies = await ServiceDiscountPolicy.model.find({
      service_examination: order.service,
      active: true,
      delete: { $ne: true },
      $and: [
        {
          start_time: {
            $lte: new Date()
          }
        },
        {
          expire_time: {
            $gte: new Date()
          }
        }
      ]
    });
    services = await CheckDiscount(
      services,
      discountPolicies,
      userId,
      order.service
    );
    console.log("services === ", services);
    var listSuccess = [];
    for (var i = 0; i < services.length; i++) {
      item = services[i];
      var newParaclincal = new ParaclinicalModel.Model();
      newParaclincal.categoryType = "out_hospital";
      newParaclincal.patient = userId;
      newParaclincal.order = order._id;
      if (order.profile) newParaclincal.profile = order.profile;
      newParaclincal.note = "Gói khám";
      newParaclincal.diagnose = diagnose || "Khám tổng quát";
      var total = item.normal_price;
      var discount = 0;
      if (item.discounted) {
        discount = item.discount || 0;
        total = total - discount;
      }

      if (!order.promotion_event && item.promotion_event)
        order.promotion_event = item.promotion_event;
      newParaclincal.discount = item.discount;
      newParaclincal.total = total;
      newParaclincal.total_credit = total / cash_info.money_per_credit;
      newParaclincal.money_per_credit = cash_info.money_per_credit;
      if (item.promotion_examination)
        newParaclincal.promotion_examination = item.promotion_examination;
      newParaclincal.status = 1;
      if (order.payment_type == 2) {
        newParaclincal.status = 2;
        newParaclincal.payment_type = 2;
      } else {
        newParaclincal.status = 3;
        newParaclincal.payment_type = 1;
      }

      newParaclincal.created_time = new Date();
      newParaclincal.modified_time = new Date();
      newParaclincal.type = item.type || "option";
      newParaclincal.services = [item];
      console.log(newParaclincal);
      var createdParaclinical = await ParaclinicalModel.Model.create(
        newParaclincal
      );
      console.log("createdParaclinical == ", createdParaclinical);
      if (createdParaclinical) {
        listSuccess.push(createdParaclinical._id);
      }
    }

    return {
      paraclinicals: listSuccess,
      services: services,
      order: order
    };
  } catch (ex) {
    console.log(ex);
    return false;
  }
}

async function FindExistProfle(user) {
  user = user || {};
  user._id = user._id || "";
  user.first_name = user.first_name || "";
  user.last_name = user.last_name || "";
  user.phone = user.phone || "";
  var profiles = await ProfileModel.Model.find({
    user: user._id,
    active: true,
    deleted: { $ne: true }
  });
  for (var i = 0; i < profiles.length; i++) {
    var profile = profiles[i];
    var exist = false;
    exist = SameProfile(user, profile);
    // profile.names.forEach(name => {
    //     name = name.toUpperCase();
    //     if (name.indexOf(user.first_name.toUpperCase()) > -1 && name.indexOf(user.last_name.toUpperCase()) > -1) {
    //         return exist = true;
    //     }
    // });

    if (exist) return profile;
  }

  return false;
}

async function CreateIfNotExsit(user) {
  if (
    !user ||
    !user._id ||
    !user.first_name ||
    !user.last_name ||
    !user.location
  ) {
    return false;
  }

  // Find User
  var userPrimary = await UserModel.Model.findOne({
    _id: user._id,
    last_name: user.last_name,
    first_name: user.first_name
  });
  if (userPrimary) {
    console.log(" userPrimary is exist ");
    user.sex = user.sex ? user.sex : userPrimary.sex;
    user.birthday = user.birthday ? user.birthday : userPrimary.birthday;
    user.relationship = "owner";
  }
  var profile = await FindExistProfle(user);
  if (!profile) {
    var newProfile = new ProfileModel.Model();
    newProfile.user = user._id;
    newProfile.names = [
      (user.last_name.trim() + " " + user.first_name.trim()).toUpperCase()
    ];
    newProfile.phones = [];
    newProfile.first_name = user.first_name;
    newProfile.last_name = user.last_name;
    newProfile.phones.push(user.phone);

    if (user.sex == 1 || user.sex == 2)
      newProfile.sex = user.sex == 1 ? "male" : "female";

    newProfile.location = user.location;
    if (user.birthday) newProfile.birthday = user.birthday || null;
    if (user.relationship) newProfile.relationship = user.relationship;
    var createdProfile = await ProfileModel.Model.create(newProfile);
    return createdProfile;
  } else {
    console.log("Same profile !!!");
    var updateInfo = {
      names: profile.names,
      phones: profile.phones,
      location: user.location,
      first_name: user.first_name,
      last_name: user.last_name
    };

    if (user.sex == 1 || user.sex == 2)
      updateInfo.sex = user.sex == 1 ? "male" : "female";

    if (user.birthday) updateInfo.birthday = user.birthday;
    if (user.relationship) updateInfo.relationship = user.relationship;

    if (
      updateInfo.names.indexOf(
        (user.last_name.trim() + " " + user.first_name.trim()).toUpperCase()
      ) == -1
    ) {
      updateInfo.names.push(
        (user.last_name.trim() + " " + user.first_name.trim()).toUpperCase()
      );
    }

    if (updateInfo.phones.indexOf(user.phone.trim()) == -1) {
      updateInfo.phones.push(user.phone.trim());
    }

    var profileUpdated = await ProfileModel.Model.findOneAndUpdate(
      { _id: profile._id },
      {
        $set: updateInfo
      }
    );

    return profileUpdated;
  }
}

async function CheckAllowCreateOrder(req, profile, service, reg_service_ids) {
  try {
    var listNotReg = [];
    console.log("service.action_req ", service.action_req);
    if (service.action_req && service.categoryType == "examination")
      switch (service.action_req) {
        case "select_all":
          listNotReg = service.services.filter(item => {
            return reg_service_ids.indexOf(item.service_id) == -1;
          });
          if (listNotReg.length > 0)
            return {
              success: false,
              name: "RequireSelectAll",
              message:
                req.lang && req.lang == "vi"
                  ? "Bạn phải chọn tất cả."
                  : "Please select all."
            };
          break;
      }

    console.log("service.only ==", service.only);
    if (!service.only || service.only == "all")
      return {
        success: true
      };

    if (!profile.sex || !profile.birthday)
      return {
        success: false,
        name: "NotEnoughtInfo",
        message:
          req.lang && req.lang == "vi"
            ? "Hồ sơ không đủ thông tin"
            : "Profile not enougth info."
      };

    var applyOnly = service.only;
    if (profile.sex != applyOnly && applyOnly == "male")
      return {
        name: "OnlyMan",
        success: false,
        message:
          req.lang && req.lang == "vi"
            ? "Dịch vụ chỉ dành cho nam"
            : "Service apply for man."
      };

    if (profile.sex != applyOnly && applyOnly == "female")
      return {
        name: "OnlyWomen",
        success: false,
        message:
          req.lang && req.lang == "vi"
            ? "Dịch vụ chỉ dành cho nữ"
            : "Service apply for women."
      };

    // Check child
    var timebirthday = profile.birthday.getTime();
    var timeNow = new Date().getTime();

    if (
      timeNow - timebirthday > 6 * 365 * 24 * 60 * 60 * 1000 &&
      applyOnly == "child"
    )
      // 6 years
      return {
        name: "OnlyChild",
        success: false,
        message:
          req.lang && req.lang == "vi"
            ? "Dịch vụ chỉ dành cho trẻ em"
            : "Service apply for child"
      };

    return {
      success: true
    };
  } catch (ex) {
    console.log(ex);
    return false;
  }
}

function SameProfile(newProfile, oldProfile) {
  try {
    // console.log("Debug Same Profile call")
    // console.log(" typeof newProfile.sex ",typeof newProfile.sex, newProfile.sex);
    // if (typeof newProfile.sex == 'number')
    newProfile.sex_str = newProfile.sex == 1 ? "male" : "female";
    // else
    //     newProfile.sex_str = newProfile.sex;

    if (
      newProfile.first_name.trim().toUpperCase() !=
        oldProfile.first_name.trim().toUpperCase() ||
      newProfile.last_name.trim().toUpperCase() !=
        oldProfile.last_name.trim().toUpperCase()
    ) {
      newProfile.full_name =
        newProfile.last_name.trim().toUpperCase() +
        " " +
        newProfile.first_name.trim().toUpperCase();
      oldProfile.full_name =
        oldProfile.last_name.trim().toUpperCase() +
        " " +
        oldProfile.first_name.trim().toUpperCase();
      if (newProfile.full_name != oldProfile.full_name) {
        console.log(
          "name diference",
          newProfile.full_name,
          oldProfile.full_name
        );
        return false;
      }
    }

    if (newProfile.sex_str != oldProfile.sex) {
      console.log("sex diference", newProfile.sex_str, oldProfile.sex);
      return false;
    }

    var newbirhday = new Date(newProfile.birthday);
    var oldbirtday = new Date(oldProfile.birthday);
    if (newbirhday.toISOString() !== oldbirtday.toISOString()) {
      console.log("birhday diference", newbirhday, oldbirtday);
      return false;
    }
  } catch (ex) {
    console.log(ex);
    return false;
  }

  console.log("Same profile here ==");
  return true;
}

async function CheckDiscount(services, discountPolicies, userId, examId) {
  try {
    var promoList = [];

    discountPolicies.forEach(rule => {
      if (rule.promo_category == "special") promoList.push(rule.promotion);
    });

    var user = await UserModel.Model.findById(userId);
    console.log("discountPolicies length == ", discountPolicies.length);
    // console.log("promoList ==", promoList);
    if (promoList.length > 0) {
      var exchangeList = await ExchangeModel.Model.find({
        promotion: {
          $in: promoList
        },
        buyer: userId,
        expire: { $gte: new Date() },
        delete: false,
        status : 'new'
      });
    }
    console.log("exchangeList  == ", exchangeList);
    console.log("discountPolicies == ", JSON.stringify(discountPolicies));

    for (var index = discountPolicies.length - 1; index >= 0; index--) {
      var rule = discountPolicies[index];
      if (rule && rule.promo_category == "special") {
        console.log("rule._id ", rule._id);
        var hasPromo = exchangeList.filter(exchange => {
          console.log(
            "rule.promo_category, exchange.promotion ,rule.promotion  ",
            rule.promo_category,
            exchange.promotion,
            rule.promotion
          );
          if (exchange.promotion && rule.promotion && rule.promotion.toString())
            return exchange.promotion.toString() === rule.promotion.toString();
          else return false;
        });

        //console.log("hasPromo ",hasPromo);
        if (hasPromo.length == 0) discountPolicies.splice(index, 1);
      } else if (rule && rule.promo_category == "phone_list") {
        if (!rule.phones || rule.phones.length == 0)
          discountPolicies.splice(index, 1);

        console.log(
          "rule.phones.indexOf(user.username)",
          rule.phones.indexOf(user.username)
        );
        if (rule.phones.indexOf(user.username) == -1) {
          discountPolicies.splice(index, 1);
        }
      }
    }

    console.log("discountPolicies length == ", discountPolicies.length);

    services = await ServiceDiscountPolicy.controller.CheckService(
      services,
      discountPolicies,
      examId
    );
  } catch (ex) {
    console.error(ex);
  }
  return services;
}

async function ApplyNewDiscount(invoiceDiscount) {
  try {
    invoiceDiscount.promotion =
      invoiceDiscount.promotion && invoiceDiscount.promotion._id
        ? invoiceDiscount.promotion._id
        : invoiceDiscount.promotion;
    if (invoiceDiscount.inv_items && invoiceDiscount.inv_items.length > 0) {
      var invocieItems = await InvoiceItemModel.Model.find({
        _id: { $in: invoiceDiscount.inv_items }
      });
      var checkUpdateItem = await DiscountInvItems(
        invoiceDiscount,
        invocieItems
      );
      var updateInvoice = invoiceDiscount.save();
      return updateInvoice ? true : false;
    } else {
      return true;
    }
  } catch (ex) {
    console.log(ex);
    return false;
  }
}

async function DiscountInvItems(invoice, invItems) {
  try {
    invItems.sort((preItem, nextItem) => {
      if (preItem.total_amount > nextItem.total_amount) return -1;

      if (preItem.total_amount <= nextItem.total_amount) return 1;
    });

    var discountPerItem = Math.floor(invoice.discountMoney / invItems.length);
    var dept_amount = 0;

    for (var i = 0; i < invItems.length; i++) {
      var invItem = invItems[i];
      var amountDiscount = discountPerItem;

      // Revert amount total if change code promo
      if (
        invItem.discount_promo &&
        invItem.discount_promo.id &&
        invItem.discount_promo.id !== invoice.promotion
      ) {
        invItem.amount_total += invItem.discount_promo.amount_discount;
        invItem.amount_discount -= invItem.discount_promo.amount_discount;
      }

      if (invItem.amount_total < amountDiscount) {
        dept_amount += amountDiscount - invItem.amount_total;
        amountDiscount = invItem.amount_total;
        console.log("dept_amount  ", dept_amount);
        console.log("amountDiscount ", amountDiscount);
      } else {
        if (amountDiscount + dept_amount < invItem.amount_total) {
          amountDiscount += dept_amount;
          dept_amount = 0;
        } else {
          dept_amount = amountDiscount + dept_amount - invItem.amount_total;
          amountDiscount = invItem.amount_total;
        }

        console.log("dept_amount  ", dept_amount);
        console.log("amountDiscount ", amountDiscount);
      }

      invItem.amount_discount += amountDiscount;
      invItem.amount_total = invItem.amount_origin - invItem.amount_discount;
      invItem.discount_promo = {
        id: invoice.id,
        amount_discount: amountDiscount
      };
      var update = await invItem.save();
    }
  } catch (ex) {
    console.log(ex);
    return false;
  }
  return true;
}

async function ReturnPayment(
  resServiceIds,
  serviceExaminationId,
  userId,
  checkDiscount = true
) {
  var exam = await HealthServiceModel.Model.findById(serviceExaminationId);
  if (!exam) return false;
  var services = JSON.parse(JSON.stringify(exam.services));

  var regServices = resServiceIds;
  for (var i = services.length - 1; i >= 0; i--) {
    var service = services[i];
    if (regServices.indexOf(service.service_id) == -1) services.splice(i, 1);
  }
  if (checkDiscount) {
    var rules = await ServiceDiscountPolicy.model.find({
      service_examination: serviceExaminationId,
      delete: { $ne: true },
      active: true,
      $and: [
        {
          start_time: {
            $lte: new Date()
          }
        },
        {
          expire_time: {
            $gte: new Date()
          }
        }
      ]
    });
    services = await CheckDiscount(
      services,
      rules,
      userId,
      serviceExaminationId
    );
  }
  var payment_price = 0;
  var discount = 0;
  services.forEach(service => {
    //var paymentAmount =  service.payment_price  || service.normal_price;
    //payment_price += paymentAmount;
    discount += service.discount || 0;
  });

  return services;
}

async function CheckExist(userId, healthSerivceId, profileId, regServices) {
  try {
    var healthService = await HealthServiceModel.Model.findOne({
      _id: healthSerivceId
    });
    var result = await OrderModel.Model.find({
      service: healthSerivceId,
      profile: profileId,
      user: userId,
      status: { $in: [1, 2] }
    })
      .sort({ created_time: -1 })
      .limit(1);
    if (result && result.length > 0) result = result[0];
    else result = false;
    console.log("result == ", result);
    // Check service his sign
    var hisServiceID = [];
    if (healthService && healthService.categoryType == "examination") {
      console.log("regServices ==", regServices);
      healthService.services.forEach(item => {
        if (regServices.indexOf(item.service_id) > -1)
          hisServiceID.push(item.service_id);
      });

      if (hisServiceID && hisServiceID.length > 0) {
        // var createdTime = moment(moment().format("DD/MM/YYYY")).format(
        //   '"DD/MM/YYYY"'
        // );

        var createdTime = moment().format("MM/DD/YYYY");
        var lockTime = moment(new Date(createdTime)).add(
          Constait.LOCK_SERVICE_SIGN,
          "m"
        );
        var paraCond = {
          status: { $in: [1, 2, 3] },
          "services.service_id": { $in: hisServiceID },
          profile: profileId,
          $and: [
            { created_time: { $gte: new Date(createdTime) } },
            { created_time: { $lte: new Date(lockTime) } }
          ]
        };

        console.log("paraCond ==", paraCond);
        var para = await ParaclinicalModel.Model.findOne(paraCond);

        console.log("para ==", para);
        if (para && para._id) return true;
      }
    }

    console.log("order == ", result);
    if (result && result.status == 1) return true;
  } catch (ex) {
    console.error(ex);
    return false;
  }
  return false;
}

async function CheckPromotionService(promotion, healthServiceId, serviceReg) {
  var healthService = await HealthServiceModel.Model.findById(healthServiceId);
  console.log("healthService.categoryType ", healthService.categoryType);
  if (healthService.categoryType == "examination") {
    var services = JSON.parse(JSON.stringify(healthService.services));

    for (var i = 0; i < services.length; i++) {
      var item = services[i];
      if (serviceReg.indexOf(item.service_id) == -1) {
        services.splice(i, 1);
        i--;
      }
    }

    //console.log("services ",services);
    var discount = 0,
      discountPerItem = 0,
      dept_amount = 0;
    if (promotion.discountType == "amount") discount = promotion.discount;
    else {
      var totalAmount = 0;
      services.forEach(item => {
        totalAmount += item.normal_price;
      });
      discount = Math.floor((totalAmount * promotion.discount) / 100);
    }

    //console.log("test promotion",promotion)
    console.log('test discount',discount)
    if (discount > 0) {
      discountPerItem = Math.floor(discount / services.length)
      if ((discount % services.length) > 0){
        dept_amount = discount % services.length;
      }
    }
    if (discount > 0) discountPerItem = Math.floor(discount / services.length);
    console.log('discountPerItem',discountPerItem)
    services.sort(function(previousItem, nextItem) {
      if (previousItem.normal_price < nextItem.normal_price) {
        return -1;
      }
      if (previousItem.normal_price > nextItem.normal_price) {
        return 1;
      }
      // Equal value
      return 0;
    });

    if (discount > 0)
      for (var i = 0; i < services.length; i++) {
        var service = services[i];
        var amountDiscount = 0;
        amountDiscount = discountPerItem;
        if (service.normal_price < amountDiscount) {
          dept_amount += amountDiscount - service.normal_price;
          amountDiscount = service.normal_price;
        } else {
          if (amountDiscount + dept_amount < service.normal_price) {
            amountDiscount += dept_amount;
            dept_amount = 0;
          } else {
            dept_amount = amountDiscount + dept_amount - service.normal_price;
            amountDiscount = service.normal_price;
          }
        }

        services[i].discount = amountDiscount;
        console.log("service.codet ", services[i].code);
        console.log("service.discount ", services[i].discount);
        services[i].payment_price = service.normal_price - service.discount;
        console.log("services[i].payment_price ", services[i].payment_price);
      }

    return services;
  } else {
    var discount = 0;
    if (promotion.discountType == "amount") discount = promotion.discount;
    else {
      var totalAmount = healthService.price;
      discount = Math.floor((totalAmount * promotion.discount) / 100);
    }

    return discount;
  }
}

async function CreateListParaclinicalTemp(
  historyId,
  userId,
  userProfileId,
  services,
  order,
  diagnose
) {
  // Find Service
  const ParaclinicalModelTemp = require("../lixitet/paraclinical_temp.model");
  try {
    services = services || [];
    var discountPolicies = await ServiceDiscountPolicy.model.find({
      service_examination: order.service,
      active: true,
      delete: { $ne: true },
      $and: [
        {
          start_time: {
            $lte: new Date()
          }
        },
        {
          expire_time: {
            $gte: new Date()
          }
        }
      ]
    });
    services = await CheckDiscount(
      services,
      discountPolicies,
      order.user,
      order.service
    );
    console.log("services === ", services);
    var listSuccess = [];
    for (var i = 0; i < services.length; i++) {
      item = services[i];
      var newParaclincal = {};
      newParaclincal.categoryType = "examination";
      newParaclincal.patient = userId;
      newParaclincal.order = order._id;
      newParaclincal.profile = userProfileId;
      newParaclincal.note = "Gói khám";
      newParaclincal.diagnose = diagnose || "Khám tổng quát";
      var total = item.normal_price;
      var discount = 0;
      if (item.discounted) {
        discount = item.discount || 0;
        total = total - discount;
      }

      if (!order.promotion_event && item.promotion_event)
        order.promotion_event = item.promotion_event;
      newParaclincal.discount = item.discount;
      newParaclincal.total = total;
      newParaclincal.total_credit = total / cash_info.money_per_credit;
      newParaclincal.money_per_credit = cash_info.money_per_credit;
      if (item.promotion_examination)
        newParaclincal.promotion_examination = item.promotion_examination;
      newParaclincal.status = 1;
      if (order.payment_type == 2) {
        newParaclincal.status = 2;
        newParaclincal.payment_type = 2;
      } else {
        newParaclincal.status = 3;
        newParaclincal.payment_type = 1;
      }
      newParaclincal.created_time = new Date();
      newParaclincal.modified_time = new Date();
      newParaclincal.type = item.type || "option";
      newParaclincal.services = [item];
      newParaclincal.historyId = historyId;
      console.log(newParaclincal);
      var createdParaclinical = await ParaclinicalModelTemp.create(
        newParaclincal
      );
      console.log("createdParaclinical == ", createdParaclinical);
      if (createdParaclinical) {
        listSuccess.push(createdParaclinical._id);
      }
    }

    return {
      paraclinicals: listSuccess,
      services: services,
      order: order
    };
  } catch (ex) {
    console.log(ex);
    return false;
  }
}

async function CheckAmountPayment(
  services_reg,
  healthServiceId,
  userId,
  payment,
  promotionId
) {
  try {
    var query = {
      app_service_id: healthServiceId,
      services_reg: services_reg,
      promotion: promotionId,
      payment: payment
    };

    var exam = await HealthServiceModel.Model.findById(query.app_service_id);
    if (!exam) return false;

    var regServices = JSON.parse(query.services_reg);

    var user = userId;
    let forLuckyMoney = query["lucky-money"] === "true" ? true : false;
    // console.log("user == ", user);
    var services = [];
    if (!query.promotion && !forLuckyMoney) {
      // console.log("req.user._id ", user);
      // console.log(" exam._id ", exam._id);
      var exchanges = await ExchangeModel.Model.aggregate()
        .match({
          buyer: mongoose.Types.ObjectId(user),
          expire: { $gte: new Date() },
          status: "new"
        })
        .lookup({
          from: "promotion_new",
          localField: "promotion",
          foreignField: "_id",
          as: "promotion"
        })
        .unwind({ path: "$promotion", preserveNullAndEmptyArrays: true })
        .match({
          $or: [
            { "promotion.serviceType": "promo_exam" },
            { "promotion.serviceType": "service" }
          ]
        });

      // console.log("exchange ==", exchanges);
      // console.log("date ", new Date().toISOString());
      var promotionService = null;
      var hasServiceExam = false;
      for (var i = 0; i < exchanges.length; i++) {
        var pro = exchanges[i];
        // console.log("test ", pro.promotion.serviceId, exam._id);
        if (
          pro.promotion &&
          pro.promotion.serviceId &&
          pro.promotion.serviceId.toString() === exam._id.toString()
        ) {
          // console.log("match ===");
          // console.log(
          //   "pro.promotion.serviceType ",
          //   pro.promotion.serviceType
          // );
          if (pro.promotion.serviceType == "promo_exam") hasServiceExam = true;
          else if (pro.promotion.serviceType == "service")
            if (!promotionService && pro.promotion) {
              promotionService = pro.promotion._id;
            }
        }
      }

      // console.log("hasServiceExam ", hasServiceExam, promotionService);
      if (!hasServiceExam && promotionService)
        query.promotion = mongoose.Types.ObjectId(promotionService);

      // console.log("query.promotion ", query.promotion);
    }

    if (query.promotion) {
      var promotion = await PromotionModel.Model.findById(query.promotion);
      console.log("promotion.serviceType  ", promotion);
      if (promotion.serviceType == "service")
        services = await CheckPromotionService(
          promotion,
          query.app_service_id,
          regServices
        );
      else
        services = await ReturnPayment(regServices, query.app_service_id, user);
    } else
      services = await ReturnPayment(regServices, query.app_service_id, user);

    console.log("services", services);
    if (!services)
      return Helper.successHandler(
        res,
        false,
        500,
        {},
        { name: "ServiceInvalid", status: 500, message: "Service ID invalid" }
      );
    var payment_price = 0;
    var discount = 0;
    services.forEach(service => {
      //var paymentAmount =  service.payment_price  || service.normal_price;
      //payment_price += paymentAmount;
      discount += service.discount || 0;
    });

    var serviceNotReg = [];
    exam.services.forEach(service => {
      if (regServices.indexOf(service.service_id) == -1) {
        service = JSON.parse(JSON.stringify(service));
        service.discount = service.discount ? service.discount : 0;
        service.payment_price = service.normal_price - service.discount;

        serviceNotReg.push(service);
      }
    });

    services = services.concat(serviceNotReg);

    // console.log("services ==", services);
    var draftInvoice = null;
    if (query.payment == "prepay")
      draftInvoice = await InvoiceService.checkPromotionForHealthService(
        user,
        exam._id,
        "prepay",
        regServices
      );
    else if (query.payment == "postpaid")
      draftInvoice = await InvoiceService.checkPromotionForHealthService(
        user,
        exam._id,
        "postpaid",
        regServices
      );

    if (draftInvoice) {
      if (discount > 0) {
        draftInvoice.discountCredit = 0;
        draftInvoice.discountMoney = 0;
      }

      draftInvoice.discountCredit += discount;
      draftInvoice.discountMoney += discount;
      draftInvoice.totalMoney =
        draftInvoice.originMoney - draftInvoice.discountMoney;
      draftInvoice.totalCredit =
        draftInvoice.originCredit - draftInvoice.discountCredit;
      if (draftInvoice.totalMoney < 0) {
        draftInvoice.discountCredit = draftInvoice.discountMoney =
          draftInvoice.totalMoney;
        draftInvoice.totalMoney = draftInvoice.totalCredit = 0;
      }

      payment_price = draftInvoice.totalCredit;
      if (discount > draftInvoice.originCredit) {
        discount = draftInvoice.originCredit;
      }
    }

    //console.log("draftInvoice == ", draftInvoice)

    var resp = {
      price: draftInvoice.originCredit,
      payment: forLuckyMoney ? draftInvoice.originCredit : payment_price,
      discount: discount,
      services: services
    };

    return resp;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

async function UpdateOrder(req, res, next) {
  try {
    const id = req.params.id;
    const bodyData = req.body.one_health_msg;
    const result = await OrderModel.Model.findOneAndUpdate(
      { _id: id },
      { $set: bodyData },
      { new: true }
    );
    Helper.ResponseFormat(res, true, result);
  } catch (error) {
    console.error(error);
    Helper.successHandler(
      res,
      false,
      500,
      {},
      { name: "ProblemData", status: 500, message: "Problem with data" }
    );
  }
}

async function CheckDisabled(services){
  try{
    console.log('CHECK DISABLED ')
    var listSerivicesID = [];
    services.forEach(service =>{
      listSerivicesID.push(service.service_id);
    })

    var haveDisabled = false;
    var servicesCheck = await ServiceModel.FindByListServiceIDPromise(listSerivicesID,true)
    console.log('servicesCheck ',servicesCheck)
    if(servicesCheck && servicesCheck.length > 0){
      servicesCheck.forEach(item =>{
        if (item.disabled == 1 && !haveDisabled ){
          haveDisabled = true;
        }
      })
    }

    return haveDisabled 
  }catch(ex){
    console.error(ex)
    // not allow registe
    return true
  }
}

async function CheckDisabledV2(services, source){
  try{
    console.log('CHECK DISABLED && source');
    console.log("CheckDisabledV2 ---> source ====", source);
    var listSerivicesID = [];
    services.forEach(service =>{
      listSerivicesID.push(service.service_id);
    })

    var haveDisabled = false;
    var sourceNotMatch = false;
    source = source || 'hong_duc'
    var servicesCheck = await ServiceModel.FindCheckServiceIDAndSourcePromise(listSerivicesID,true)
    console.log('servicesCheck ',servicesCheck)
    if(servicesCheck && servicesCheck.length > 0){
      servicesCheck.forEach(item =>{
        if (item.disabled == 1 && !haveDisabled ){
          haveDisabled = true;
        }

        // if(item.source != source && !sourceNotMatch && source){
        //   sourceNotMatch = true;
        // }
      })
    }

    return {haveDisabled, sourceNotMatch}
  }catch(ex){
    console.error(ex)
    // not allow registe
    return {
      haveDisabled: true , 
      sourceNotMatch: true
    };
  }
}


// async function CreateInvItemFromOrder(orderCode){
//   try{
//     console.log("CreateInvItemFromOrder ===")
//     var order = await OrderModel.Model.findOne({ code : orderCode });
//     var paras = await ParaclinicalModel.Model.aggregate([
//       {
//         $match : { order : order._id }
//       },
//       {
//         $lookup : {
//           from: 'invoice_items',
//           localField: '_id',
//           foreignField: 'paraclinical',
//           as: 'inv_item'
//         }
//       },
//       {
//         $unwind : {
//           path : "$inv_item",
//           preserveNullAndEmptyArrays : true 
//         }
//       },
//       {
//         $match : { inv_item : null }
//       }
//     ]);
//     if (order && order.invoice && paras.length > 0){
//       var totalCredit =0;
//       var invItems = []
//       for (let j=0;j < paras.length;j++){
//         let i = paras[j];
//         let newItem = new InvoiceItemModel.Model({
//           itemType: "paraclinical",
//           paraclinical: i._id,
//           amount_origin: i.services[0].normal_price,
//           amount_discount: i.discount,
//           invoice: order.invoice,
//           amount_total : i.total
//         });
  
      
//         newItem.status = "paid";
//         var createdInvoiceItem = await InvoiceItemModel.Model.create(newItem);
//         totalCredit += createdInvoiceItem.amount_total;
//         if (createdInvoiceItem) invItems.push(createdInvoiceItem._id);
//       }
 


//       if (invItems.length >0){
//         await InvoiceModel.Model.update({ _id : order.invoice},{ $set :{ inv_items : invItems , totalCredit : totalCredit } })
//       }
//     }
   
//   }catch(ex){
//     console.error(ex);
//     return false
//   }
// }

var OverRideOldFunc = {

  /* Override ReturnPayment function 
  * @extra params promotionId
  * @check promotionId if exist
  */
  ReturnPayment: async function(
    resServiceIds,
    serviceExaminationId,
    userId,
    checkDiscount = true,
    promotionId = false) {
    var exam = await HealthServiceModel.Model.findById(serviceExaminationId);
    if (!exam) return false;
    var services = JSON.parse(JSON.stringify(exam.services));

    var regServices = resServiceIds;
    for (var i = services.length - 1; i >= 0; i--) {
      var service = services[i];
      if (regServices.indexOf(service.service_id) == -1) services.splice(i, 1);
    }
    if (checkDiscount) {
      let checkDiscountCondition = {
        service_examination: serviceExaminationId,
        delete: { $ne: true },
        active: true,
        $and: [
          {
            start_time: {
              $lte: new Date()
            }
          },
          {
            expire_time: {
              $gte: new Date()
            }
          }
        ]
      };
      //---Thêm vào câu điều kiện nếu tồn tại thêm PromotionId (Trường hợp nhập mã giảm giá
      if(promotionId){
        checkDiscountCondition.promotion = promotionId
      }
      //---- End ---
      var rules = await ServiceDiscountPolicy.model.find(checkDiscountCondition);
      console.log("***** promotionId ====", promotionId);
      console.log("***** RULES ====", rules);
      services = await CheckDiscount(
        services,
        rules,
        userId,
        serviceExaminationId
      );
    }
    var payment_price = 0;
    var discount = 0;
    services.forEach(service => {
      //var paymentAmount =  service.payment_price  || service.normal_price;
      //payment_price += paymentAmount;
      discount += service.discount || 0;
    });

    return services;
  },
  /*
  * Override CheckAmountPayment function
  * call self.ReturnPayment instead  old ReturnPayment
  */
  CheckAmountPayment: async function (
    services_reg,
    healthServiceId,
    userId,
    payment,
    promotionId) {
      try {
        var query = {
          app_service_id: healthServiceId,
          services_reg: services_reg,
          promotion: promotionId,
          payment: payment
        };
        console.log("**** query - CheckAmountPayment *****", query);

        var exam = await HealthServiceModel.Model.findById(query.app_service_id);
        if (!exam) return false;
        var regServices = query.services_reg;
        var user = userId;
        let forLuckyMoney = query["lucky-money"] === "true" ? true : false;
        // console.log("user == ", user);
        var services = [];
        if (!query.promotion && !forLuckyMoney) {
          // console.log("req.user._id ", user);
          // console.log(" exam._id ", exam._id);
          var exchanges = await ExchangeModel.Model.aggregate()
            .match({
              buyer: mongoose.Types.ObjectId(user),
              expire: { $gte: new Date() },
              status: "new"
            })
            .lookup({
              from: "promotion_new",
              localField: "promotion",
              foreignField: "_id",
              as: "promotion"
            })
            .unwind({ path: "$promotion", preserveNullAndEmptyArrays: true })
            .match({
              $or: [
                { "promotion.serviceType": "promo_exam" },
                { "promotion.serviceType": "service" }
              ]
            });

          // console.log("exchange ==", exchanges);
          // console.log("date ", new Date().toISOString());
          var promotionService = null;
          var hasServiceExam = false;
          for (var i = 0; i < exchanges.length; i++) {
            var pro = exchanges[i];
            // console.log("test ", pro.promotion.serviceId, exam._id);
            if (
              pro.promotion &&
              pro.promotion.serviceId &&
              pro.promotion.serviceId.toString() === exam._id.toString()
            ) {
              // console.log("match ===");
              // console.log(
              //   "pro.promotion.serviceType ",
              //   pro.promotion.serviceType
              // );
              if (pro.promotion.serviceType == "promo_exam") hasServiceExam = true;
              else if (pro.promotion.serviceType == "service")
                if (!promotionService && pro.promotion) {
                  promotionService = pro.promotion._id;
                }
            }
          }

          // console.log("hasServiceExam ", hasServiceExam, promotionService);
          if (!hasServiceExam && promotionService)
            query.promotion = mongoose.Types.ObjectId(promotionService);

          // console.log("query.promotion ", query.promotion);
        }
        if (query.promotion) {
          console.log("*******query.promotion =======", query.promotion);
          var promotion = await PromotionModel.Model.findById(query.promotion);
          console.log("promotion.serviceType  ", promotion);
          if (promotion.serviceType == "service")
            services = await CheckPromotionService(
              promotion,
              query.app_service_id,
              regServices
            );
          else{
            services = await OverRideOldFunc.ReturnPayment(regServices, query.app_service_id, user, true, promotionId);
            console.log("*******services =======", services);
          }
        } else
          services = await ReturnPayment(regServices, query.app_service_id, user);

        console.log("services", services);
        if (!services)
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            { name: "ServiceInvalid", status: 500, message: "Service ID invalid" }
          );
        var payment_price = 0;
        var discount = 0;
        services.forEach(service => {
          //var paymentAmount =  service.payment_price  || service.normal_price;
          //payment_price += paymentAmount;
          discount += service.discount || 0;
        });

        var serviceNotReg = [];
        exam.services.forEach(service => {
          if (regServices.indexOf(service.service_id) == -1) {
            service = JSON.parse(JSON.stringify(service));
            service.discount = service.discount ? service.discount : 0;
            service.payment_price = service.normal_price - service.discount;

            serviceNotReg.push(service);
          }
        });

        services = services.concat(serviceNotReg);

        // console.log("services ==", services);
        var draftInvoice = null;
        if (query.payment == "prepay")
          draftInvoice = await InvoiceService.checkPromotionForHealthService(
            user,
            exam._id,
            "prepay",
            regServices
          );
        else if (query.payment == "postpaid")
          draftInvoice = await InvoiceService.checkPromotionForHealthService(
            user,
            exam._id,
            "postpaid",
            regServices
          );

        if (draftInvoice) {
          if (discount > 0) {
            draftInvoice.discountCredit = 0;
            draftInvoice.discountMoney = 0;
          }

          draftInvoice.discountCredit += discount;
          draftInvoice.discountMoney += discount;
          draftInvoice.totalMoney =
            draftInvoice.originMoney - draftInvoice.discountMoney;
          draftInvoice.totalCredit =
            draftInvoice.originCredit - draftInvoice.discountCredit;
          if (draftInvoice.totalMoney < 0) {
            draftInvoice.discountCredit = draftInvoice.discountMoney =
              draftInvoice.totalMoney;
            draftInvoice.totalMoney = draftInvoice.totalCredit = 0;
          }

          payment_price = draftInvoice.totalCredit;
          if (discount > draftInvoice.originCredit) {
            discount = draftInvoice.originCredit;
          }
        }

        //console.log("draftInvoice == ", draftInvoice)

        var resp = {
          price: draftInvoice.originCredit,
          payment: forLuckyMoney ? draftInvoice.originCredit : payment_price,
          discount: discount,
          services: services
        };

        return resp;
      } catch (ex) {
        console.error(ex);
        return false;
      }
  },
  /*
  * Override CheckDiscount function
  * extra params promotionId
  * check promotion if exitst
  */
  CheckDiscount: async function(services, discountPolicies, userId, examId, promotionId = false) {
    try {
      var promoList = [];
      // ----- Check Promotion ---
      if(promotionId){
        discountPolicies.forEach(rule => {
          if(rule.promotion && rule.promotion.toString() == promotionId.toString()){
            promoList.push(rule.promotion);
          }
        });
      }else{ 
        discountPolicies.forEach(rule => {
          if (rule.promo_category == "special") promoList.push(rule.promotion);
        });
      }
      //----- End check ----

      var user = await UserModel.Model.findById(userId);
      console.log("discountPolicies length == ", discountPolicies.length);
      // console.log("promoList ==", promoList);
      if (promoList.length > 0) {
        var exchangeList = await ExchangeModel.Model.find({
          promotion: {
            $in: promoList
          },
          buyer: userId,
          expire: { $gte: new Date() },
          delete: false,
          status : 'new'
        });
      }
      console.log("exchangeList  == ", exchangeList);
      console.log("discountPolicies == ", JSON.stringify(discountPolicies));

      for (var index = discountPolicies.length - 1; index >= 0; index--) {
        var rule = discountPolicies[index];
        if (rule && rule.promo_category == "special") {
          console.log("rule._id ", rule._id);
          var hasPromo = exchangeList.filter(exchange => {
            console.log(
              "rule.promo_category, exchange.promotion ,rule.promotion  ",
              rule.promo_category,
              exchange.promotion,
              rule.promotion
            );
            if (exchange.promotion && rule.promotion && rule.promotion.toString())
              return exchange.promotion.toString() === rule.promotion.toString();
            else return false;
          });

          //console.log("hasPromo ",hasPromo);
          if (hasPromo.length == 0) discountPolicies.splice(index, 1);
        } else if (rule && rule.promo_category == "phone_list") {
          if (!rule.phones || rule.phones.length == 0)
            discountPolicies.splice(index, 1);

          console.log(
            "rule.phones.indexOf(user.username)",
            rule.phones.indexOf(user.username)
          );
          if (rule.phones.indexOf(user.username) == -1) {
            discountPolicies.splice(index, 1);
          }
        }
      }

      console.log("discountPolicies length == ", discountPolicies.length);

      services = await ServiceDiscountPolicy.controller.CheckService(
        services,
        discountPolicies,
        examId
      );
    } catch (ex) {
      console.error(ex);
    }
    return services;
  },
  CreateListParaclinical: async function (userId, services, order, diagnose, promotionId = false) {
    // Find Service
    try {

      if(order.categoryType == "out_hospital"){
        return OverRideOldFunc.CreateListOutHospitalParaclinical(userId, services, order, diagnose, promotionId);
      }

      services = services || [];
      var discountPolicies = await ServiceDiscountPolicy.model.find({
        service_examination: order.service,
        active: true,
        delete: { $ne: true },
        $and: [
          {
            start_time: {
              $lte: new Date()
            }
          },
          {
            expire_time: {
              $gte: new Date()
            }
          }
        ]
      });
      if(promotionId){
        services = await OverRideOldFunc.CheckDiscount(
          services,
          discountPolicies,
          userId,
          order.service,
          promotionId
        );
      }else{
        services = await CheckDiscount(
          services,
          discountPolicies,
          userId,
          order.service
        );
      }
      console.log("services === ", services);
      var listSuccess = [];
      for (var i = 0; i < services.length; i++) {
        item = services[i];
        var newParaclincal = new ParaclinicalModel.Model();
        newParaclincal.categoryType = "examination";
        newParaclincal.patient = userId;
        newParaclincal.order = order._id;
        if (order.profile) newParaclincal.profile = order.profile;
        newParaclincal.note = "Gói khám";
        newParaclincal.diagnose = diagnose || "Khám tổng quát";
        var total = item.normal_price;
        var discount = 0;
        if (item.discounted) {
          discount = item.discount || 0;
          total = total - discount;
        }

        if (!order.promotion_event && item.promotion_event)
          order.promotion_event = item.promotion_event;
        newParaclincal.discount = item.discount;
        newParaclincal.total = total;
        newParaclincal.total_credit = total / cash_info.money_per_credit;
        newParaclincal.money_per_credit = cash_info.money_per_credit;
        if (item.promotion_examination)
          newParaclincal.promotion_examination = item.promotion_examination;
        newParaclincal.status = 1;
        if (order.payment_type == 2) {
          newParaclincal.status = 2;
          newParaclincal.payment_type = 2;
        } else {
          newParaclincal.status = 3;
          newParaclincal.payment_type = 1;
        }
        newParaclincal.created_time = new Date();
        newParaclincal.modified_time = new Date();
        newParaclincal.type = item.type || "option";
        newParaclincal.services = [item];
        if (order.source)
        newParaclincal.source = order.source
        console.log(newParaclincal);
        var createdParaclinical = await ParaclinicalModel.Model.create(
          newParaclincal
        );
        console.log("createdParaclinical == ", createdParaclinical);
        if (createdParaclinical) {
          listSuccess.push(createdParaclinical._id);
        }
      }

      return {
        paraclinicals: listSuccess,
        services: services,
        order: order
      };
    } catch (ex) {
      console.log(ex);
      return false;
    }
  },
  CreateListOutHospitalParaclinical: async function (userId, services, order, diagnose, promotionId) {
    // Find Service
    try {
      services = services || [];
      var discountPolicies = await ServiceDiscountPolicy.model.find({
        service_examination: order.service,
        active: true,
        delete: { $ne: true },
        $and: [
          {
            start_time: {
              $lte: new Date()
            }
          },
          {
            expire_time: {
              $gte: new Date()
            }
          }
        ]
      });
      if(promotionId){
        services = await OverRideOldFunc.CheckDiscount(
          services,
          discountPolicies,
          userId,
          order.service,
          promotionId
        );
      }else{
        services = await CheckDiscount(
          services,
          discountPolicies,
          userId,
          order.service
        );
      }
      console.log("services === ", services);
      var listSuccess = [];
      for (var i = 0; i < services.length; i++) {
        item = services[i];
        var newParaclincal = new ParaclinicalModel.Model();
        newParaclincal.categoryType = "out_hospital";
        newParaclincal.patient = userId;
        newParaclincal.order = order._id;
        if (order.profile) newParaclincal.profile = order.profile;
        newParaclincal.note = "Gói khám";
        newParaclincal.diagnose = diagnose || "Khám tổng quát";
        var total = item.normal_price;
        var discount = 0;
        if (item.discounted) {
          discount = item.discount || 0;
          total = total - discount;
        }

        if (!order.promotion_event && item.promotion_event)
          order.promotion_event = item.promotion_event;
        newParaclincal.discount = item.discount;
        newParaclincal.total = total;
        newParaclincal.total_credit = total / cash_info.money_per_credit;
        newParaclincal.money_per_credit = cash_info.money_per_credit;
        if (item.promotion_examination)
          newParaclincal.promotion_examination = item.promotion_examination;
        newParaclincal.status = 1;
        if (order.payment_type == 2) {
          newParaclincal.status = 2;
          newParaclincal.payment_type = 2;
        } else {
          newParaclincal.status = 3;
          newParaclincal.payment_type = 1;
        }

        newParaclincal.created_time = new Date();
        newParaclincal.modified_time = new Date();
        newParaclincal.type = item.type || "option";
        newParaclincal.services = [item];
        console.log(newParaclincal);
        var createdParaclinical = await ParaclinicalModel.Model.create(
          newParaclincal
        );
        console.log("createdParaclinical == ", createdParaclinical);
        if (createdParaclinical) {
          listSuccess.push(createdParaclinical._id);
        }
      }

      return {
        paraclinicals: listSuccess,
        services: services,
        order: order
      };
    } catch (ex) {
      console.log(ex);
      return false;
    }
  }
}

async function promotionInfoHelper(resp, promotionId, userId){
  try{
    let promotion = await PromotionModel.Model.findById(promotionId);
    if(!promotion) throw new CustomError('ProblemData', 'Khuyến mãi không hợp lệ');
    let exchanges = await ExchangeModel.Model.find({
        promotion: promotion._id,
        buyer: mongoose.Types.ObjectId(userId),
        expire: { $gte: new Date() },
        status: "new"
      });
    if(!exchanges || exchanges.length == 0) 
      throw new CustomError("ProblemData", 'vi', 'Không tìm thấy mã khuyến mãi');
    let exchange = exchanges[0];

    resp.promotion =  {
      expire: exchange.expire,
      created_time: exchange.created_time,
      promotion:{
            _id: promotion._id,
            title: promotion.title,
            discount: promotion.discount,
            serviceType: promotion.serviceType,
            banner: promotion.banner,
            payment:promotion.payment,
            promotionCode: exchange.promotionCode,
      },
      exchangeId: exchange._id
    }

    return resp;
  } catch (ex) {
    LogDebug.error(ex);
    return resp;
  }
}

setTimeout(async function(){
  //await CreateInvItemFromOrder('SV96022844');
},7000)
module.exports = OrderController;
