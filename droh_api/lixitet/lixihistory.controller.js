const historyModel = require("./lixihistory.model");
const userModel = require("../models/user");
const { GeneraToken } = require("../helper/token_security");
const AccountModel = require("../models/account");
const profileModel = require("../models/profile");
const Config = require("../config/config.json");
const request = require("request");
const invoiceModel = require("../models/invoice");
const ErrUtil = require("../error_code");
const invoiceService = require("../service/invoice");
const OrderServiceTempModel = require("./order_service_temp.model");
const OrderModel = require("../models/order");
const HealthServiceModel = require("../models/health_service");
const PromotionModel = require("../promotion_module/promotion/promotionModel");
const OHCardHelper = require("../helper/oh_card");
const Helper = require("../helper/helper");
const {
  CheckAllowCreateOrder,
  CheckExist,
  ReturnPayment,
  CreateListParaclinicalTemp
} = require("../controllers/order");
const InvoiceService = require("../service/invoice");
const SMSService = require("../service/sms");
const ApiConst = require("../droh_foudation/APiCont");
const AccountCtrl = require("../droh_foudation/account/account.controller");

const errorList = {
  LIXI01: {
    code: "LIXI01",
    message: "Không thể lì xì cho chính mình"
  },
  LIXI02: {
    code: "LIXI02",
    message: "Dịch vụ đã được lì xì hoặc đã đăng ký !"
  },
  LIXI03: {
    code: "LIXI03",
    message: "Profile là tôi nhiều hơn 1"
  },
  LIXI04: {
    code: "LIXI04",
    message: "Không tìm thấy profile"
  }
};

const smsContent = fromUser => {
  return `Ban vua nhan duoc li xi tu ${fromUser}. Vui long truy cap ung dung DrOH de nhan li xi. Hoac cai dat tai day: http://onelink.to/5m5g6f`;
};

const successHandle = (res, data) => {
  res.send({
    result: "true",
    one_health_msg: data
  });
};

const errorHandle = (res, error) => {
  res.send({
    result: "false",
    one_health_msg: {},
    error
  });
};

