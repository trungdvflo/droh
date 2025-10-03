var paraclinicalModel = require("../../models/paraclinical");
var Helper = require("../../helper/helper");
var ErrUtil = require("../../error_code");
var profileModel = require("../../models/profile");
var userModel = require("../../models/user");
const moment = require("moment");
const provinceModel = require("../../models/province");
const districtModel = require("../../models/district");
const wardModel = require("../../models/ward");
const {
  ChangeNewNumber,
  ConvertNameToLastFrist
} = require("../../helper/helper");
const { GeneraToken } = require("../../helper/token_security");
const AccountModel = require("../../models/account");
const Config = require("../../config/config.json");
const request = require("request");
const FirebaseService = require("../../service/firebase");
const PushNotification = require("../../helper/push_notification");
const ScheduleConst = require("../schedule.const");
const SmsService = require("../../service/sms");

module.exports = {
  Create: async (req, res, next) => {
    try {
      // {
      //     "one_health_msg" : {
      //       "patient" : {
      //         "patient_code": "812381", // patient code of his
      //         "phone" : "0904531347",
      //         "name" : "Minh Phu",
      //         "sex": "male",
      //         "birthday" : "2018-06-21 04:05:24.175Z", // Format 2018-06-21 04:05:24.175Z or 21/01/1991
      //         "province" : "701",
      //         "district" : "70101",
      //         "ward" : "70112",
      //         "address" : "1 Quang Trung",
      //       },
      //       "service" : {
      //         "service_id" : 32311,
      //         "code" : "12321",
      //         "vi_name" : "AFP"
      //       },
      //       "status" : "done",
      //       "pac_result" : {
      //         "ris_data" : {
      //           "conclusion" : "Kham AFP",
      //           "comment" : "Chi số không tốt",
      //           "description" : "Làm xét nghiệm AFP",
      //           "report" : "/report/123123"
      //         },
      //         "pac_data" : {
      //           "conclusion" : "Kham AFP",
      //           "comment" : "Chi số không tốt",
      //           "description" : "Làm xét nghiệm AFP",
      //           "report" : "/report/123123",
      //           "images" : [
      //             "/pac/images/1.png",
      //             "/pac/images/2.png"
      //           ]
      //         }
      //       }
      //     }
      //   }

      // case 1 not have user
      // case 2 exsit use send patient code
      req.source = req.source || "ung_buou";
      // var req = req.query || {};
      const data = req.body.one_health_msg;
      let onlyYear = false;
      console.log("data create para =", data);
      if (
        !data ||
        !data.patient ||
        (!data.patient.phone && !data.patient.patient_code)
      ) {
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR("InvalidFormat", "en")
        );
      }

      if (data.patient.birthday && data.patient.birthday.length == 4) {
        if (data.patient.birthday.length == 4) {
          onlyYear = true;
          data.patient.birthday = new Date(
            moment(data.patient.birthday, "YYYY")
          );
        } else data.patient.birthday.length == 10;
        data.patient.birthday = new Date(
          moment(data.patient.birthday, "DD/MM/YYYY")
        );
      }

      const { phone } = data.patient;
      let userIsExisted = await userModel.Model.findOne({ username: phone });
      let patientId = userIsExisted ? userIsExisted._id : null;
      var profile = null;
      if (!userIsExisted) {
        let userIsExisted = await CreateUserNoPassword({
          ...data.patient,
          source: req.source
        });
        patientId = userIsExisted._id;
        profile = await profileModel.Model.findOne({
          user: userIsExisted._id,
          active: true,
          deleted: { $ne: true },
          relationship: "owner"
        });
      }
      if (data.patient.patient_code === "") {
        return Helper.successHandler(
          res,
          false,
          500,
          {},
          ErrUtil.GetERR("PatientCodeInvalid", "en")
        );
      }

      if (!profile) {
        var cond = {};
        cond[req.source + ".patient_code"] = data.patient.patient_code;
        console.log("condition:", cond);
        profile = await profileModel.Model.findOne(cond);
        console.log("source ,profile", req.source, profile);
        if (!profile) {
          // Not found Create new Profile
          let newProfile = {
            user: userIsExisted._id,
            sex: data.patient.sex,
            birthday: new Date(data.patient.birthday),
            name: data.patient.name,
            location: {
              address: data.patient.address
            },
            phone: data.patient.phone
          };

          var location = await GetLocation(
            req.source,
            data.patient.province,
            data.patient.district,
            data.patient.ward
          );
          newProfile.location.province = location.province;
          newProfile.location.district = location.district;
          newProfile.location.ward = location.ward;

          if (req.source == "hong_duc")
            newProfile.his_profile.patient_code = data.patient.patient_code;
          else {
            if (!newProfile[req.source])
              newProfile[req.source] = {}
            newProfile[req.source].patient_code = data.patient.patient_code;
          }
          profile = await profileModel.Model.create(newProfile);
        } else {
          var dataUpdate = {};
          if (data.patient.name) {
            dataUpdate.name = data.patient.name;
            dataUpdate.sex = data.patient.sex;
            var nameInfo = ConvertNameToLastFrist(data.patient.name);
            dataUpdate.last_name = nameInfo.last_name;
            dataUpdate.first_name = nameInfo.first_name;
            if (!onlyYear) dataUpdate.birthday = data.patient.birthday;
            var location = await GetLocation(
              req.source,
              data.patient.province,
              data.patient.district,
              data.patient.ward
            );
            // /console.log("location ==",location);
            if (location) {
              dataUpdate.location = {};
              dataUpdate.location.province = location.province;
              dataUpdate.location.district = location.district;
              dataUpdate.location.ward = location.ward;
              dataUpdate.location.address = data.patient.address;
            }
          }

          console.log("dataUpdate =", dataUpdate);
          var profile = await profileModel.Model.findOneAndUpdate(
            { _id: profile._id },
            { $set: dataUpdate },
            { new: true }
          );
        }
      }

     
      let newParaclinical = {
        profile: profile._id,
        patient: patientId,
        services: [data.service]
      };

      if (req.source == "hong_duc") {
        newParaclinical.source == 'hong_duc'
      }else if (req.source == "ung_buou"){
        newParaclinical.source == 'ung_buou'
      }

      if (data.status == "done") {
        (newParaclinical.paraclinical_status = "done"),
          (newParaclinical.status = 5);
      }

      let createdParaclinical = await paraclinicalModel.Model.create(
        newParaclinical
      );

      var dataResp = {
        profile: {
          name: profile.name
            ? profile.name
            : profile.last_name + " " + profile.first_name,
          birthday: moment(profile.birthday).format("DD/MM/YYYY"),
          sex: profile.sex,
          province: profile.location.province.vi_name,
          district: profile.location.district.vi_name,
          ward: profile.location.ward.vi_name,
          address: profile.location.address
        },
        status: createdParaclinical.paraclinical_status,
        service: {
          service_id: createdParaclinical.services[0].service_id,
          code: createdParaclinical.services[0].code,
          vi_name: createdParaclinical.services[0].vi_name
        },
        code: createdParaclinical.code
      };

      if (req.source == "hong_duc") {
        dataResp.profile.patient_code = profile.his_profile
          ? profile.his_profile.patient_code
          : "";
      } else {
        dataResp.profile.patient_code = profile[req.source]
          ? profile[req.source].patient_code
          : "";
      }

      Helper.successHandler(res, true, 200, dataResp);
      // Send SMS
      var content = ScheduleConst.SMS.Paraclinical.DONE;
      content = content.replace(
        "@Detail@",
        `Da co ket qua ${
        newParaclinical.services[0].vi_name
        }. vui long dem ma benh nhan ${
        dataResp.profile.patient_code
        } den benh vien phong thuc hien de nhan ket qua.`
      );
      var phoneSMS =
        profile && profile.phone ? profile.phone : userIsExisted.username;
      // var smsResult = await SmsService.SendSMS(phoneSMS, content);
      // Send Not
      let dataNoti = {
        title: "Kết quả cận lâm sàng.",
        body:
          "Đã có kết quả cận lâm sàn @serviceName@ vui lòng đến bệnh viện phòng thực hiện để nhận kết qủa."
      };

      dataNoti.body = dataNoti.body.replace(
        "@serviceName@",
        newParaclinical.services[0].vi_name
      );
      console.log("=========> HERE", createdParaclinical);
      dataNoti.type = 16;
      dataNoti.extra = { paraclinical: { id: createdParaclinical._id } };
      if (createdParaclinical.patient) {
        dataNoti.extra.patient = {
          id: createdParaclinical.patient
        };
      }
      Helper.ConsoleLog(JSON.stringify(dataNoti));
      if (createdParaclinical.patient)
        return FirebaseService.SendNotiByUserID(
          createdParaclinical.patient,
          dataNoti,
          function (err, result) {
            if (err) {
              Helper.ConsoleLog(err);
              return;
            }

            return PushNotification.SendNotification(
              dataNoti,
              result[0].token,
              function (err, result) {
                if (err) {
                  Helper.ConsoleLog(err);
                  logger.error(err, logObj);
                  return;
                }

                Helper.ConsoleLog("send noti");
              }
            );
          }
        );
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(
        res,
        false,
        500,
        ErrUtil.GetERR("ProblemData", "en")
      );
    }
  }
};

