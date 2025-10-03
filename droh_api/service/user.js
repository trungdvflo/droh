/**
 * Created by Admin on 6/14/2017.
 */
var moment = require('moment');
var md5 = require("md5");
var UserModel = require('../models/user');
var ProfileModel = require('../models/profile');
var FireBaseModel = require('../models/firebase_token');
var ProvinceModel = require('../models/province');
var DistrictModel = require('../models/district');
var WardModel = require('../models/ward');
var AccountModel = require('../models/account');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var PushNotification = require('../helper/push_notification');
var ThirdPartyApi = require('../service/thirdparty_request');
var TokenSecurity = require("../helper/token_security");
var logModel = {
  funcName: '',
  fileName: 'user',
  type: 'service'
};
var logObj = '';
var UserService = {
  UpdateDeviceIDByID: function (id, device_id, callback) {
    logModel.funcName = 'UpdateDeviceIDByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call UpdateDeviceIDByID!!!', logObj);
    try {
      UserModel.GetOneByID(id, function (err, result) {
        if (err) {
          callback(null, null, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          callback(null, null, Error.GetError('U003', 'User id invalid'));
          return;
        }

        var userInfo = result[0];
        // Find By Device ID
        var condition = { device_id: device_id, _id: userInfo._id };
        Helper.ConsoleLog(condition);
        UserModel.GetAllByCondition(condition, function (err, result) {
          if (err) {
            callback(null, null, Error.GetError('002', 'problem with data'));
            return;
          }

          Helper.ConsoleLog(result.length);

          if (result.length > 0) {
            callback(null, {});
            return;
          }
          /*if(result.length > 0){
                        Helper.ConsoleLog(userInfo._id);
                        Helper.ConsoleLog(result[0]._id);
                        if(userInfo._id && result[0]._id && userInfo._id.toString() == result[0]._id.toString()){
                            callback(null,{});
                            return;
                        }
                        // Send noti to other user
                        FireBaseModel.FindOneByUser(userInfo._id,function (err,result) {
                            if (err){
                                return;
                            }

                            if(result.length == 0 ){

                                Helper.ConsoleLog("Tài khoản không có token firebase")
                                return
                            }

                            data = {
                                title : "Đăng xuất tài khoản",
                                body : "Tài khoản của bạn vừa đươc log out trên thiết bị khác."
                            }


                            if (notification_message.update_device_id){
                                data = notification_message.update_device_id
                                data.title = data.title
                                data.body = data.body
                            }


                            data.type = 15;
                            data.extra = null;
                            data.os = ""; // Not show noti with ios
                            PushNotification.SendNotification(data,result[0].token,function (err,result) {
                                if(err){
                                    Helper.ConsoleLog("Send Noti fail");
                                    return;
                                }

                                Helper.ConsoleLog(result);
                            })
                        })

                        UserModel.UpdateDeviceID(result[0]._id,"",function (err,result) {
                            if(err){
                                callback(null,null, Error.GetError("002", "problem with data"));
                                return;
                            }

                            // Update New Device ID for user
                            UserModel.UpdateDeviceID(userInfo._id,device_id,function (err,result) {
                                if(err){

                                    return;
                                }

                                callback(null,result);
                            })
                        })
                    }else {*/
          /*  if (!userInfo.device_id){
                            // Update New Device ID for user
                            UserModel.UpdateDeviceID(userInfo._id,device_id,function (err,result) {
                                if(err){
                                    callback(null,null,Error.GetError("002", "problem with data"));
                                    return;
                                }

                                callback(null,result);
                            })

                        }else{*/
          // Send noti to other user
          if (userInfo.device_id) {
            FireBaseModel.FindOneByUser(userInfo._id, function (err, result) {
              if (err) {
                return;
              }

              if (result.length == 0) {
                Helper.ConsoleLog('Tài khoản không có token firebase');
                return;
              }

              data = {
                title: 'Đăng xuất tài khoản',
                body: 'Tài khoản của bạn vừa đươc log out trên thiết bị khác.'
              };

              if (notification_message.update_device_id) {
                data = notification_message.update_device_id;
                data.title = data.title;
                data.body = data.body;
              }

              data.type = 15;
              data.extra = null;
              data.os = ''; // Not show noti with ios
              PushNotification.SendNotification(data, result[0].token, function (err, result) {
                if (err) {
                  Helper.ConsoleLog('Send Noti fail');
                  return;
                }

                Helper.ConsoleLog(result);
              });
            });
          }

          // Update New Device ID for user
          UserModel.UpdateDeviceID(userInfo._id, device_id, function (err, result) {
            if (err) {
              callback(null, null, Error.GetError('002', 'problem with data'));
              return;
            }

            callback(null, result);
          });
          // Update Created Device ID
          if (!userInfo.created_device_id) {
            UserModel.UpdateByOption({ _id: userInfo._id }, { created_device_id: device_id }, function (err, result) {
              if (err) {
                Helper.ConsoleLog(err);
                return;
              }

              Helper.ConsoleLog('Update Device ID');
            });
          }
          // }

          //}
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  UpdateDeviceIDByIDPromise: async (id, device_id) => {
    try {
      const findResult = await UserModel.GetOneByIDPromise(id);
      if (findResult.length == 0) {
        throw new Error('User id invalid');
      }
      const userInfo = findResult[0];
      const condition = { device_id, _id: userInfo._id };
      const userList = await UserModel.GetAllByConditionPromise(condition);
      if (userList.length > 0) {
        const finalResult = {};
        return finalResult;
      }
      if (userInfo.device_id) {
        const firebaseInfo = await FireBaseModel.FindOneByUserPromise(userInfo._id);
        if (firebaseInfo.length === 0) {
          throw new Error('Tài khoản không có token firebase');
        }
        let notiData = {
          title: 'Đăng xuất tài khoản',
          body: 'Tài khoản của bạn vừa đươc log out trên thiết bị khác.'
        };
        if (notification_message.update_device_id) {
          notiData = notification_message.update_device_id;
          notiData.title = notiData.title;
          notiData.body = notiData.body;
        }
        notiData.type = 15;
        notiData.extra = null;
        notiData.os = '';
        await PushNotification.SendNotificationWithPromise(notiData, firebaseInfo[0].token);
      }
      if (!userInfo.created_device_id) {
        await UserModel.UpdateByOptionPromise({ _id: userInfo._id }, { created_device_id: device_id });
      }
      return await UserModel.UpdateDeviceIDPromise(userInfo._id, device_id);
    } catch (error) {
      console.error(error);
      throw new Error(error.message);
    }
  },
  StatUserByDayMonthYear: function (type, day, month, year, callback) {
    logModel.funcName = 'StatUserByDayMonthYear';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call StatUserByDayMonthYear!!!', logObj);
    try {
      var condition = {};
      var currentDate = Helper.GetCurrentDate();
      var newDate = new Date().getDate();
      if (!type) {
        callback(null, null, Error.GetError('001', 'Request invalid format'));
        return;
      }

      var dateResult = Helper.FindDateFromToByType(type, day, month, year);
      if (!dateResult.status) {
        callback(null, null, Error.GetError('001', 'Request invalid format'));
        return;
      }

      Helper.ConsoleLog(dateResult);
      condition = {
        created_time: {
          $gt: dateResult.data.fromDate.toISOString(),
          $lt: dateResult.data.toDate.toISOString()
        }
      };

      Helper.ConsoleLog(JSON.stringify(condition));
      UserModel.ReportUserByOption(condition, function (err, result) {
        if (err) {
          callback(err);
          return;
        }

        callback(err, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  GetProvinceDistrictWard: function (province_id, district_id, ward_id, callback) {
    logModel.funcName = 'GetProvinceDistrictWard';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call GetProvinceDistrictWard!!!', logObj);
    try {
      if (!province_id) {
        province_id = -1;
      }

      if (!district_id) {
        district_id = -1;
      }

      if (!ward_id) {
        ward_id = -1;
      }

      var resData = {};

      ProvinceModel.FindOneByID(province_id, function (err, result) {
        if (err) {
          callback(err);
          return;
        }

        if (result.length > 0) {
          resData.province = result[0];
        }

        DistrictModel.FindOneByID(district_id, function (err, result) {
          if (err) {
            callback(err);
            return;
          }

          if (result.length > 0) {
            resData.district = result[0];
          }

          WardModel.FindOneByID(ward_id, function (err, result) {
            if (err) {
              callback(err);
              return;
            }

            if (result.length > 0) {
              resData.ward = result[0];
            }

            callback(null, resData);
          });
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },

  /**
   * Create new user and profile if not exists from dr.oh
   * @param {*} phone 
   * @param {*} patient_code 
   * @param {*} source 
   */
  CreateUserFromHis: async function (phone, patient_code, source = 'hong_duc') {
    try {
      if (!patient_code) return false;
      if (source != 'hong_duc') return false;
      let profile = await ProfileModel.Model.findOne({ 'his_profile.patient_code': patient_code, phone: phone });
      if (profile) return false;

      let resp = await SearchProfileInfo(patient_code);
      var data = resp.data;
      var user = false;
      if (!data.existed) {
        // Create User 
        if (data.name) {
          var info = Helper.ConvertNameToLastFrist(data.name);
          data.last_name = info.last_name.trim();
          data.first_name = info.first_name.trim();
        }
        var createUSer = {
          username: data.username,
          name: data.name,
          sex: data.sex == 'male' ? 1 : 2,
          birthday: new Date(moment(data.birthday, 'DD/MM/YYYY')),
          province: data.province,
          district: data.district,
          ward: data.ward,
          address: data.address,
          type: 3, // patient 
          status: 1,
          wait_regis: true,
          password: md5("123456")
        }
        user = await UserModel.Model.create(createUSer)
        var secret = user._id + (new Date).getTime() + createUSer.password;
        var token = TokenSecurity.GeneraToken(secret, user._id);
        var updated = await UserModel.Model.update({ _id: user._id }, {
          secret: secret,
          token: token
        });
        var account = await AccountModel.Model.create({
          user: user._id,
          balance: 0,
          pendingPayments: []
        })
      } else {
        //Exist update profile 
        user = await UserModel.Model.findOne({ username: data.username })
      }

      if (user)
        var updateProfile = await UpdateHisProfile(data, user._id)

      return true;
    } catch (ex) {
      console.log(ex)
    }
  }
};

async function SearchProfileInfo(patient_code) {
  try {
    var searHis = await ThirdPartyApi['hong_duc'].requestHisPromiseNoLogin('/api/patient_info/find4regist', { patient_code }, 'POST');
    if (!searHis.success) {
      throw new Error(searHis.error.message);
    }

    if (searHis.data.length == 0) {
      throw new Error("Mã bệnh nhân: " + params.patient_code + " danh sách profile his rỗng");
    }

    // var searHis = {
    //     "success": true,
    //     "error": {
    //         "code": 200,
    //         "message": "success"
    //     },
    //     "data": [
    //       {
    //           "person_id": 88138,
    //           "name": "TRẦN VĂN HOÁN",
    //           "gender": "male",
    //           "date_of_birth": "1969-01-01",
    //           "phone_number": "0904531309-0910239919",
    //           "address_id": 1109,
    //           "street": "112 Nguyễn Ảnh Thủ",
    //           "province_id": 701,
    //           "district_id": 70137,
    //           "ward_name": "Xã Thới Tam Thôn",
    //           "full_address": "112 Nguyễn Ảnh Thủ, Xã Thới Tam Thôn, Huyện Hóc Môn, Thành phố Hồ Chí Minh",
    //           "patient_code": "88138",
    //           "created_date": "2019-09-05T06:35:30.000Z",
    //           "last_exam": "2019-09-05T06:35:30.000Z"
    //       },
    //       {
    //           "person_id": 88163,
    //           "name": "TỐNG DO HOÀN",
    //           "gender": "female",
    //           "date_of_birth": "1939-01-01",
    //           "phone_number": "0903.766 020",
    //           "address_id": 461,
    //           "street": "31 Võ Trường Toản",
    //           "province_id": 701,
    //           "district_id": 70103,
    //           "ward_name": "Phường Thảo Điền",
    //           "full_address": "31 Võ Trường Toản, Phường Thảo Điền, Quận 2, Thành phố Hồ Chí Minh",
    //           "patient_code": "88163",
    //           "created_date": "2019-09-05T06:45:34.000Z",
    //           "last_exam": "2019-09-05T06:45:34.000Z"
    //       },
    //     ]
    // }

    let data = searHis.data;

    let user = data[0];


    let arrPhone = user.phone_number.split(/\D+/gi)
    
    if (arrPhone.length > 0 && Helper.ValidPhone(arrPhone[0])) {
      user.phone_number = arrPhone[0]
    } 
      
    user.phone_number = user.phone_number.replace(/\D/g, '');

    console.log("[...user.phone_number] ======== ", user.phone_number);

    var userDroh = await UserModel.Model.findOne({ username: user.phone_number }, { _id: 1 })

    if (user.date_of_birth) {
      var arrDate = user.date_of_birth.split('-')
      if (arrDate.length > 1 && arrDate[1] == '00') {
        user.date_of_birth = `${arrDate[0]}-01-01`;
      }
    }
    let resp = {
      name: user.name || "",
      sex: user.gender || "",
      birthday: moment(user.date_of_birth, 'YYYY-MM-DD').format('DD/MM/YYYY'),
    }

    var province = await ProvinceModel.FindProvinceWithHDId(user.province_id)
    var district = await DistrictModel.FindDistrictWithHDId(user.district_id)

    province = province.length > 0 ? province[0] : null;
    district = district.length > 0 ? district[0] : null;

    if (!district) {
      district = await DistrictModel.FindOneByIdWithPromise(99999);
    }

    let disId = district ? (district.district_id ? district.district_id : null) : null;
    console.log(user)
    if (!user.ward_name || user.ward_name == "") {
      disId = 99999
    }
    var ward = await WardModel.FindWihtNameAndDistrict(disId, user.ward_name);
    // console.log("test ward", ward)
    ward = ward.length > 0 ? JSON.parse(JSON.stringify(ward[0])) : null;

    resp.existed = false;
    // console.log()
    if (userDroh)
      resp.existed = true
    resp.province = province ? JSON.parse(JSON.stringify(province)) : null;
    resp.district = district ? JSON.parse(JSON.stringify(district)) : null;
    resp.ward = ward;
    resp.address = user.street || "";
    resp.patient_code = user.patient_code;
    resp.username = user.phone_number;
    resp.profiles = []
    for (let j = 0; j < data.length; j++) {
      let i = data[j];
      let pro = await ProvinceModel.FindProvinceWithHDId(i.province_id)
      let dis = await DistrictModel.FindDistrictWithHDId(i.district_id)
      if (!dis) {
        dis = await DistrictModel.FindOneByIdWithPromise(99999);
      }

      pro = pro.length > 0 ? pro[0] : null;
      dis = dis.length > 0 ? dis[0] : null;
      let districtId = dis ? (dis.district_id ? dis.district_id : null) : null;
      if (!i.ward_name || i.ward_name == "") {
        districtId = 99999
      }
      let wad = await WardModel.FindWihtNameAndDistrict(districtId, i.ward_name);
      wad = wad.length > 0 ? wad[0] : null;
      resp.profiles.push({
        name: i.name,
        sex: i.gender,
        birthday: moment(i.date_of_birth, 'YYYY-MM-DD').format('DD/MM/YYYY'),
        province: pro ? JSON.parse(JSON.stringify(pro)) : null,
        district: dis ? JSON.parse(JSON.stringify(dis)) : null,
        ward: wad,
        address: i.street,
        patient_code: i.patient_code,
        phone: i.phone_number
      })
    }

    return {
      result: true,
      data: resp
    }


  } catch (ex) {
    throw new Error(ex);
  }
}

async function UpdateOwnerProfile(data, userId) {
  try {
    console.log("data UpdateOwnerProfile", data)
    var user = await UserModel.Model.findOne({ _id: userId })

    var userUpdate = {
      name: data.name,
      sex: data.sex == 'male' ? 1 : 2,
      email: "",
      birthday: new Date(moment(data.birthday, 'DD/MM/YYYY')),
      province: data.province,
      district: data.district,
      ward: data.ward || {},
      address: data.address

    }


    if (data.name) {
      name = data.name;
      var arrName = name.split(" ");
      if (arrName.length > 1) {
        var lastAndMidleName = "";
        var i = 0;
        var symbol = "";
        while (i <= arrName.length - 2) {
          lastAndMidleName += symbol + arrName[i];
          symbol = " ";
          i++;
        }
        userUpdate.last_name = lastAndMidleName;
        userUpdate.first_name = arrName[arrName.length - 1];
      }
    }

    //console.log('created data ', userUpdate)

    var updated = await UserModel.Model.update({
      _id: user._id
    }, {
      $set: userUpdate
    })

    var profile = await ProfileModel.Model.findOne({
      user: user._id,
      relationship: 'owner'
    })

    var owner_patient_code = false;
    if (!profile) {
      // Update owner
      var createdProfile = {
        user: user._id,
        relationship: "owner",
        name: data.name,
        sex: data.sex,
        birthday: new Date(moment(data.birthday, 'DD/MM/YYYY')),
        last_name: userUpdate.last_name,
        first_name: userUpdate.first_name,
        location: {
          province: userUpdate.province,
          district: userUpdate.district,
          address: userUpdate.address,
          ward: userUpdate.ward || {}
        },
        phone: user.username,
        phones: [user.username],
        names: [data.name],
        his_profile: {
          patient_code: data.patient_code
        }
      }
      owner_patient_code = data.patient_code;
      console.log('createdProfile ', createdProfile)

      await ProfileModel.Model.create(createdProfile);
    }

    if (data.profiles.length > 1) {
      for (let i = 0; i < data.profiles.length; i++) {
        let item = data.profiles[i];
        if (owner_patient_code && owner_patient_code == item.patient_code) {
          continue;
        }

        let profile = {
          location: {
            province: item.province,
            district: item.district,
            ward: item.ward || {},
            address: item.address
          }
        }
        let name = item.name;
        let arrName = name.split(" ");
        if (arrName.length > 1) {
          let lastAndMidleName = "";
          let j = 0;
          var symbol = "";
          while (j <= arrName.length - 2) {
            lastAndMidleName += symbol + arrName[j];
            symbol = " ";
            j++;
          }
          profile.last_name = lastAndMidleName;
          profile.first_name = arrName[arrName.length - 1];
        }

        let createdProfileOther = {
          user: user._id,
          relationship: "other",
          name: item.name,
          last_name: profile.last_name,
          first_name: profile.first_name,
          sex: item.sex,
          birthday: new Date(moment(item.birthday, 'DD/MM/YYYY')),
          location: profile.location,
          phone: item.username,
          phones: [item.username],
          names: [item.name],
          his_profile: {
            patient_code: item.patient_code
          }
        }

        console.log("createdProfileOther ============== ");
        LogDebug.info(createdProfileOther);

        //---------- Check Profile -----------
        let checkProfile = await ProfileModel.Model.findOne({ user: user._id, 'his_profile.patient_code': item.patient_code });
        if (checkProfile) continue;
        //------------------------------------

        await ProfileModel.Model.create(createdProfileOther);
      }

    }

  } catch (ex) {
    throw new Error(ex)
  }
}

async function UpdateHisProfile(data, userId) {
  try {
    console.log("data UpdateHisProfile", data)
    var user = await UserModel.Model.findOne({ _id: userId })

    var userUpdate = {
      name: data.name,
      sex: data.sex == 'male' ? 1 : 2,
      email: "",
      birthday: new Date(moment(data.birthday, 'DD/MM/YYYY')),
      province: data.province,
      district: data.district,
      ward: data.ward || {},
      address: data.address

    }


    if (data.name) {
      name = data.name;
      var arrName = name.split(" ");
      if (arrName.length > 1) {
        var lastAndMidleName = "";
        var i = 0;
        var symbol = "";
        while (i <= arrName.length - 2) {
          lastAndMidleName += symbol + arrName[i];
          symbol = " ";
          i++;
        }
        userUpdate.last_name = lastAndMidleName;
        userUpdate.first_name = arrName[arrName.length - 1];
      }
    }

    //console.log('created data ', userUpdate)

    var profile = await ProfileModel.Model.findOne({
      user: user._id,
      relationship: 'owner'
    })
    console.log("RESULT profile=========", profile);

    var createdProfile = {
      user: user._id,
      relationship: !profile ? "owner" : 'other',
      name: data.name,
      sex: data.sex,
      birthday: new Date(moment(data.birthday, 'DD/MM/YYYY')),
      last_name: userUpdate.last_name,
      first_name: userUpdate.first_name,
      location: {
        province: userUpdate.province,
        district: userUpdate.district,
        address: userUpdate.address,
        ward: userUpdate.ward || {}
      },
      phone: user.username,
      phones: [user.username],
      names: [data.name],
      his_profile: {
        patient_code: data.patient_code
      }
    }
    //----- Check same profile ----
    let same_profile = await ProfileModel.Model.findOne({
      user: user._id,
      first_name: createdProfile.first_name,
      last_name: createdProfile.last_name,
      relationship: createdProfile.relationship,
      sex: createdProfile.sex,
      birthday: createdProfile.birthday,
      deleted: { $ne: true },
      active: true
    });

    if (same_profile) {
      if (same_profile.his_profile.patient_code) return false;
      return await ProfileModel.Model.updateOne({ _id: same_profile._id }, { 'his_profile.patient_code': data.patient_code });
    }
    //-----------------------------

    let result = await ProfileModel.Model.create(createdProfile);
    console.log("RESULT =========", result);
    return result;
  } catch (ex) {
    throw new Error(ex)
  }
}

module.exports = UserService;