module.exports = {
  list: async (req, res, next) => {
    try {
      // let userId = req.user._id;
      let { page, limit, sort } = req.query;
      limit = parseInt(limit) || 20;
      page = parseInt(page) || 1;
      skip = (page - 1) * limit;
      sort = sort || { createdDate: -1 };
      let historyList = await historyModel
        .find({})
        .populate({
          path: "fromUser toUser",
          select: "username first_name last_name avatar",
          populate: {
            path: "avatar",
            select: "url"
          }
        })
        .populate({
          path: "serviceId",
          select: "title price services",
          populate: {
            path: "service_img",
            select: "url"
          }
        })
        .sort(sort)
        .skip(skip)
        .limit(limit);
      let finalResult = [];
      for (let item of historyList) {
        let newItem = { ...item._doc };
        newItem["message"] = _convertMessage(newItem["message"]);
        if (newItem.serviceId) {
          let promotionInfo = await PromotionModel.Model.findOne({
            serviceType: "service",
            serviceId: newItem.serviceId._id
          }).select({
            discountType: 1,
            discount: 1
          });
          if (promotionInfo) {
            newItem["serviceId"] = {
              ...newItem.serviceId._doc,
              discount_info: promotionInfo._doc
            };
          }
        }
        finalResult.push(newItem);
      }
      return successHandle(res, finalResult);
    } catch (error) {
      return errorHandle(res, error.message);
    }
  },
  ownerList: async (req, res, next) => {
    try {
      let userId = req.user._id;
      let { page, limit, sort } = req.query;
      limit = parseInt(limit) || 20;
      page = parseInt(page) || 1;
      skip = (page - 1) * limit;
      sort = sort || { createdDate: -1 };
      let historyList = await historyModel
        .find({ fromUser: userId })
        .populate({
          path: "toUser",
          select: "username first_name last_name avatar",
          populate: {
            path: "avatar",
            select: "url"
          }
        })
        .populate({
          path: "serviceId",
          select: "title price services",
          populate: {
            path: "service_img",
            select: "url"
          }
        })
        .select("-fromUser")
        .sort(sort)
        .skip(skip)
        .limit(limit);
      let finalResult = [];
      for (let item of historyList) {
        let newItem = { ...item._doc };
        if (newItem.serviceId) {
          let promotionInfo = await PromotionModel.Model.findOne({
            serviceType: "service",
            serviceId: newItem.serviceId._id
          }).select({
            discountType: 1,
            discount: 1
          });
          if (promotionInfo) {
            newItem["serviceId"] = {
              ...newItem.serviceId._doc,
              discount_info: promotionInfo._doc
            };
          }
        }
        newItem["message"] = _convertMessage(newItem["message"]);
        finalResult.push(newItem);
      }
      return successHandle(res, finalResult);
    } catch (error) {
      return errorHandle(res, error.message);
    }
  },
  receiverList: async (req, res, next) => {
    try {
      let userId = req.user._id;
      let { page, limit, sort } = req.query;
      let { isUsed, isChecked } = req.query;
      let condition = null;
      limit = parseInt(limit) || 20;
      page = parseInt(page) || 1;
      skip = (page - 1) * limit;
      sort = sort || { createdDate: -1 };
      let historyList = await historyModel
        .find({ toUser: userId })
        .populate({
          path: "fromUser",
          select: "username first_name last_name avatar",
          populate: {
            path: "avatar",
            select: "url"
          }
        })
        .populate({
          path: "serviceId",
          select: "title price services",
          populate: {
            path: "service_img",
            select: "url"
          }
        })
        .select("-toUser")
        .sort(sort)
        .skip(skip)
        .limit(limit);
      let finalResult = [];
      for (let item of historyList) {
        let newItem = { ...item._doc };
        let currentStatus = newItem.statusDetails.filter(item => {
          return item.userId.toString() === userId.toString();
        });
        newItem["statusDetails"] = currentStatus[0];
        let currentInvoice = newItem.invoices.filter(item => {
          return item.userId.toString() === userId.toString();
        });
        newItem["invoices"] = currentInvoice;
        if (newItem.serviceId) {
          let promotionInfo = await PromotionModel.Model.findOne({
            serviceType: "service",
            serviceId: newItem.serviceId._id
          }).select({
            discountType: 1,
            discount: 1
          });
          if (promotionInfo) {
            newItem["serviceId"] = {
              ...newItem.serviceId._doc,
              discount_info: promotionInfo._doc
            };
          }
        }
        let isValid = true;
        if (isUsed && isUsed !== "") {
          if (
            isValid &&
            newItem["statusDetails"]["isUsed"].toString() !== isUsed
          ) {
            isValid = false;
          }
        }
        if (isChecked && isChecked !== "") {
          if (
            isValid &&
            newItem["statusDetails"]["isChecked"].toString() !== isChecked
          ) {
            isValid = false;
          }
        }
        if (isValid) {
          newItem["message"] = _convertMessage(newItem["message"]);
          finalResult.push(newItem);
        }
      }
      return successHandle(res, finalResult);
    } catch (error) {
      return errorHandle(res, error.message);
    }
  },
  detail: async (req, res, next) => {
    try {
      let userId = req.user._id;
      let { historyId } = req.params;
      let historyDetail = await historyModel
        .findOne({ _id: historyId })
        .populate({
          path: "fromUser toUser",
          select: "username first_name last_name avatar",
          populate: {
            path: "avatar",
            select: "url"
          }
        })
        .populate({
          path: "serviceId",
          select: "title price services",
          populate: {
            path: "service_img",
            select: "url"
          }
        });
      let finalResult = null;
      if (historyDetail) {
        finalResult = { ...historyDetail._doc };
        if (finalResult.serviceId) {
          let promotionInfo = await PromotionModel.Model.findOne({
            serviceType: "service",
            serviceId: finalResult.serviceId._id
          }).select({
            discountType: 1,
            discount: 1
          });
          if (promotionInfo) {
            finalResult["serviceId"] = {
              ...finalResult.serviceId._doc,
              discount_info: promotionInfo._doc
            };
          }
        }
      }
      let newSttDetails = finalResult["statusDetails"].map(item => {
        if (item.userId.toString() === userId.toString()) {
          item["isChecked"] = true;
        }
        return item;
      });
      await historyModel.updateOne(
        {
          _id: historyId
        },
        {
          $set: {
            statusDetails: newSttDetails
          }
        }
      );
      return successHandle(res, finalResult);
    } catch (error) {
      return errorHandle(res, error.message);
    }
  },
  checkAll: async (req, res, next) => {
    const userId = req.user._id;
    let receiverList = await historyModel.find({
      statusDetails: {
        $elemMatch: {
          userId: userId,
          isChecked: false
        }
      }
    });
    let finalResult = [];
    if (receiverList && receiverList.length) {
      for (const item of receiverList) {
        let newStt = item.statusDetails.map(stt => {
          if (stt.userId.toString() === userId.toString()) {
            stt.isChecked = true;
          }
          return stt;
        });
        let updatedItem = await historyModel.findOneAndUpdate(
          { _id: item._id },
          {
            $set: {
              statusDetails: newStt
            }
          },
          { new: true }
        );
        if (updatedItem) {
          finalResult.push(updatedItem);
        }
      }
    }
    return successHandle(res, finalResult);
  },
  addNew: async (req, res, next) => {
    try {
      const userInfo = req.user;
      const clientData = req.body.one_health_msg;
      if (!clientData) {
        return errorHandle(res, "Invalid Data");
      }
      let {
        lixiId,
        toUser,
        message,
        serviceType,
        amount,
        serviceId,
        service_regs
      } = clientData;
      if (!Array.isArray(toUser) || !clientData) {
        return errorHandle(res, "Invalid Data");
      }
      let validData = [lixiId, toUser, serviceType].every(item => {
        if (Array.isArray(item)) {
          return item.length > 0 && item.every(subItem => subItem);
        }
        return item && item !== "";
      });
      if (
        !validData ||
        (serviceType === "money" && !amount) ||
        (serviceType === "service" && !serviceId)
      ) {
        return errorHandle(res, "Invalid Data");
      }
      let validService = await HealthServiceModel.Model.findOne({
        _id: serviceId
      });
      if (
        serviceType === "service" &&
        (!validService ||
          (validService.categoryType == "examination" &&
            (!service_regs ||
              !Array.isArray(service_regs) ||
              service_regs.length === 0)))
      ) {
        return errorHandle(res, "Service is not found !");
      }
      console.log(`DATA LIXI: `, clientData);
      if (toUser && toUser.length > 0) {
        let size = toUser.length;
        let fromUserAccount = await AccountModel.Model.findOne({
          user: userInfo._id
        });
        if (!fromUserAccount || fromUserAccount.balance <= 0) {
          return errorHandle(res, "User is not enough money !");
        }
        if (serviceType === "money") {
          let totalMoney = parseInt(amount) * size;
          if (fromUserAccount.balance < totalMoney) {
            return errorHandle(res, "User is not enough money !");
          }
        } else if (serviceType === "service") {
          let totalMoney = 0;
          if (validService.categoryType == "examination") {
            if (!service_regs) {
              service_regs = [];
              validService.services.forEach(service => {
                service_regs.push(service.service_id);
              });
            }
            let servicesCheck = await ReturnPayment(
              service_regs,
              serviceId,
              userInfo._id,
              false
            );
            let payment = 0;
            servicesCheck.forEach(service => {
              payment += service.normal_price;
            });
            totalMoney += payment * size;
            console.log("========> TOTAL MONEY", {
              totalMoney,
              payment,
              size
            });
            if (fromUserAccount.balance < totalMoney) {
              return errorHandle(res, "User is not enough money !");
            }
          } else {
            // let invoice = await InvoiceService.checkPromotionForHealthService(
            //   userInfo._id,
            //   serviceId,
            //   "prepay"
            // );
            let checkAccount = true;
            // if (!invoice) {
            //   checkAccount = false;
            // }
            // if (!invoice._id) {
            //   invoice = await InvoiceModel.Model.findOne({ _id: invoice });
            // }
            totalMoney += validService.price * size;
            if (fromUserAccount.balance < totalMoney) {
              checkAccount = false;
            }
            if (!checkAccount) {
              return errorHandle(res, "User is not enough money !");
            }
          }
        }
        let newHistory = {
          lixiId,
          fromUser: userInfo._id,
          message: message || "",
          serviceType,
          amount: serviceType === "money" ? amount : 0,
          isUsed: serviceType === "money" ? true : false,
          serviceId,
          service_regs,
          createdDate: new Date()
        };
        let addStatus = await historyModel.create(newHistory);
        let finalResult = [];
        let successRes = {
          phone: null,
          status: true,
          error: null
        };
        let sendSMSPromises = [];
        let sendNotiPromises = [];
        let dataSendNoti = {
          title: "DrOH Lì Xì Tết",
          body: "",
          extra: { luckyID: addStatus._id },
          type: 705
        };
        for (const phoneNumber of toUser) {
          let toUserInfo = await userModel.Model.findOne({
            username: phoneNumber
          });
          if (!toUserInfo) {
            toUserInfo = await _createUserNoPassword(phoneNumber);
          }
          if (toUserInfo._id.toString() !== userInfo._id.toString()) {
            let newInvoiceOut = {
              creator: userInfo._id,
              user: userInfo._id,
              cashType: "out",
              invoiceType: "lixi",
              lixiId: addStatus._id,
              originCredit: amount,
              totalCredit: amount,
              originMoney: amount,
              totalMoney: amount,
              lixiFromUser: userInfo._id,
              lixiToUser: toUserInfo._id
            };
            let stt = {
              userId: toUserInfo._id,
              isUsed: serviceType === "money" ? true : false,
              isChecked: false
            };
            if (serviceType === "service") {
              let toUserProfile = await profileModel.Model.find({
                user: toUserInfo._id,
                relationship: "owner",
                deleted: { $ne: true }
              });
              if (toUserProfile.length > 1) {
                finalResult.push({
                  ...successRes,
                  phone: phoneNumber,
                  status: false,
                  error: errorList["LIXI03"]
                });
              } else if (toUserProfile.length === 0) {
                finalResult.push({
                  ...successRes,
                  phone: phoneNumber,
                  status: false,
                  error: errorList["LIXI04"]
                });
              } else {
                let checkInTempOrder = await OrderServiceTempModel.findOne({
                  user: toUserInfo._id,
                  service: serviceId,
                  profile: toUserProfile[0]._id,
                  status: 1
                });
                let checkInOrder = await OrderModel.Model.findOne({
                  service: serviceId,
                  profile: toUserProfile[0]._id,
                  user: toUserInfo._id,
                  status: { $in: [1, 2] }
                });
                if (checkInTempOrder || checkInOrder) {
                  finalResult.push({
                    ...successRes,
                    phone: phoneNumber,
                    status: false,
                    error: errorList["LIXI02"]
                  });
                } else {
                  let tempAmount;
                  try {
                    tempAmount = await _getAmountOfService(
                      addStatus._id,
                      userInfo._id,
                      toUserInfo._id,
                      serviceId,
                      service_regs,
                      toUserProfile[0],
                      userInfo,
                      validService
                    );
                  } catch (error) {
                    let mess = error.message;
                    finalResult.push({
                      ...successRes,
                      phone: phoneNumber,
                      status: false,
                      error: mess
                    });
                    console.log("=======> ERROR", mess); //Dich vu da dang ky
                  }
                  if (tempAmount) {
                    let { total_money, amount } = tempAmount;
                    newInvoiceOut["originCredit"] = amount;
                    newInvoiceOut["originMoney"] = amount;
                    newInvoiceOut["totalCredit"] = total_money;
                    newInvoiceOut["totalMoney"] = total_money;
                    let paymentForLixi = await _paymentForLixi(
                      addStatus,
                      newInvoiceOut
                    );
                    await OrderServiceTempModel.updateOne(
                      {
                        _id: tempAmount
                      },
                      {
                        $set: {
                          invoice: paymentForLixi.invoiceOutId
                        }
                      }
                    );
                    await historyModel.updateOne(
                      {
                        _id: addStatus._id
                      },
                      {
                        $set: {
                          amount: total_money
                        },
                        $addToSet: {
                          invoices: {
                            userId: toUserInfo._id,
                            invoiceOutId: paymentForLixi.invoiceOutId
                          },
                          toUser: toUserInfo._id,
                          statusDetails: stt
                        }
                      }
                    );
                    finalResult.push({ ...successRes, phone: phoneNumber });
                    let fullname =
                      userInfo.last_name + " " + userInfo.first_name;
                    if (fullname.trim() === "") {
                      fullname = userInfo.username;
                    } else {
                      fullname = convertViToEng(fullname);
                    }
                    sendSMSPromises.push(
                      SMSService.SendSMS(phoneNumber, smsContent(fullname))
                    );
                    if (!toUserInfo.wait_regis) {
                      sendNotiPromises.push(
                        invoiceService.SendNotiForLiXi(toUserInfo._id, {
                          ...dataSendNoti,
                          body: `Bạn đã nhận được lì xì từ ${fullname}`
                        })
                      );
                    }
                  }
                }
              }
            } else if (serviceType === "money") {
              let newInvoiceIn = {
                creator: toUserInfo._id,
                user: toUserInfo._id,
                cashType: "in",
                invoiceType: "lixi",
                lixiId: addStatus._id,
                originCredit: amount,
                totalCredit: amount,
                originMoney: amount,
                totalMoney: amount,
                lixiFromUser: userInfo._id,
                lixiToUser: toUserInfo._id
              };

              let paymentForLixi = await _paymentForLixi(
                addStatus,
                newInvoiceOut,
                newInvoiceIn
              );
              await historyModel.updateOne(
                {
                  _id: addStatus._id
                },
                {
                  $addToSet: {
                    invoices: {
                      userId: toUserInfo._id,
                      invoiceOutId: paymentForLixi.invoiceOutId,
                      invoiceInId: paymentForLixi.invoiceInId
                    },
                    toUser: toUserInfo._id,
                    statusDetails: stt
                  }
                }
              );
              finalResult.push({ ...successRes, phone: phoneNumber });
              let fullname = userInfo.last_name + " " + userInfo.first_name;
              if (fullname.trim() === "") {
                fullname = userInfo.username;
              } else {
                fullname = convertViToEng(fullname);
              }
              sendSMSPromises.push(
                SMSService.SendSMS(phoneNumber, smsContent(fullname))
              );
              if (!toUserInfo.wait_regis) {
                sendNotiPromises.push(
                  invoiceService.SendNotiForLiXi(toUserInfo._id, {
                    ...dataSendNoti,
                    body: `Bạn đã nhận được lì xì từ ${fullname}`
                  })
                );
              }
            }
          } else {
            finalResult.push({
              ...successRes,
              phone: phoneNumber,
              status: false,
              error: errorList["LIXI01"]
            });
          }
        }
        let isFail = finalResult.every(item => !item.status);
        if (isFail) {
          await historyModel.deleteOne({ _id: addStatus._id });
        } else {
          sendNotiPromises.push(
            invoiceService.SendNotiForLiXi(userInfo._id, {
              ...dataSendNoti,
              body: `Bạn đã gửi lì xì thành công !`
            })
          );
        }
        if (sendNotiPromises.length) {
          try {
            await Promise.all(sendNotiPromises);
          } catch (error) {
            console.log("==========> TOKEN IS EXPIRED");
          }
        }
        if (sendSMSPromises.length) {
          try {
            await Promise.all(sendSMSPromises);
          } catch (error) {
            console.log("==========> SEND SMS FAIL !");
          }
        }
        return successHandle(res, finalResult);
      } else {
        return errorHandle(res, "User is not found !");
      }
    } catch (error) {
      return errorHandle(res, error.message);
    }
  },
  deposit: async (req, res, next) => {
    let query = req.query || {};
    query.active = "true";
    let success = await Helper.RequestPromise({
      url: Config.oh_foundation_server + ApiConst.Event.List,
      method: "GET",
      qs: query,
      json: true
    });
    if (success) {
      let check = false;
      let events = [...success["one_health_msg"]["list"]];
      events.forEach(evt => {
        if (evt.name === "Tết đoàn viên") {
          check = true;
          req.body.one_health_msg.oh_foundation_event = evt._id;
        }
      });
      if (!check) {
        req.body.one_health_msg = {};
      }
    }
    return AccountCtrl.Deposit(req, res, next);
  }
};