function NotiUseAPP(token) {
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
    function (err, response, body) {
      if (err) {
        console.log(err);
        return;
      }

      console.log(body);
    }
  );
}

const getProvince = provinceId => {
  return new Promise((resolve, reject) => {
    return provinceModel.GetAll((err, provinceList) => {
      if (err) {
        return resolve(null);
      }
      let targetProvince = null;
      provinceList.forEach(prov => {
        if (parseInt(provinceId) === prov.province_id) {
          targetProvince = prov;
        }
      });
      return resolve(targetProvince);
    });
  });
};

const getDistrictByProvince = (provinceId, districtId) => {
  return new Promise((resolve, reject) => {
    return districtModel.FindByProvince(provinceId, (err, districtList) => {
      if (err) {
        return resolve(null);
      }
      let targetDistrict = null;
      districtList.forEach(dis => {
        if (parseInt(districtId) === dis.district_id) {
          targetDistrict = dis;
        }
      });
      return resolve(targetDistrict);
    });
  });
};

const getWardByDistrict = (districtId, wardId) => {
  return new Promise((resolve, reject) => {
    return wardModel.FindByDistrict(districtId, (err, wardList) => {
      if (err) {
        return resolve(null);
      }
      let targetWard = null;
      wardList.forEach(ward => {
        if (parseInt(wardId) === ward.ward_id) {
          targetWard = ward;
        }
      });
      return resolve(targetWard);
    });
  });
};