const _convertMessage = mess => {
  mess.replace(/'.'/gi, "");
  firstMess = "";
  const isCharacterRegex = /./gi;
  for (let i = 0; i < mess.length; i++) {
    let c = mess[i];
    if (
      !c.match(isCharacterRegex) &&
      c.toUpperCase() === c &&
      c !== " " &&
      i !== 0 &&
      c !== "."
    ) {
      firstMess += "." + mess[i];
    } else {
      firstMess += mess[i];
    }
  }
  let words = firstMess.split(".").filter(w => {
    return w !== " ";
  });
  words = words.map(word => {
    word = word.trim();
    return word.charAt(0).toUpperCase() + word.slice(1);
  });
  let result = words.join("\n");
  return result;
};

const convertViToEng = str => {
  str = str.toLowerCase();
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
  str = str.replace(/đ/g, "d");
  return str;
};

const _paymentForLixi = (addStatus, newInvoiceOut, newInvoiceIn) => {
  return new Promise((resolve, reject) => {
    return invoiceModel.Create(newInvoiceOut, async (err, result) => {
      if (err) {
        return reject(ErrUtil.GetERR("Creating InvoiceOut Fail", "en", err));
      }
      let newInvoiceId = result._id;
      try {
        let transOutInfo = await invoiceService.PaymentInvoice(newInvoiceId);
        if (!newInvoiceIn) {
          let updateHistory = await historyModel.findOneAndUpdate(
            {
              _id: addStatus._id
            },
            {
              $set: {
                status: "sent"
              }
            },
            { new: true }
          );
          return resolve({
            updateHistory,
            transOutInfo,
            invoiceOutId: newInvoiceId
          });
        }
        return invoiceModel.Create(newInvoiceIn, async (err2, resultIn) => {
          if (err2) {
            return reject(
              ErrUtil.GetERR("Creating InvoiceIn Fail", "en", err2)
            );
          }
          let newInvoiceIdIn = resultIn._id;
          try {
            let transInInfo = await invoiceService.PaymentInvoice(
              newInvoiceIdIn
            );
            let updateHistory = await historyModel.findOneAndUpdate(
              {
                _id: addStatus._id
              },
              {
                $set: {
                  status: "sent"
                }
              },
              { new: true }
            );
            return resolve({
              updateHistory,
              transOutInfo,
              invoiceOutId: newInvoiceId,
              transInInfo,
              invoiceInId: newInvoiceIdIn
            });
          } catch (e) {
            console.log("something went wrong !");
            return reject(ErrUtil.GetERR("Server's error", "en", e));
          }
        });
      } catch (e) {
        console.log("something went wrong !");
        return reject(ErrUtil.GetERR("Server's error", "en", e));
      }
    });
  });
};

const _notiUseAPP = token => {
  var pathRegister = "/api/contact/register";
  var fullRegisterURL = Config.social_api_server + pathRegister;
  request(
    {
      method: "GET",
      url: fullRegisterURL,
      headers: {
        oh_token: token
      }
    },
    function(err, response, body) {
      if (err) {
        console.log(err);
        return;
      }
      console.log(body);
    }
  );
};

const _createUserNoPassword = async phoneNumber => {
  try {
    if (!phoneNumber) return null;
    let data = { username: phoneNumber };
    var newphone = Helper.ChangeNewNumber(data.username);
    var cond = {
      username: data.username
    };

    if (newphone != data.username)
      cond = {
        $or: [{ username: data.username }, { username: newphone }]
      };
    var existed = await userModel.Model.findOne(cond);

    if (existed) {
      let hasAccount = await AccountModel.Model.findOne({
        user: existed._id
      });
      if (!hasAccount) {
        await AccountModel.Model.create({
          user: createUser._id,
          balance: 0,
          pendingPayments: []
        });
      }
      let hasProfile = await profileModel.Model.findOne({
        user: existed._id
      });
      if (!hasProfile) {
        await profileModel.Model.create({
          user: createUser._id,
          relationship: "owner"
        });
      }
      return existed;
    }
    data.status = 1;
    if (!data.type) data.type = 3; // Patient
    data.wait_regis = true;
    data.realationship = "owner";
    // if (data.ho_ten) {
    //   var info = ConvertNameToLastFrist(data.ho_ten);
    //   data.last_name = info.last_name.trim();
    //   data.first_name = info.first_name.trim();
    // }
    data.username2 = newphone;
    var createUser = await userModel.Model.create(data);
    if (!createUser) return null;

    // Generatoken
    var secret = createUser._id + new Date().getTime();
    var token = GeneraToken(secret, createUser._id);
    await userModel.Model.update(
      { _id: createUser._id },
      {
        secret: secret,
        token: token
      }
    );
    await AccountModel.Model.create({
      user: createUser._id,
      balance: 0,
      //current_payment : "",
      pendingPayments: []
    });

    await profileModel.Model.create({
      user: createUser._id,
      relationship: "owner"
    });
    _notiUseAPP(token);
    return createUser;
  } catch (ex) {
    console.error(ex);
    return null;
  }
};