const CreateUserNoPassword = async patientData => {
  try {
    if (!patientData) return false;
    let data = { ...patientData };
    var newphone = ChangeNewNumber(data.phone);
    var cond = {
      username: data.phone
    };

    if (newphone != data.username)
      cond = {
        $or: [{ username: data.username }, { username: newphone }]
      };
    var existed = await userModel.Model.findOne(cond);

    if (existed) return false;
    data.status = 1;
    if (!data.type) data.type = 3; // Patient
    data.wait_regis = true;
    if (data.name) {
      var info = ConvertNameToLastFrist(data.name);
      data.last_name = info.last_name.trim();
      data.first_name = info.first_name.trim();
    }

    if (patientData.source == 'hong_duc'){
      let provinceDetect = await getProvince(data.province);
      if (!provinceDetect) {
        console.log("Province not found !");
        return false;
      }
      data.province = provinceDetect;
      let districtDetect = await getDistrictByProvince(
        provinceDetect.province_id,
        data.district
      );
      if (!districtDetect) {
        console.log("District not found !");
        return false;
      }
      data.district = districtDetect;
      let wardDetect = await getWardByDistrict(
        districtDetect.district_id,
        data.ward
      );
    }else if (patientData.source == 'ung_buou'){
      let provinceDetect = await getProvinceUB(data.province);
      if (!provinceDetect) {
        console.log("Province not found !");
        return false;
      }
      data.province = provinceDetect;
      let districtDetect = await getDistrictUB(
        data.district
      );
      if (!districtDetect) {
        console.log("District not found !");
        return false;
      }
      data.district = districtDetect;
      let wardDetect = await getWardUB(
        data.ward
      );
    }
 
    // Check Paraclinical Location
    if (!wardDetect) {
      console.log("Ward not found !");
      return false;
    }
    data.ward = wardDetect;
    data.username2 = newphone;
    var createUser = await userModel.Model.create({
      ...data,
      username: data.phone,
      sex: data.sex === "male" ? 1 : 2
    });
    if (!createUser) return false;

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

    let newProfile = {
      user: createUser._id,
      sex: data.sex,
      birthday: new Date(data.birthday),
      first_name: createUser.first_name,
      last_name: createUser.last_name,
      location: {
        province: createUser.province,
        district: createUser.district,
        ward: createUser.ward,
        address: createUser.address
      },
      phone: createUser.phone,
      name: createUser.name,
      [data.source]: {
        patient_code: data.patient_code,
        phone: data.phone,
        birthday: new Date(data.birthday),
        sex: data.sex,
        name: data.name
      }
    };
    let createdProfile = await profileModel.Model.create(newProfile);
    NotiUseAPP(token);
    return createUser;
  } catch (ex) {
    console.error(ex);
    return false;
  }
};