const _getAmountOfService = async (
  historyId,
  fromUserId,
  toUserId,
  serviceId,
  service_regs,
  toUserProfile,
  fromUserInfo,
  healthSerInfo
) => {
  try {
    let amount = healthSerInfo.price;
    let money_per_credit = cash_info.money_per_credit;
    let credit = Math.floor(amount / money_per_credit);
    let discount = 0;
    let total_money = amount - Math.round(amount * discount);
    let total_credit = credit - Math.round(credit * discount);
    let newOrder = {
      historyId,
      user: toUserId,
      service: serviceId,
      note: `Lixi from ${fromUserInfo.username}`,
      status: 1,
      amount,
      credit,
      discount,
      total_money,
      total_credit,
      created_time: Helper.GetCurrentDate(),
      modified_time: Helper.GetCurrentDate(),
      categoryType: healthSerInfo.categoryType,
      payment_type: 2
    };
    newOrder.profile = toUserProfile._id;
    newOrder.phone = toUserProfile.phone;
    if (healthSerInfo.his_service_pack) {
      newOrder.his_service_pack_code = healthSerInfo.his_service_pack_code;
    }
    // let checked = await CheckAllowCreateOrder(
    //   { lang: "vi" },
    //   toUserProfile,
    //   healthSerInfo,
    //   service_regs
    // );
    // if (!checked || !checked.success) {
    //   throw new Error(checked.message || "Problem with data");
    // }

    let existed = await CheckExist(
      toUserId,
      newOrder.service,
      toUserProfile._id,
      service_regs
    );
    if (existed) {
      console.log("Dich vu da dang ky");
      throw new Error("Dich vu da dang ky");
    }
    let fromUserAccount = await AccountModel.Model.findOne({
      user: fromUserId
    });
    if (!fromUserAccount) {
      console.log("fromUserAccount is not found !");
      return null;
    }
    if (newOrder.categoryType === "examination") {
      if (!service_regs || service_regs.length === 0) {
        service_regs = [];
        healthSerInfo.services.forEach(service => {
          service_regs.push(service.service_id);
        });
      }
      let services = [...healthSerInfo.services];
      if (service_regs) {
        for (let i = services.length - 1; i >= 0; i--)
          if (
            services[i] &&
            service_regs.indexOf(services[i].service_id) == -1
          ) {
            services.splice(i, 1);
          }
      }
      if (services.length === 0) {
        console.log("service khong ton tai !");
        return null;
      }
      let diagnose = healthSerInfo.diagnose || healthSerInfo.title;
      let success = await CreateListParaclinicalTemp(
        historyId,
        toUserId,
        toUserProfile._id,
        services,
        newOrder,
        diagnose
      );
      if (success) {
        newOrder.paraclinicals = success.paraclinicals;
        services = success.services;
        newOrder = success.order;
      }
      let discount = 0,
        total = 0,
        origin_amount = 0;
      services.forEach(service => {
        origin_amount += service.normal_price;
        discount += service.discount || 0;
        total +=
          service.payment_price && typeof service.payment_price === "number"
            ? service.payment_price
            : service.normal_price;
      });
      newOrder.amount = origin_amount;
      newOrder.credit = origin_amount;
      newOrder.total_credit = total;
      newOrder.total_money = total;
      newOrder.discount = discount;
    }
    let newTempOrder = await OrderServiceTempModel.create(newOrder);
    return newTempOrder;
  } catch (error) {
    // throw new Error(error);
    console.log("lixi that bai", error);
    return null;
  }
};