async function GetLocation(source, province, district, ward) {
  var location = {};
  if (source == "hong_duc") {
    let provinceDetect = await getProvince(province);
    location.province = provinceDetect;
    let districtDetect = await getDistrictByProvince(
      provinceDetect.province_id,
      district
    );
    location.district = districtDetect;
    let wardDetect = await getWardByDistrict(districtDetect.district_id, ward);
    location.ward = wardDetect;
  } else if (source == "ung_buou") {
    let provinceDetect = await getProvinceUB(province);
    location.province = provinceDetect;
    let districtDetect = await getDistrictUB(
      district
    );
    location.district = districtDetect;
    let wardDetect = await getWardUB(ward);
    location.ward = wardDetect;
  }
  return location;
}

function getProvinceUB(provinceId) {
  return new Promise(async (resolve, reject) => {
    try {
      let targetProvince = await provinceModel.FindProvinceWithUBId(provinceId)
      if (targetProvince && targetProvince.length > 0)
        targetProvince = targetProvince[0];
      resolve(targetProvince);
    } catch (ex) {
      console.error(ex);
      reject(ex);
    }
  });
}

function getDistrictUB(districtId) {
  return new Promise(async (resolve, reject) => {
    try {
      let targetlocation = await districtModel.FindDistrictWithUBId(districtId)
      if (targetlocation && targetlocation.length > 0)
        targetlocation = targetlocation[0];
      resolve(targetlocation);
    } catch (ex) {
      console.error(ex);
      reject(ex);
    }
  });
}

function getWardUB(wardId) {
  return new Promise(async (resolve, reject) => {
    try {
      let targetlocation = await wardModel.FindWardWithUBId(wardId)
      if (targetlocation && targetlocation.length > 0)
        targetlocation = targetlocation[0];
      resolve(targetlocation);
    } catch (ex) {
      console.error(ex);
      reject(ex);
    }
  });
}


