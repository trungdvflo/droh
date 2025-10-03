/**
 * Created by Admin on 3/14/2017.
 */
var moment = require('moment');
var request = require('request');
var Helper = require('../helper/helper');
var SoapHelper = require('../helper/soap');
var PushNotification = require('../helper/push_notification');
var CustomError = require('../helper/error');
var OnlineDetectModel = require('../models/online_detect');
var listPhoneConvert = require('../convert_phone_number');
// Model
var UserModel = require('../models/user');
var VerifyModel = require('../models/verify_code');
var AccountModel = require('../models/account');
var ImageModel = require('../models/image');
var FireBaseTokenModel = require('../models/firebase_token');
var ProfileModel = require('../models/profile');
// Service
var SMSService = require('../service/sms');
var UserService = require('../service/user');
var SpecialityService = require('../service/speciality');
var ParaclinicalService = require('../service/paraclinical');
var logger = require('../helper/logger');
var randomstring = require('randomstring');
var TokenSecurity = require('../helper/token_security');
var ProfileService = require('../service/profile.service');
var Config = require('../config/config.json');
var Const = require('../contants');
var logControllerUser = {
  funcName: '',
  fileName: 'user',
  type: 'Controller'
};
var Validator = require('../helper/validator');
var logObj = '';
var nconf = require('nconf');

const applyVoucherFitness = require('../promotion_module/fitness/fitnessData');
nconf
  .argv()
  .env()
  .file({
    file: appRoot + '/config/config.json'
  });

// Function
var NotiUseAPP = function(token) {
  var pathRegister = '/api/contact/register';
  var fullRegisterURL = Config.social_api_server + pathRegister;
  request(
    {
      method: 'GET',
      url: fullRegisterURL,
      headers: {
        oh_token: token
      },
      timeout: 30000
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

var NotiUseAPPPromise = function(token) {
  const pathRegister = '/api/contact/register';
  const fullRegisterURL = Config.social_api_server + pathRegister;
  return new Promise((resolve, reject) => {
    return request(
      {
        method: 'GET',
        url: fullRegisterURL,
        headers: {
          oh_token: token
        },
        timeout: 30000
      },
      function(err, response, body) {
        if (err) {
          return reject(err);
        }
        resolve(body);
      }
    );
  });
};

var users = {
  GetAll: function(req, res) {
    try {
      var options = {};
      var page = req.query.page;
      var user_type = req.query.user_type;

      if (page) {
        options.page = page;
      }

      if (user_type) {
        options.user_type = user_type;
      }
      logControllerUser.funcName = 'getAll';
      logObj = Helper.NewObjLogType(logControllerUser);
      logger.info('call get all!!!', logObj);
      Helper.ConsoleLog('getAll - User Controller', req.headers, req.body);
      UserModel.GetAlL(function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      }, options);
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('getAll', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  FindOneByID: function(req, res) {
    //Get ID from param
    try {
      logControllerUser.funcName = 'findOneByID';
      logObj = Helper.NewObjLogType(logControllerUser);
      logger.info('call findOneByID!!!', logObj);
      Helper.ConsoleLog('findOneByID - User Controller', req.headers, req.body);
      var id = req.params.id;
      var showPassword = req.query.showPassword;
      var options = {};
      if (showPassword) {
        options.showPassword = showPassword;
      }
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('004', 'ID invalid'));
        return;
      }
      UserModel.FindOneByID(
        id,
        function(err, result) {
          //UserModel.GetOneByID(id,function (err,result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          result = JSON.parse(JSON.stringify(result));
          if (result.length > 0 && result[0].status != 2) delete result[0].type;
          Helper.ResponseFormat(res, true, result, {}, true);
        },
        options
      );
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('findOneByID', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  Create: function(req, res) {
    try {
      logControllerUser.funcName = 'create';
      logObj = Helper.NewObjLogType(logControllerUser);
      logger.info('call create!!!', logObj);
      Helper.ConsoleLog('create - User Controller', req.headers, req.body);
      var body = Helper.RequestFormatBody(req);
      var newUser = body.one_health_msg.user;
      var type = req.query.type;
      if (newUser) {
        if (type) {
          newUser.type = type;
        }
        Helper.ConsoleLog(newUser);
        if (newUser.type != 1) {
          newUser.birthday = new Date(newUser.birthday);
        }
        newUser.status = req.query.status || 1;
        newUser.created_time = Helper.GetCurrentDate();
        newUser.modified_time = Helper.GetCurrentDate();
        if (!newUser.type) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
          return;
        }

        UserModel.Create(newUser, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
        });
      } else {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('004', 'param or info req invalid'));
        return;
      }
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('create', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  UpdateByID: async function(req, res) {
    try {
      logControllerUser.funcName = 'updateByID';
      logObj = Helper.NewObjLogType(logControllerUser);
      logger.info('call updateByID!!!', logObj);
      //Get ID from param
      //Helper.ConsoleLog("updateByID - User Controller", req.headers, req.body);
      var headers = req.headers;
      var id = req.params.id;
      var body = Helper.RequestFormatBody(req);
      var updateUser = body.one_health_msg.user;

      if (!Validator.isMongoID(id)) {
        Helper.RequestFormatBody(res, false, {}, CustomError.GetError('004', 'ID invalid'));
        return;
      }

      if (updateUser.name) {
        var arrName = updateUser.name.split(' ');
        if (arrName.length > 1) {
          updateUser.first_name = arrName[arrName.length - 1];

          var lastAndMidleName = '';
          var i = 0;
          var symbol = '';
          while (i <= arrName.length - 2) {
            lastAndMidleName += symbol + arrName[i];
            symbol = ' ';
            i++;
          }

          updateUser.last_name = lastAndMidleName;
          updateUser.vi_fullname = updateUser.en_fullname = updateUser.name;
          delete updateUser.name;
        }
      }

      console.log('updateUser ==', updateUser);
      var validUser = Validator.isUserValid(updateUser);
      if (!validUser.status) {
        Helper.RequestFormatBody(res, false, {}, validUser.error());
        return;
      }
      // Check upload image
      if (updateUser.avatar) {
        ImageModel.FindOneByID(updateUser.avatar.id, async function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('I002', 'image is not existed'));
            return;
          }

          updateUser.avatar.url = result[0].url;
          updateUser.avatar.type = result[0].type;

          //UserModel.UpdateByID(id,updateUser,function (err,result) {
          if (updateUser.province && updateUser.province == -1) {
            updateUser.province = undefined;
          }

          if (updateUser.district && updateUser.district == -1) {
            updateUser.district = undefined;
          }

          if (updateUser.ward && updateUser.ward == -1) {
            updateUser.ward = undefined;
          }
          if (updateUser.province || updateUser.district || updateUser.ward) {
            UserService.GetProvinceDistrictWard(updateUser.province, updateUser.district, updateUser.ward, function(
              err,
              result
            ) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                return;
              }

              if (result.province) {
                updateUser.province = result.province;
              }

              if (result.district) {
                updateUser.district = result.district;
              }

              if (result.ward) {
                updateUser.ward = result.ward;
              }

              UserModel.FindOneAndUpdate(id, updateUser, async function(err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                  return;
                }

                Helper.ResponseFormat(res, true, result);
                // Update social profile
                var body = {
                  one_health_msg: {}
                };

                var headers = {
                  oh_token: result.token
                };

                var url = nconf.get('social_url') || 'http://dev-mobile.onehealth.vn:8000';
                url += '/api/profile/update';
                request(
                  {
                    method: 'PUT',
                    url: url,
                    headers: headers,
                    body: body,
                    json: true
                  },
                  function(err, response, body) {
                    if (err) {
                      Helper.ConsoleLog(err);
                      logger.error(err, logObj);
                      return;
                    }

                    if (response && response.statusCode && response.statusCode == 200) {
                      if (body.result == 'true') {
                        Helper.ConsoleLog('Update Social Success!!!');
                        logger.info('Update Social Success!!!');
                      } else {
                        Helper.ConsoleLog('Update Social Fail!!!');
                        logger.info('Update Social Fail!!!');
                      }
                    } else {
                      Helper.ConsoleLog('Update Social Fail!!!');
                      logger.info('Update Social Fail!!!');
                    }
                  }
                );

                await UpdateProfileForUserUpdate(result);
              });
            });
          } else {
            UserModel.FindOneAndUpdate(id, updateUser, async function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                return;
              }

              Helper.ResponseFormat(res, true, result);
              // Update social profile
              var body = {
                one_health_msg: {}
              };

              var headers = {
                oh_token: result.token
              };

              var url = nconf.get('social_url') || 'http://dev-mobile.onehealth.vn:8000';
              url += '/api/profile/update';
              request(
                {
                  method: 'PUT',
                  url: url,
                  headers: headers,
                  body: body,
                  json: true
                },
                function(err, response, body) {
                  if (err) {
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                  }

                  if (response && response.statusCode && response.statusCode == 200) {
                    if (body.result == 'true') {
                      Helper.ConsoleLog('Update Social Success!!!');
                      logger.info('Update Social Success!!!');
                    } else {
                      Helper.ConsoleLog('Update Social Fail!!!');
                      logger.info('Update Social Fail!!!');
                    }
                  } else {
                    Helper.ConsoleLog('Update Social Fail!!!');
                    logger.info('Update Social Fail!!!');
                  }
                }
              );

              await UpdateProfileForUserUpdate(result);
            });
          }
        });
      } else {
        if (updateUser.province || updateUser.district || updateUser.ward) {
          UserService.GetProvinceDistrictWard(updateUser.province, updateUser.district, updateUser.ward, function(
            err,
            result
          ) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
              return;
            }

            if (result.province) {
              updateUser.province = result.province;
            }

            if (result.district) {
              updateUser.district = result.district;
            }

            if (result.ward) {
              updateUser.ward = result.ward;
            }
            UserModel.FindOneAndUpdate(id, updateUser, async function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                return;
              }

              Helper.ResponseFormat(res, true, result);
              // Update social profile
              var body = {
                one_health_msg: {}
              };

              var headers = {
                oh_token: result.token
              };

              var url = nconf.get('social_url') || 'http://dev-mobile.onehealth.vn:8000';
              url += '/api/profile/update';
              request(
                {
                  method: 'PUT',
                  url: url,
                  headers: headers,
                  body: body,
                  json: true
                },
                function(err, response, body) {
                  if (err) {
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                  }

                  if (response && response.statusCode && response.statusCode == 200) {
                    if (body.result == 'true') {
                      Helper.ConsoleLog('Update Social Success!!!');
                      logger.info('Update Social Success!!!');
                    } else {
                      Helper.ConsoleLog('Update Social Fail!!!');
                      logger.info('Update Social Fail!!!');
                    }
                  } else {
                    Helper.ConsoleLog('Update Social Fail!!!');
                    logger.info('Update Social Fail!!!');
                  }
                }
              );
              await UpdateProfileForUserUpdate(result);
              // Update Profile
              // var profile = await ProfileModel.Model.findOne({
              //   user: result._id,
              //   relationship: "owner",
              //   deleted: {
              //     $ne: true
              //   }
              // });
              // console.log("profile exsited == ", profile);
              // if (!profile) {
              //   var newProfile = {
              //     user: result._id,
              //     first_name: result.first_name,
              //     last_name: result.last_name,
              //     names: [result.last_name + " " + result.first_name],
              //     name: result.last_name + " " + result.first_name,
              //     birthday: result.birthday,
              //     phone: result.username,
              //     phones: [result.username],
              //     relationship: "owner",
              //     sex: result.sex == 1 ? "male" : "female",
              //     location: {
              //       province: result.province,
              //       district: result.district,
              //       ward: result.ward,
              //       address: result.address
              //     }
              //   };

              //   if (updateUser.his_profile) {
              //     newProfile.his_profile = updateUser.his_profile;
              //   }

              //   if (updateUser.identity_num) {
              //     newProfile.identity_num = updateUser.identity_num;
              //   }

              //   var created = await ProfileModel.Model.create(newProfile);
              //   console.log("create profile == ", created);
              // } else {
              //   var updateProfile = {
              //     first_name: result.first_name,
              //     last_name: result.last_name,
              //     names: [result.last_name + " " + result.first_name],
              //     name: result.last_name + " " + result.first_name,
              //     birthday: result.birthday,
              //     phone: result.username,
              //     phones: [result.username],
              //     sex: result.sex == 1 ? "male" : "female",
              //     modified_time: new Date(),
              //     location: {
              //       province: result.province,
              //       district: result.district,
              //       ward: result.ward,
              //       address: result.address
              //     },
              //     his_profile: profile.his_profile
              //   };

              //   if (updateUser.identity_num) {
              //     updateProfile.identity_num = updateUser.identity_num;
              //   }

              //   if (updateUser.his_profile && updateUser.his_profile.patient_code) {
              //     updateProfile.his_profile.patient_code = updateUser.his_profile.patient_code;
              //   }

              //   var updated = await ProfileModel.Model.update(
              //     {
              //       _id: profile._id
              //     },
              //     {
              //       $set: updateProfile
              //     }
              //   );

              //   console.log("update profile == ", updated);
              // }
            });
          });
        } else {
          UserModel.FindOneAndUpdate(id, updateUser, async function(err, result) {
            //UserModel.UpdateByID(id,updateUser,function (err,result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
              return;
            }

            Helper.ResponseFormat(res, true, result);
            // Update social profile
            var body = {
              one_health_msg: {}
            };

            var headers = {
              oh_token: result.token
            };

            var url = nconf.get('social_url') || 'http://dev-mobile.onehealth.vn:8000';
            url += '/api/profile/update';
            request(
              {
                method: 'PUT',
                url: url,
                headers: headers,
                body: body,
                json: true
              },
              function(err, response, body) {
                if (err) {
                  Helper.ConsoleLog(err);
                  logger.error(err, logObj);
                  return;
                }

                if (response && response.statusCode && response.statusCode == 200) {
                  if (body.result == 'true') {
                    Helper.ConsoleLog('Update Social Success!!!');
                    logger.info('Update Social Success!!!');
                  } else {
                    Helper.ConsoleLog('Update Social Fail!!!');
                    logger.info('Update Social Fail!!!');
                  }
                } else {
                  Helper.ConsoleLog('Update Social Fail!!!');
                  logger.info('Update Social Fail!!!');
                }
              }
            );

            await UpdateProfileForUserUpdate(result);
          });
        }
      }

      var fbase = await FireBaseTokenModel.Model.findOne({ user: id });
      if (!fbase) {
        if (headers.platform != 'webapp')
          var create = await FireBaseTokenModel.Model.create({
            user: id,
            token: headers.firebase_token,
            os: headers.platform
          });
      } else {
        if (headers.platform != 'webapp')
          FireBaseTokenModel.Model.update(
            { _id: fbase._id },
            {
              $set: {
                token: headers.firebase_token,
                os: headers.platform
              }
            }
          );
      }
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('updateByID', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  DeleteByID: function(req, res) {
    try {
      logControllerUser.funcName = 'deleteByID';
      logObj = Helper.NewObjLogType(logControllerUser);
      logger.info('call deleteByID!!!', logObj);
      //Get ID from param
      Helper.ConsoleLog('deleteByID - User Controller', req.headers, req.body);
      var id = req.params.id;
      if (!Validator.isMongoId(id)) {
        Helper.RequestFormatBody(res, false, {}, CustomError.GetError('004', 'ID invalid'));
        return;
      }

      UserModel.DeleteByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('deleteByID', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  CheckLoginPromise: async (req, res, next) => {
    try {
      const originalUrl = req.originalUrl;
      let body = Helper.RequestFormatBody(req);
      const userInfo = await UserModel.Model.findOne({
        username: body.one_health_msg.username
      });
      if (!userInfo) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('U010', 'Phone invalid'));
      }
      if (
        req.validTypes instanceof Array &&
        req.validTypes.length > 0 &&
        req.validTypes.includes(userInfo.type) === false
      ) {
        if (originalUrl.indexOf('/patient') >= 0) {
          return Helper.exceptionHandler(res, new Error('Tài khoản này không thể đăng nhập trên app người dùng !'));
        } else if (originalUrl.indexOf('/doctor') >= 0) {
          return Helper.exceptionHandler(res, new Error('Tài khoản này không thể đăng nhập trên app bác sĩ !'));
        }
      }
      let username = body.one_health_msg.username;
      let password = body.one_health_msg.password;
      let type = userInfo.type;
      let webAdmin = req.query.webAdmin;
      let token = req.header.token;
      let headers = req.headers;
      if (username != 'sysadmin') {
        if (!Validator.isPhone(username)) {
          return Helper.ResponseFormat(res, false, {}, CustomError.GetError('U010', 'Phone invalid'));
        }
      }
      if (Validator.isEmpty(password)) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('U002', 'Password invalid'));
      }
      let result = await UserModel.GetByUsernameAndPasswordPromise(username, password);
      if (!result) {
        return Helper.ResponseFormat(
          res,
          false,
          {
            _id: ''
          },
          Error('U012', 'Phone or password invalid, please check again.')
        );
      }
      if (result.length == 0) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('005', 'phone or password invalid'));
      }
      if (type && type != result[0].type) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('005', 'phone or password invalid'));
      }
      if (result[0].status == 3) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('031', 'account is locked'));
      }
      if (webAdmin && result[0].type != 1 && result[0].type != 4) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('U026', 'User login must be staff or admin'));
      }
      if (result[0].status == 3) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('030', 'account is locked'));
      }
      let user = result[0];
      // Generate Secret And token
      let updateSecret = {
        modified_time: new Date()
      };
      if (headers.platform && headers.platform != 'webapp') {
        var secret = user._id + Date.now().toString() + password;
        updateSecret = {
          secret: secret,
          token: TokenSecurity.GeneraToken(secret, user._id)
        };
      }
      await UserModel.UpdateByIDPromise(user._id, updateSecret);
      const updatedUser = await UserModel.FindOneByIDPromise(user._id);
      if (updatedUser.length == 0) {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('005', 'phone or password invalid'));
      }
      user = updatedUser[0];
      const findAccount = await AccountModel.FindOneByUserIDPromise(user._id);
      if (findAccount.length > 0) {
        Helper.ResponseFormat(res, true, user);
        try {
          let fbase = await FireBaseTokenModel.Model.findOne({
            user: user._id
          });
          if (!fbase) {
            if (headers.platform != 'webapp')
              await FireBaseTokenModel.Model.create({
                user: user._id,
                token: headers.firebase_token,
                os: headers.platform
              });
          } else {
            if (headers.platform != 'webapp')
              await FireBaseTokenModel.Model.update(
                { _id: fbase._id },
                {
                  $set: {
                    token: headers.firebase_token,
                    os: headers.platform
                  }
                }
              );
          }
        } catch (exFirebase) {
          console.error(exFirebase);
        }
        return;
      } else if (findAccount.length == 0) {
        let account = {
          user: user._id,
          balance: 0,
          //current_payment : "",
          pendingPayments: []
        };
        await AccountModel.Model.create(account);
        Helper.ResponseFormat(res, true, user);
        try {
          let fbase = await FireBaseTokenModel.Model.findOne({
            user: user._id
          });
          if (!fbase) {
            if (headers.platform != 'webapp')
              await FireBaseTokenModel.Model.create({
                user: user._id,
                token: headers.firebase_token,
                os: headers.platform
              });
          } else {
            if (headers.platform != 'webapp')
              await FireBaseTokenModel.Model.update(
                { _id: fbase._id },
                {
                  $set: {
                    token: headers.firebase_token,
                    os: headers.platform
                  }
                }
              );
          }
        } catch (exFirebase) {
          console.error(exFirebase);
        }
      }
    } catch (error) {
      console.error(error);
      return Helper.exceptionHandler(res, error);
    }
  },
  CheckLogin: function(req, res) {
    try {
      logControllerUser.funcName = 'CheckLogin';
      logObj = Helper.NewObjLogType(logControllerUser);
      logger.info('call CheckLogin!!!', logObj);
      Helper.ConsoleLog('CheckLogin - User Controller', req.headers, req.body);
      var body = Helper.RequestFormatBody(req);
      var username = body.one_health_msg.username;
      var password = body.one_health_msg.password;
      var type = body.one_health_msg.type;
      var webAdmin = req.query.webAdmin;
      var token = req.header.token;
      var headers = req.headers;

      if (username != 'sysadmin') {
        if (!Validator.isPhone(username)) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('U010', 'Phone invalid'));
          return;
        }
      }

      if (Validator.isEmpty(password)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('U002', 'Password invalid'));
        return;
      }

      UserModel.GetByUsernameAndPassword(username, password, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        if (!result) {
          Helper.ResponseFormat(
            res,
            false,
            {
              _id: ''
            },
            Error('U012', 'Phone or password invalid, please check again.')
          );
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('005', 'phone or password invalid'));
          return;
        }

        if (type && type != result[0].type) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('005', 'phone or password invalid'));
          return;
        }

        if (result[0].status == 3) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('031', 'account is locked'));
          return;
        }

        if (webAdmin && result[0].type != 1 && result[0].type != 4) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('U026', 'User login must be staff or admin'));
          return;
        }

        if (result[0].status == 3) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('030', 'account is locked'));
          return;
        }

        Helper.ConsoleLog(result[0]._id);
        var user = result[0];
        // Generate Secret And token
        updateSecret = {
          modified_time: new Date()
        };

        if (headers.platform && headers.platform != 'webapp') {
          var secret = user._id + Date.now().toString() + password;

          updateSecret = {
            secret: secret,
            token: TokenSecurity.GeneraToken(secret, user._id)
          };
        }

        UserModel.UpdateByID(user._id, updateSecret, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          UserModel.FindOneByID(user._id, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
              return;
            }

            if (result.length == 0) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('005', 'phone or password invalid'));
              return;
            }

            user = result[0];
            // Check Exit Account
            AccountModel.FindOneByUserID(user._id, async function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                return;
              }

              if (result.length > 0) {
                Helper.ResponseFormat(res, true, user);
                // Update firebase
                try {
                  var fbase = await FireBaseTokenModel.Model.findOne({
                    user: user._id
                  });

                  if (!fbase) {
                    if (headers.platform != 'webapp')
                      var create = await FireBaseTokenModel.Model.create({
                        user: user._id,
                        token: headers.firebase_token,
                        os: headers.platform
                      });
                  } else {
                    if (headers.platform != 'webapp')
                      FireBaseTokenModel.Model.update(
                        { _id: fbase._id },
                        {
                          $set: {
                            token: headers.firebase_token,
                            os: headers.platform
                          }
                        }
                      );
                  }
                } catch (exFirebase) {
                  console.error(exFirebase);
                }

                return;
              }

              if (result.length == 0) {
                var account = {
                  user: user._id,
                  balance: 0,
                  //current_payment : "",
                  pendingPayments: []
                };

                AccountModel.Create(account, async function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                    return;
                  }

                  Helper.ResponseFormat(res, true, user);
                  try {
                    var fbase = await FireBaseTokenModel.Model.findOne({
                      user: user._id
                    });

                    if (!fbase) {
                      if (headers.platform != 'webapp')
                        var create = await FireBaseTokenModel.Model.create({
                          user: user._id,
                          token: headers.firebase_token,
                          os: headers.platform
                        });
                    } else {
                      if (headers.platform != 'webapp')
                        FireBaseTokenModel.Model.update(
                          { _id: fbase._id },
                          {
                            $set: {
                              token: headers.firebase_token,
                              os: headers.platform
                            }
                          }
                        );
                    }
                  } catch (exFirebase) {
                    console.error(exFirebase);
                  }
                });
              }
            });
          });
        });
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('CheckLogin', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  CreatePasswordByID: function(req, res) {
    ///  not use will delete in future
    logControllerUser.funcName = 'CreatePasswordByID';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call CreatePasswordByID!!!', logObj);
    try {
      Helper.ConsoleLog('getUserByUsername - User Controller', req.headers, req.body);
      var body = Helper.RequestFormatBody(req);
      var id = req.params.id;
      var password = body.one_health_msg.password;

      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('U003', 'id invalid'));
        return;
      }

      if (Validator.isEmpty(password)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('U002', 'Password is invalid'));
        return;
      }

      //Get User exist by ID
      UserModel.GetOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        if (!result || !result[0]) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('U005', 'id is not Existed.'));
          return;
        }

        var isEmpty = false;

        if (!result[0].password) {
          isEmpty = true;
        } else if (result[0].password.trim() == '') {
          isEmpty = true;
        }

        if (!isEmpty) {
          Helper.ResponseFormat(
            res,
            false,
            {},
            CustomError.GetError('U006', 'Can not create passwor,Because password is existed')
          );
          return;
        }

        UserModel.CreatePasswordByID(id, password, async function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
        });
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('UpdatePasswordByID', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  ChangePasswordByID: function(req, res) {
    logControllerUser.funcName = 'ChangePasswordByID';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call ChangePasswordByID!!!', logObj);
    try {
      Helper.ConsoleLog('ChangePasswordByID - User Controller', req.headers, req.body);
      var body = Helper.RequestFormatBody(req);
      var option = {
        showPassword: 1
      };
      var id = req.param('id');
      var old_password = body.one_health_msg.old_password;
      var new_password = body.one_health_msg.new_password;

      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'id invalid'));
        return;
      }

      if (Validator.isEmpty(old_password) || Validator.isEmpty(new_password)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('U002', 'Password is invalid'));
        return;
      }

      if (old_password == new_password) {
        Helper.ResponseFormat(
          res,
          false,
          {},
          CustomError.GetError('U027', 'new password must difference old password')
        );
        return;
      }

      UserModel.GetOneByID(
        id,
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'id invalid'));
            return;
          }

          if (old_password != result[0].password) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('U002', 'Password is invalid'));
            return;
          }

          UserModel.ChangePasswordByID(id, old_password, new_password, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
              return;
            }

            if (!result) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
              return;
            }

            if (result.nModified == 0) {
              Helper.ResponseFormat(
                res,
                false,
                {},
                CustomError.GetError('U027', 'new password must difference old password')
              );
              return;
            }

            Helper.ResponseFormat(res, true, {});
          });
        },
        option
      );
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('ChangePasswordByID', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  CreatePatientWithPinID: function(req, res) {
    logControllerUser.funcName = 'CreatePatientWithPinID';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call CreatePatientWithPinID!!!', logObj);
    try {
      Helper.ConsoleLog('CreatePatientWithPinID - User Controller', req.headers, req.body);
      var body = Helper.RequestFormatBody(req);
      var password = body.one_health_msg.password;
      var phone = body.one_health_msg.phone;
      var id = body.one_health_msg.id; //id of pin code
      var type = 3;
      var status = 2;
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('U003', 'id invalid'));
        return;
      }

      if (Validator.isEmpty(password)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('U002', 'Password is invalid'));
        return;
      }

      //check verify pin id
      VerifyModel.FindOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        if (!result) {
          Helper.ResponseFormat(
            res,
            false,
            {
              verify: 0
            },
            CustomError.GetError('VC004', 'pin code not found')
          );
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(
            res,
            false,
            {
              verify: 0
            },
            CustomError.GetError('VC004', 'pin code not found')
          );
          return;
        }

        //Check user exsit
        UserModel.CheckExistUserByUsername(phone, async function(err, result) {
          console.log(' ========> CheckExistUserByUsername<<<=====', err, result);
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          //console.log("result[0].wait_regis == ",result[0].wait_regis);
          if (result.length > 0 && !result[0].wait_regis) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('U004', 'phone is resgisted'));
            return;
          }

          var user = {
            username: phone,
            password: password,
            type: type, // patient,
            status: status
          };

          if (result.length > 0 && result[0].wait_regis) {
            var secret = result[0]._id + Date.now().toString() + result[0].password;
            var tokenStr = TokenSecurity.GeneraToken(secret, result[0]._id);
            var updated = await UserModel.Model.update(
              {
                _id: result[0]._id
              },
              {
                $set: {
                  password: password,
                  wait_regis: false,
                  secret: secret,
                  token: tokenStr,
                  status: 2
                }
              }
            );

            NotiUseAPP(tokenStr);

            //to do
            console.log('workk herrrrree');

            Helper.ResponseFormat(res, true, {
              _id: result[0]._id,
              token: tokenStr,
              username: result[0].username,
              birthday: result[0].birthday,
              last_name: result[0].last_name,
              first_name: result[0].first_name
            });
          } else {
            // true Create user
            UserModel.Create(user, function(err, result) {
              console.log(' ========> CheckExistUserByUsername<<<===== Create', err, result);
              if (err) {
                Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                return;
              }
              // Create Account
              var account = {
                user: result._id,
                balance: 0,
                //current_payment : "",
                pendingPayments: []
              };

              var newUser = result;
              var secret = newUser._id + Date.now().toString() + newUser.password;

              var updateSecret = {
                secret: secret,
                token: TokenSecurity.GeneraToken(secret, newUser._id)
              };

              UserModel.UpdateByID(newUser._id, updateSecret, function(err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                  return;
                }

                NotiUseAPP(updateSecret.token);

                UserModel.FindOneByID(newUser._id, function(err, result) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                    return;
                  }

                  if (result.length == 0) {
                    Helper.ResponseFormat(res, false, {}, CustomError.GetError('005', 'phone or password invalid'));
                    return;
                  }

                  var user = result[0];

                  // Create Account
                  AccountModel.Create(account, async function(err, result) {
                    if (err) {
                      Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                      return;
                    }

                    await applyVoucherFitness(user.username, user._id, res, {
                      _id: newUser.id,
                      token: user.token
                    });

                    // Helper.ResponseFormat(res, true, {
                    //     _id: newUser.id,
                    //     token: user.token
                    // });
                  });
                });
              });
            });
          }
        });
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('CreatePatientWithPinID', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  CreatePatientWithPinIDV2: async function(req, res) {
    try {
      const body = Helper.RequestFormatBody(req);
      const password = body.one_health_msg.password;
      const phone = body.one_health_msg.phone;
      const id = body.one_health_msg.id; //id of pin code
      const type = 3;
      const status = 2;
      console.log('CreatePatientWithPinIDV2');
      if (!Validator.isMongoID(id)) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('U003', 'id invalid'));
      }
      if (Validator.isEmpty(password)) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('U002', 'Password is invalid'));
      }
      const verifyResult = await VerifyModel.Model.findById(id);
      if (!verifyResult) {
        return Helper.ResponseFormat(
          res,
          false,
          {
            verify: 0
          },
          CustomError.GetError('VC004', 'pin code not found')
        );
      }
      const userInfo = await UserModel.CheckExistUserByUsernamePromise(phone);
      console.log('test ==', JSON.stringify(userInfo));
      if (userInfo && !userInfo.wait_regis) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('U004', 'phone is resgisted'));
      }
      const newUserData = {
        username: phone,
        password: password,
        type: type, // patient,
        status: status
      };
      if (userInfo && userInfo.wait_regis) {
        const secret = userInfo._id + Date.now().toString() + userInfo.password;
        const tokenStr = TokenSecurity.GeneraToken(secret, userInfo._id);
        await UserModel.Model.update(
          {
            _id: userInfo._id
          },
          {
            $set: {
              password: password,
              wait_regis: false,
              secret: secret,
              token: tokenStr,
              status: 2
            }
          }
        );
        await NotiUseAPPPromise(tokenStr);
        // Update Info
        // try {
        //   let user = await UserModel.Model.findOne({ username: phone })
        //   if (user) {
        //     ProfileService.SearchInfoDrOH({
        //       phone: user.username
        //     }).then(resp =>{
        //       if (resp.result && resp.data) {
        //         // Create new Profile
        //         UpdateOwnerProfile(resp.data, user._id).then(suc => { }).catch(ex => { console.error('UpdateOwnerProfile WITH HIS', ex) })
        //       }
        //     }).catch(err => { console.error(err)  })
        //   }
        // } catch (ex) {
        //   console.error('UpdateOwnerProfile WITH HIS', ex)
        // }
        return Helper.ResponseFormat(res, true, {
          _id: userInfo._id,
          token: tokenStr,
          username: userInfo.username,
          birthday: userInfo.birthday,
          last_name: userInfo.last_name,
          first_name: userInfo.first_name
        });
      } else {
        const newUser = await UserModel.Model.create(newUserData);
        const newAccountData = {
          user: newUser._id,
          balance: 0,
          pendingPayments: []
        };
        const secret = newUser._id + Date.now().toString() + newUser.password;
        const updateSecretData = {
          secret,
          token: TokenSecurity.GeneraToken(secret, newUser._id)
        };
        // const findResult = await UserModel.UpdateByIDPromise(newUser._id, updateSecretData);
        await UserModel.UpdateByIDPromise(newUser._id, updateSecretData);
        await NotiUseAPPPromise(updateSecretData.token);
        const findResult = await UserModel.FindOneByIDPromise(newUser._id);
        if (findResult.length == 0) {
          return Helper.ResponseFormat(res, false, {}, Error.GetError('005', 'phone or password invalid'));
        }
        const user = findResult[0];
        await AccountModel.Model.create(newAccountData);
        // Update Info
        try {
          // user = await UserModel.Model.findOne({ username: phone })
          if (user) {
            ProfileService.SearchInfoDrOH({
              phone: user.username
            })
              .then(resp => {
                if (resp.result && resp.data) {
                  // Create new Profile
                  UpdateOwnerProfile(resp.data, user._id)
                    .then(suc => {})
                    .catch(ex => {
                      console.error('UpdateOwnerProfile WITH HIS', ex);
                    });
                }
              })
              .catch(err => {
                console.err(err);
              });
          }
        } catch (ex) {
          console.error('UpdateOwnerProfile WITH HIS', ex);
        }

        return await applyVoucherFitness(user.username, user._id, res, {
          _id: user._id,
          token: user.token,
          username: user.username,
          birthday: user.birthday,
          last_name: user.last_name,
          first_name: user.first_name
        });
      }
    } catch (error) {
      console.error('[CreatePatientWithPinIDV2]', error);
      return Helper.exceptionHandler(res, error);
    }
  },
  CreateDoctorStatusWating: function(req, res) {
    logControllerUser.funcName = 'CreateDoctorStatusWating';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call CreateDoctorStatusWating!!!', logObj);
    try {
      Helper.ConsoleLog('CreateDoctorStatusWating - User Controller', req.headers, req.body);
      var body = Helper.RequestFormatBody(req);
      var doctor = body.one_health_msg.doctor;
      var id = body.one_health_msg.id; //id of pin code
      var type = 2; // type doctor
      var status = 1; // Waiting confrim
      var password = randomstring.generate({
        length: 6,
        charset: 'numeric'
      });

      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('U003', 'id invalid'));
        return;
      }

      if (Validator.isEmpty(password)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('U002', 'Password is invalid'));
        return;
      }
      //Valid doctor to Create
      var valid = Validator.ValidDoctorToCreate(doctor);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      VerifyModel.FindOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        if (!result) {
          Helper.ResponseFormat(
            res,
            false,
            {
              verify: 0
            },
            CustomError.GetError('VC004', 'pin code not found')
          );
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(
            res,
            false,
            {
              verify: 0
            },
            CustomError.GetError('VC004', 'pin code not found')
          );
          return;
        }

        var phone = result[0].phone;
        //Check user exsit
        UserModel.CheckExistUserByUsername(phone, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          if (result.length > 0 && result[0].status == 1) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              CustomError.GetError('U022', 'phone is resgisted and waiting access from staff.')
            );
            return;
          }

          var doctor_profile = doctor.doctor_profile;
          var user = {
            username: phone,
            first_name: doctor.first_name,
            last_name: doctor.last_name,
            password: password,
            sex: doctor.sex,
            type: type,
            status: status,
            doctor_profile: doctor_profile
          };

          // true Create user
          UserModel.Create(user, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
              return;
            }

            var user = result;
            // Create Account
            var account = {
              user: result._id,
              balance: 0,
              //current_payment : "",
              pendingPayments: []
            };

            var newUser = result;
            AccountModel.Create(account, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                return;
              }

              Helper.ResponseFormat(res, true, {
                _id: newUser.id
              });
            });
          });
        });
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('CreateDoctorStatusWating', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  ChangeStatusUserDoctor: function(req, res) {
    logControllerUser.funcName = 'ChangeStatusUserDoctor';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call ChangeStatusUserDoctor!!!', logObj);
    try {
      var id = req.param('id');
      var body = Helper.RequestFormatBody(req);
      var doctor = body.one_health_msg.doctor;

      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('U003', 'User id invalid.'));
        return;
      }

      var valid = Validator.ValidChangeStatusByStaff(doctor);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      //Check exist admin
      UserModel.GetOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('U019', 'staff is not exsited'));
          return;
        }

        if (result[0].type != 4) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('U021', 'user is not staff'));
          return;
        }

        var access_by = result[0]._id;
        //Check existed doctor
        UserModel.GetOneByID(
          doctor.id,
          function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
              return;
            }

            if (result.length == 0) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('U020', 'doctor is not existed'));
              return;
            }

            if (result[0].type != 2) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('U018', 'user is not doctor'));
              return;
            }

            var password = result[0].password;
            var phone = result[0].username;
            var currentDate = Helper.GetCurrentDate();
            UserModel.UpdateByID(
              doctor.id,
              {
                status: doctor.status,
                access_by: access_by,
                modified_time: currentDate
              },
              function(err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                  return;
                }

                Helper.ResponseFormat(res, true, result);
                // Send SMS
                if ((doctor.status = 2)) {
                  var sms = 'Tai khoan cua ban da dc chap nhan';
                  var testNotSendSMS = body.test;
                  SMSService.SendSMS(phone, sms).then(result => {
                    console.log(result);
                  });
                  // Push Notification
                  FireBaseTokenModel.FindOneByUser(doctor.id, function(err, result) {
                    if (err || result.length == 0) {
                      return;
                    }

                    data = {
                      title: 'Tài khoản của bạn đã hoạt dộng',
                      body: 'Tài khoản của bạn đã đươc xác nhận.'
                    };

                    if (nconf.get('notification_message')) {
                      var notification_message = nconf.get('notification_message');
                      if (notification_message.active_doctor) {
                        data = notification_message.active_doctor;
                        data.title = data.title;
                        data.body = data.body;
                      }
                    }

                    data.type = 9;
                    data.extra = null;
                    data.os = result[0].os;
                    PushNotification.SendNotification(data, result[0].token, function(err, result) {});
                  });
                }
              }
            );
          },
          true
        );
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('ChangeStatusUserDoctor', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  CreateDoctorWithPassword: function(req, res) {
    logControllerUser.funcName = 'CreateDoctorWithPassword';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call CreateDoctorWithPassword!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var pin = body.one_health_msg.pin;
      var user = body.one_health_msg.user;
      // Valid
      var valid = Validator.ValidCreteaDoctorWithPassword(pin, user);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      // if true check pin exsited
      VerifyModel.FindOneByID(pin.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        if (!result) {
          Helper.ResponseFormat(
            res,
            false,
            {
              verify: 0
            },
            CustomError.GetError('VC004', 'pin code not found')
          );
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(
            res,
            false,
            {
              verify: 0
            },
            CustomError.GetError('VC004', 'pin code not found')
          );
          return;
        }

        var doctor = {
          status: -1, // -1 wait fill info
          type: 2,
          username: result[0].phone,
          password: user.password
        };
        // Create User
        UserModel.Create(doctor, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          var response = {};
          if (result) {
            response._id = result._id;
            response.status = result.status;
            response.type = result.type;
            response.token = '';
          }

          var newUser = result;
          var secret = newUser._id + Date.now().toString() + newUser.password;

          updateSecret = {
            secret: secret,
            token: TokenSecurity.GeneraToken(secret, newUser._id)
          };

          UserModel.UpdateByID(newUser._id, updateSecret, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
              return;
            }

            if (result) {
              response.token = updateSecret.token;
            }

            Helper.ResponseFormat(res, true, response);
          });

          // Create Account
          var account = {
            user: result._id,
            balance: 0,
            //current_payment : "",
            pendingPayments: []
          };
          // Create Account
          AccountModel.Create(account, function(err, result) {});
        });
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('CreateDoctorWithPassword', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  UpdateInfoDoctor: async function(req, res) {
    logControllerUser.funcName = 'UpdateInfoDoctor';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call UpdateInfoDoctor!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var doctor_info = body.one_health_msg.doctor_info;
      if (!Validator.isMongoID(doctor_info.id)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('004', 'ID invalid'));
        return;
      }
      var valid = Validator.ValidDoctorToCreate(doctor_info);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      var doctor_profile = {};
      if (req.user) {
        doctor_profile = req.user.doctor_profile;
      }
      // if valid true
      var doctor = {
        sex: doctor_info.sex,
        first_name: doctor_info.first_name,
        last_name: doctor_info.last_name,
        birthday: doctor_info.birthday,
        status: 1,
        doctor_profile: doctor_profile
      };

      if (doctor_info.doctor_profile.practice_certificate)
        doctor.doctor_profile.practice_certificate = doctor_info.doctor_profile.practice_certificate;

      if (doctor_info.doctor_profile.doctor_title)
        doctor.doctor_profile.doctor_title = doctor_info.doctor_profile.doctor_title;

      if (doctor_info.doctor_profile.specialities)
        doctor.doctor_profile.specialities = doctor_info.doctor_profile.specialities;

      if (doctor_info.doctor_profile.graduation_year)
        doctor.doctor_profile.graduation_year = doctor_info.doctor_profile.graduation_year;

      if (doctor_info.doctor_profile.diploma) doctor.doctor_profile.diploma = doctor_info.doctor_profile.diploma;

      if (doctor_info.doctor_profile.intro) doctor.doctor_profile.intro = doctor_info.doctor_profile.intro;

      if (doctor_info.doctor_profile.diploma_img)
        doctor.doctor_profile.diploma_img = doctor_info.doctor_profile.diploma_img;

      if (doctor_info.doctor_profile.work_at) doctor.doctor_profile.work_at = doctor_info.doctor_profile.work_at;

      if (doctor_info.address) {
        doctor.address = doctor_info.address;
      }
      if (doctor_info.avatar) {
        doctor.avatar = doctor_info.avatar;
      }

      if (doctor_info.doctor_profile && doctor_info.doctor_profile.work_at) {
        doctor.doctor_profile.work_at = doctor_info.doctor_profile.work_at;
      }

      if (doctor_info.practice_certificate)
        doctor.doctor_profile.practice_certificate = doctor_info.practice_certificate;

      if (doctor_info.province || doctor_info.district || doctor_info.ward) {
        UserService.GetProvinceDistrictWard(doctor_info.province, doctor_info.district, doctor_info.ward, function(
          err,
          result
        ) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          if (result.province) {
            doctor.province = result.province;
          }

          if (result.district) {
            doctor.district = result.district;
          }

          if (result.ward) {
            doctor.ward = result.ward;
          }

          UserModel.UpdateByID(doctor_info.id, doctor, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
              return;
            }

            Helper.ResponseFormat(res, true, result);
          });
        });
      } else {
        UserModel.FindOneAndUpdate(doctor_info.id, doctor, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
        });
      }
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('UpdateInfoDoctor', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  FindDoctorBySpeciality: function(req, res) {
    logControllerUser.funcName = 'ChangeStatusUserDoctor';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call ChangeStatusUserDoctor!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var speciality = body.one_health_msg.speciality;
      //
      if (!speciality || !speciality.id) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
        return;
      }

      if (!Validator.isMongoID(speciality.id)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('004', 'ID invalid'));
        return;
      }

      UserModel.FindDoctorBySpeciality(speciality.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('ChangeStatusUserDoctor', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  GetAllDoctor: function(req, res) {
    logControllerUser.funcName = 'GetAllDoctor';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call GetAllDoctor!!!', logObj);
    try {
      var query = req.query;
      var options = {};
      options.show_all = true;
      if (query) {
        if (query.speciality) {
          options.speciality = query.speciality;
        }

        if (query.page) {
          options.show_all = false;
          options.page = query.page;
        }

        if (query.search) {
          options.search = query.search;
        }

        if (query.limit) {
          options.show_all = false;
          options.limit = query.limit;
        }

        if(query.for_video_call_schedule === 'true'){
          options.for_video_call_schedule = true;
        }
        if(query.doctor_name && query.doctor_name !== ''){
          options.doctor_name = query.doctor_name
        }
      } else {
        query = {};
      }

      options.type = 2;

      options.status = 2;
      if (query.speciality) {
        SpecialityService.CheckExistByCode(query.speciality, function(err, result, err_app) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          if (err_app) {
            Helper.ResponseFormat(res, false, {}, err_app);
            return;
          }

          var specailityInfo = result[0];
          options.speciality = specailityInfo._id;
          //UserModel.GetAllDoctor(function (err,result) {

          UserModel.GetList(function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
              return;
            }

            Helper.ResponseFormat(res, true, result);
          }, options);
        });
      } else {
        return UserModel.GetList(function(err, result) {
          // console.log('options, err, result', options, err, result);
          //UserModel.GetAllDoctor(function (err,result) {
          if (err) {
            return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          }

          return Helper.ResponseFormat(res, true, result);
        }, options);
      }
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('GetAllDoctor', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  GetAllByOption: function(req, res) {
    logControllerUser.funcName = 'GetAllDoctorByStatus';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call GetAllDoctorByStatus!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var searchOption = body.one_health_msg.searchOption;
      var page = req.query.page;
      var options = {};
      if (page) {
        options.page = page;
      }
      var condition = {};
      if (!searchOption) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
        return;
      }

      if (searchOption.text_search) {
        var regex = new RegExp(searchOption.text_search);
        condition.$or = [
          {
            username: {
              $regex: regex
            }
          },
          {
            last_name: {
              $regex: regex
            }
          },
          {
            first_name: {
              $regex: regex
            }
          }
        ];
      }

      if (searchOption.type) {
        condition.type = searchOption.type;
      }

      if (searchOption.status) {
        condition.status = searchOption.status;
      }

      UserModel.GetAllByCondition(
        condition,
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
        },
        options
      );
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('GetAllDoctorByStatus', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  GetDoctorByRate: function(req, res) {
    logControllerUser.funcName = 'GetDoctorByRate';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call GetDoctorByRate!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var speciality = body.one_health_msg.speciality;
      if (!speciality || !speciality.id) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
        return;
      }

      if (!Validator.isMongoID(speciality.id)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('004', 'ID invalid'));
        return;
      }

      var condition = {
        type: 2,
        'doctor_profile.specialities': speciality.id,
        status: 2
      };

      UserModel.GetAllByCondition(condition, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        for (var i = 0; i < result.length; i++) {
          var randomNum = Helper.RandomBetween(1, 1000);
          var ratePoint = 0;
          if (result[i].rate) {
            ratePoint = result[i].rate * 10;
          }
          result[i].priority = randomNum + ratePoint;
          Helper.ConsoleLog(result[i].priority);
        }

        result.sort(function(a, b) {
          return b.priority - a.priority;
        });
        Helper.ResponseFormat(res, true, result[0]);
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('GetAllDoctorByStatus', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  GetPageCountByOption: function(req, res) {
    logControllerUser.funcName = 'GetPageCountByOption';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call GetPageCountByOption!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var search = body.one_health_msg.search;
      if (!search) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
        return;
      }

      if (search.text_seach) {
        var regex = new RegExp(search.text_seach);
        delete search.text_seach;
        search.$or = [
          {
            username: {
              $regex: regex
            }
          },
          {
            last_name: {
              $regex: regex
            }
          },
          {
            first_name: {
              $regex: regex
            }
          }
        ];
      }

      Helper.ConsoleLog(search);

      UserModel.GetPageCountByOption(search, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('GetAllDoctorByStatus', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  GetDeviceIDByID: function(req, res) {
    logControllerUser.funcName = 'GetDeviceIDByID';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call GetDeviceIDByID!!!', logObj);
    try {
      var id = req.param('id');
      if (!id) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
        return;
      }

      UserModel.GetDeviceIDByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('DV001', 'Device ID is not exist'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('GetAllDoctorByStatus', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  CheckDeviceID: function(req, res) {
    logControllerUser.funcName = 'GetDeviceIDByID';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call GetDeviceIDByID!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg.data;
      var valid = Validator.ValidUpdateDeviceID(data);
      //console.log('CheckDeviceID -',body,req.headers)
      if (!valid.status) {
        return Helper.ResponseFormat(res, false, {}, valid.error);
      }

      return UserModel.GetOneByID(data.user.id, function(err, result) {
        if (err) {
          return Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
        }

        if (result.length == 0) {
          return Helper.ResponseFormat(res, false, {}, CustomError.GetError('U003', 'User id invalid'));
        }

        if (result[0].status == 3) {
          return Helper.ResponseFormat(res, false, {}, CustomError.GetError('039', 'account is locked'));
        }

        // console.log("Current Device ID ",(result && result.length > 0 && result[0].device_id) ? result[0].device_id : null)
        // console.log("Request Device ID ",data.device_id)
        if (
          !result[0].device_id ||
          result[0].device_id.toString().toUpperCase() != data.device_id.toString().toUpperCase()
        ) {
          console.log('CheckDeviceID Resp Device ID invalid"');
          return Helper.ResponseFormat(res, false, {}, CustomError.GetError('DV002', 'Device ID invalid'));
        }

        console.log('CheckDeviceID Resp Success"');
        return Helper.ResponseFormat(res, true, {});
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('GetAllDoctorByStatus', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  UpdateDeviceID: function(req, res) {
    logControllerUser.funcName = 'UpdateDeviceID';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call UpdateDeviceID!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg.data;
      var valid = Validator.ValidUpdateDeviceID(data);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      console.log('UpdateDeviceID ');
      //Check User
      /*UserModel.GetOneByID(data.user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res, false, {}, CustomError.GetError("002", "problem with data"));
                    return;
                }

                if(result.length == 0){
                    Helper.ResponseFormat(res, false, {}, CustomError.GetError("U003", "User id invalid"));
                    return;
                }

                var userInfo = result[0];
                // Find By Device ID
                var condition = { device_id : data.device_id }
                UserModel.GetAllByCondition(condition,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res, false, {}, CustomError.GetError("002", "problem with data"));
                        return;
                    }

                    if(result.length > 0){
                        if (userInfo._id == result[0]._id){
                            Helper.ResponseFormat(res, true,{})
                            return;
                        }
                        // Send noti to other user
                        FireBaseTokenModel.FindOneByUser(userInfo._id,function (err,result) {
                            if (err){
                                return;
                            }

                            if(result.length == 0 ){
                                Helper.ConsoleLog("Tài khoản không có token firebase")
                                return
                            }

                            data = {
                                title : "Đăng xuât tài khoản",
                                body : "Tài khoản của bạn vừa đươc log out trên thiết bị khác."
                            }

                            if (nconf.get('notification_message')){
                                var notification_message = nconf.get('notification_message')
                                if (notification_message.update_device_id){
                                    data = notification_message.update_device_id
                                    data.title = data.title
                                    data.body = data.body
                                }
                            }

                            data.type = 15;
                            data.extra = null;
                            data.os = result[0].os;
                            PushNotification.SendNotification(data,result[0].token,function (err,result) {
                                if(err){
                                    Helper.ConsoleLog("Send Noti fail");
                                    return;
                                }

                                Helper.ConsoleLog(result);
                            })
                        })

                        UserModel.UpdateDeviceID(result._id,"",function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res, false, {}, CustomError.GetError("002", "problem with data"));
                                return;
                            }

                            // Update New Device ID for user
                            UserModel.UpdateDeviceID(userInfo._id,data.device_id,function (err,result) {
                                if(err){
                                    Helper.ResponseFormat(res, false, {}, CustomError.GetError("002", "problem with data"));
                                    return;
                                }

                                Helper.ResponseFormat(res, true,result);
                            })
                        })
                    }else {
                        // Update New Device ID for user
                        UserModel.UpdateDeviceID(userInfo._id,data.device_id,function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res, false, {}, CustomError.GetError("002", "problem with data"));
                                return;
                            }

                            Helper.ResponseFormat(res, true,result);
                        })
                    }
                })
            })*/
      UserService.UpdateDeviceIDByID(data.user.id, data.device_id, function(err, result, app_err) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        if (app_err) {
          Helper.ResponseFormat(res, false, {}, app_err);
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('GetAllDoctorByStatus', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  UpdateDeviceIDPromise: async (req, res, next) => {
    try {
      let body = Helper.RequestFormatBody(req);
      let data = body.one_health_msg.data;
      let valid = Validator.ValidUpdateDeviceID(data);
      if (!valid.status) {
        return Helper.ResponseFormat(res, false, {}, valid.error);
      }
      const result = await UserService.UpdateDeviceIDByIDPromise(data.user.id, data.device_id);
      return Helper.ResponseFormat(res, true, result);
    } catch (error) {
      return Helper.exceptionHandler(res, error);
    }
  },
  SaveHisPatientInfo: function(req, res) {
    logControllerUser.funcName = 'SaveHisPatientInfo';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call SaveHisPatientInfo!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg.data;
      var valid = Validator.ValidUpdatePatientinfoFromHis(data);

      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }

      //Check user existed
      UserModel.GetOneByID(data.user.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('U003', 'User id invalid'));
          return;
        }

        var userInfo = result[0];
        UserModel.CheckExistHisInfo(data.his_info.his_id, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            UserModel.PushNewHisPatientInfo(userInfo._id, data.his_info, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                return;
              }

              if (data.services) {
                ParaclinicalService.ConfrimWithHis(userInfo._id, data.services, function(err, result, app_err) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                    return;
                  }

                  if (app_err) {
                    Helper.ResponseFormat(res, false, {}, app_err);
                    return;
                  }

                  Helper.ResponseFormat(res, true, result);
                });
              } else {
                Helper.ResponseFormat(res, true, result);
              }
            });
          } else {
            UserModel.UpdateModifiedTimeHisInfo(userInfo._id, data.his_info, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                return;
              }

              if (data.services) {
                ParaclinicalService.ConfrimWithHis(userInfo._id, data.services, function(err, result, app_err) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                    return;
                  }

                  if (app_err) {
                    Helper.ResponseFormat(res, false, {}, app_err);
                    return;
                  }

                  Helper.ResponseFormat(res, true, result);
                });
              } else {
                Helper.ResponseFormat(res, true, result);
              }
            });
          }
        });
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('GetAllDoctorByStatus', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  ResetPasswordWithOPT: function(req, res) {
    logControllerUser.funcName = 'ResetPassword';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call ResetPassword!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var password = body.one_health_msg.password;
      var type = 3; // default patient
      var phone = body.one_health_msg.phone;
      console.log('typeof body.one_health_msg.type', typeof body.one_health_msg.type, ' type=', type);
      if (typeof body.one_health_msg.type === 'number') {
        type = body.one_health_msg.type;
      }
      console.log('after', type);
      var id = body.one_health_msg.id; //id of pin code
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('U003', 'id invalid'));
        return;
      }

      if (Validator.isEmpty(password)) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('U002', 'Password is invalid'));
        return;
      }

      VerifyModel.FindOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        if (!result) {
          Helper.ResponseFormat(
            res,
            false,
            {
              verify: 0
            },
            CustomError.GetError('VC004', 'pin code not found')
          );
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(
            res,
            false,
            {
              verify: 0
            },
            CustomError.GetError('VC004', 'pin code not found')
          );
          return;
        }

        UserModel.CheckExistUserByUsername(result[0].phone, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          console.log('result == ', result);

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('VC002', 'phone invalid'));
            return;
          }

          var userInfo = result[0];
          console.log('user type', userInfo.type, ' type ', type);

          if (userInfo.type != type) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('VC002', 'phone invalid'));
            return;
          }

          // Generate Secret And token
          var secret = userInfo._id + Date.now().toString() + password;

          updateSecret = {
            secret: secret,
            token: TokenSecurity.GeneraToken(secret, userInfo._id),
            password: password
          };

          UserModel.UpdateByID(userInfo._id, updateSecret, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
              return;
            }

            UserModel.FindOneByID(userInfo._id, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                return;
              }

              if (result.length == 0) {
                Helper.ResponseFormat(res, false, {}, CustomError.GetError('005', 'phone or password invalid'));
                return;
              }

              userInfo = result[0];
              Helper.ResponseFormat(res, true, userInfo);
            });
          });
        });
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
      Helper.HandleError('GetAllDoctorByStatus', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  ResetPasswordWithOPTPromise: async (req, res, next) => {
    try {
      let body = Helper.RequestFormatBody(req);
      let password = body.one_health_msg.password;
      let phone = body.one_health_msg.phone;
      const userInfo = await UserModel.Model.findOne({ username: phone });
      if (!userInfo) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('U010', 'Phone invalid'));
      }
      let type = body.one_health_msg.type || userInfo.type;
      if (
        req.validTypes instanceof Array &&
        req.validTypes.length > 0 &&
        req.validTypes.includes(userInfo.type) === false
      ) {
        return Helper.exceptionHandler(res, new Error('User type is invalid !'));
      }
      if (userInfo.type != type) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('VC002', 'phone invalid'));
      }
      let id = body.one_health_msg.id; //id of pin code
      if (!Validator.isMongoID(id)) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('U003', 'id invalid'));
      }
      if (Validator.isEmpty(password)) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('U002', 'Password is invalid'));
      }
      const verifyCodeInfo = await VerifyModel.Model.findById(id);
      if (!verifyCodeInfo) {
        return Helper.ResponseFormat(
          res,
          false,
          {
            verify: 0
          },
          CustomError.GetError('VC004', 'pin code not found')
        );
      }
      let secret = userInfo._id + Date.now().toString() + password;
      let updateSecret = {
        secret: secret,
        token: TokenSecurity.GeneraToken(secret, userInfo._id),
        password: password
      };
      const finalResult = await UserModel.UpdateByIDPromise(userInfo._id, updateSecret);
      return Helper.ResponseFormat(res, true, finalResult._doc);
    } catch (error) {
      return Helper.exceptionHandler(res, error);
    }
  },
  StatUserByDayMonthYear: function(req, res) {
    logControllerUser.funcName = 'StatPrescriptionByDayMonthYear';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call StatPrescriptionByDayMonthYear!!!', logObj);
    try {
      var query = req.query;
      if (!query) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
        return;
      }

      var day = null;
      var month = null;
      var year = null;
      var type = null;
      if (query.day) {
        day = query.day;
      }

      if (query.month) {
        month = query.month;
      }

      if (query.year) {
        year = query.year;
      }

      if (query.type) {
        type = query.type;
      }
      UserService.StatUserByDayMonthYear(type, day, month, year, function(err, result, app_err) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        if (app_err) {
          Helper.ResponseFormat(res, false, {}, app_err);
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
    }
  },
  GetConfig: function(req, res) {
    logControllerUser.funcName = 'GetConfig';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call GetConfig!!!', logObj);
    try {
      var param = req.params;
      if (!param || !param.id) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
        return;
      }

      // Find User
      UserModel.GetOneByID(param.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.RequestFormatBody(res, false, {}, CustomError.GetError('004', 'ID invalid'));
          return;
        }

        var userInfo = result[0];
        var dataRes = {
          sale_drug_message: '1 giờ',
          idel: userInfo.idel,
          money_per_credit: cash_info.money_per_credit,
          video_call: cash_info.video_call,
          chat: cash_info.chat,
          appointment: cash_info.appointment,
          user_conf: Const.USER_CONF
        };

        Helper.ResponseFormat(res, true, dataRes);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
    }
  },
  ChangeIdel: function(req, res) {
    logControllerUser.funcName = 'ChangeIdel';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call ChangeIdel!!!', logObj);
    try {
      var param = req.params;
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      if (!param || !param.id || !data || !data.idel) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
        return;
      }

      if (data.idel != 1 && data.idel != 2) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
        return;
      }

      UserModel.UpdateByOption(
        {
          _id: param.id
        },
        {
          idel: data.idel
        },
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          OnlineDetectModel.GetOnline(function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
              return;
            }

            var list_online = result[0].list_online;

            for (var i = 0; i < list_online.length; i++) {
              if (param.id == list_online[i].id) {
                list_online[i].idel = data.idel;
                break;
              }
            }

            OnlineDetectModel.UpdateList(list_online, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
                return;
              }

              Helper.ResponseFormat(res, true, {}, {}, true);
            });
          });
        }
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
    }
  },
  Logout: function(req, res) {
    logControllerUser.funcName = 'Logout';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call Logout!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      if (!data || !data.user) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
        return;
      }

      FireBaseTokenModel.UpdateByOption(
        {
          user: data.user
        },
        {
          token: ''
        },
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, {});
        }
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
    }
  },
  UpdateLocationByID: function(req, res) {
    logControllerUser.funcName = 'UpdateLocationByID';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call UpdateLocationByID!!!', logObj);
    try {
      var param = req.params;
      var body = Helper.RequestFormatBody(req);
      var data = body.one_health_msg;
      if (!param || !param.id) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
        return;
      }

      var valid = Validator.ValidUpdateLocationByID(data);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      //
      var updateInfo = {
        lat: data.lat,
        lng: data.lng
      };

      if (data.city) {
        updateInfo.city = data.city;
      }

      if (data.zip) {
        updateInfo.zip = data.zip;
      }

      if (data.state) {
        updateInfo.state = data.state;
      }

      if (data.state) {
        updateInfo.state = data.state;
      }

      if (data.province) {
        updateInfo.province = data.province;
      }

      if (data.district) {
        updateInfo.district = data.district;
      }

      if (data.ward) {
        updateInfo.ward = data.ward;
      }

      Helper.ConsoleLog(updateInfo);
      UserModel.UpdateLocationByID(param.id, updateInfo, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
    }
  },
  GetProfileByUsername: function(req, res, next) {
    logControllerUser.funcName = 'GetProfileByUsername';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call GetProfileByUsername!!!', logObj);
    try {
      var param = req.params;
      if (!param || !param.username) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
        return;
      }

      UserModel.CheckExistUserByUsername(param.username, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
    }
  },
  CheckExistUser: function(req, res) {
    logControllerUser.funcName = 'CheckExistUser';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call CheckExistUser!!!', logObj);
    try {
      var query = req.query || {};
      if (!query.username) {
        Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
        return;
      }

      UserModel.Model.findOne({
        $or: [
          {
            username: query.username
          },
          {
            username2: query.username
          }
        ]
      })
        .then(function(result) {
          console.log(result);
          if (!result || result.wait_regis) {
            Helper.ResponseFormat(res, true, {
              status: 'notExist'
            });
          } else {
            var strStatus = '';
            if (result.status) {
              switch (result.status) {
                case 2:
                  strStatus = 'active';
                  break;

                case 3:
                  strStatus = 'deactive';
                  break;

                case -1:
                  strStatus = 'waitingFill';
                  break;
              }
            }

            Helper.ResponseFormat(res, true, {
              status: strStatus
            });
          }
        })
        .catch(function(error) {
          console.log(error);
          Helper.ResponseFormat(res, false, {}, CustomError.GetError('002', 'problem with data'));
        });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, CustomError.GetError('003', 'Unknown error'));
    }
  },
  CheckExistUserPromise: async (req, res, next) => {
    try {
      let query = req.query || {};
      if (!query.username) {
        return Helper.ResponseFormat(res, false, {}, CustomError.GetError('001', 'Request invalid format'));
      }
      const userInfo = await UserModel.Model.findOne({
        $or: [
          {
            username: query.username
          },
          {
            username2: query.username
          }
        ]
      });
      if (!userInfo || userInfo.wait_regis) {
        return Helper.ResponseFormat(res, true, {
          status: 'notExist'
        });
      } else {
        let strStatus = '';
        if (userInfo.status) {
          switch (userInfo.status) {
            case 2: {
              strStatus = 'active';
              break;
            }
            case 3: {
              strStatus = 'deactive';
              break;
            }
            case -1: {
              strStatus = 'waitingFill';
              break;
            }
          }
        }
        return Helper.ResponseFormat(res, true, {
          status: strStatus
        });
      }
    } catch (error) {
      return Helper.exceptionHandler(res, error);
    }
  }
};

async function UpdateOwnerProfile(data, userId) {
  try {
    console.log('data UpdateOwnerProfile', data);
    var user = await UserModel.Model.findOne({ _id: userId });
    // var route = "/users/:id";
    // var server = Config.url_server;

    // var headers = {
    //   "oh_token": user.token,
    //   "content-Type": "application/json"
    // };

    // var reqData = {
    //   "one_health_msg": {
    //     "user": {
    //       "name": "Đỗ Vũ Anh Duy",
    //       "sex": 1,
    //       "email": "",
    //       "birthday": "1992-01-04T17:00:00.000Z",
    //       "province": 707,
    //       "district": 7430303,
    //       "ward": 56764042,
    //       "address": "123.huynhdhsgskwjd7ehwg",
    //       "his_profile": {
    //         "patient_code": "1234566"
    //       }
    //     }
    //   }
    // }

    var userUpdate = {
      name: data.name,
      sex: data.sex == 'male' ? 1 : 2,
      email: '',
      birthday: new Date(moment(data.birthday, 'DD/MM/YYYY')),
      province: data.province,
      district: data.district,
      ward: data.ward || {},
      address: data.address
    };

    if (data.name) {
      name = data.name;
      var arrName = name.split(' ');
      if (arrName.length > 1) {
        var lastAndMidleName = '';
        var i = 0;
        var symbol = '';
        while (i <= arrName.length - 2) {
          lastAndMidleName += symbol + arrName[i];
          symbol = ' ';
          i++;
        }
        userUpdate.last_name = lastAndMidleName;
        userUpdate.first_name = arrName[arrName.length - 1];
      }
    }

    //console.log('created data ', userUpdate)

    var updated = await UserModel.Model.update(
      {
        _id: user._id
      },
      {
        $set: userUpdate
      }
    );

    var profile = await ProfileModel.Model.findOne({
      user: user._id,
      relationship: 'owner'
    });

    if (profile) {
      // Create owner
      var updatePro = {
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
        phones: [user.username],
        names: [data.name],
        his_profile: {
          patient_code: data.patient_code
        }
      };
      await ProfileModel.Model.update(
        {
          _id: profile._id
        },
        {
          $set: updatePro
        }
      );
    } else {
      // Update owner
      var createdProfile = {
        user: user._id,
        relationship: 'owner',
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
        phones: [user.username],
        names: [data.name],
        his_profile: {
          patient_code: data.patient_code
        }
      };

      console.log('createdProfile ', createdProfile);

      await ProfileModel.Model.create(createdProfile);
    }

    if (data.profiles.length > 1) {
      for (let i = 1; i < data.profiles.length; i++) {
        let item = data.profiles[i];
        let profile = {
          location: {
            province: item.province,
            district: item.district,
            ward: item.ward || {},
            address: item.address
          }
        };
        let name = item.name;
        let arrName = name.split(' ');
        if (arrName.length > 1) {
          let lastAndMidleName = '';
          let j = 0;
          var symbol = '';
          while (j <= arrName.length - 2) {
            lastAndMidleName += symbol + arrName[j];
            symbol = ' ';
            j++;
          }
          profile.last_name = lastAndMidleName;
          profile.first_name = arrName[arrName.length - 1];
        }

        let createdProfileOther = {
          user: user._id,
          relationship: 'other',
          name: item.name,
          last_name: profile.last_name,
          first_name: profile.first_name,
          sex: item.sex,
          birthday: new Date(moment(item.birthday, 'DD/MM/YYYY')),
          location: profile.location,
          phones: [item.username],
          names: [item.name],
          his_profile: {
            patient_code: item.patient_code
          }
        };

        await ProfileModel.Model.create(createdProfileOther);
      }
    }
  } catch (ex) {
    console.error(ex);
  }
}
module.exports = users;

async function UpdateProfileForUserUpdate(user) {
  try {
    // Update Profile
    var profile = await ProfileModel.Model.findOne({
      user: user._id,
      relationship: 'owner',
      deleted: {
        $ne: true
      }
    });
    console.log('user == ', user);
    console.log('profile exsited == ', profile);
    if (!profile) {
      var newProfile = {
        user: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        names: [user.last_name + ' ' + user.first_name],
        name: user.last_name + ' ' + user.first_name,
        birthday: user.birthday,
        phone: user.username,
        phones: [user.username],
        relationship: 'owner',
        sex: user.sex == 1 ? 'male' : 'female',
        location: {
          province: user.province,
          district: user.district,
          ward: user.ward,
          address: user.address
        }
      };

      if (user.his_profile) {
        newProfile.his_profile = user.his_profile;
      }

      if (user.identity_num) {
        newProfile.identity_num = user.identity_num;
      }

      var created = await ProfileModel.Model.create(newProfile);
      console.log('create profile == ', created);
    } else {
      var updateProfile = {
        first_name: user.first_name,
        last_name: user.last_name,
        names: [user.last_name + ' ' + user.first_name],
        name: user.last_name + ' ' + user.first_name,
        birthday: user.birthday,
        phone: user.username,
        phones: [user.username],
        sex: user.sex == 1 ? 'male' : 'female',
        modified_time: new Date(),
        location: {
          province: user.province,
          district: user.district,
          ward: user.ward,
          address: user.address
        },
        his_profile: profile.his_profile
      };

      if (user.identity_num) {
        updateProfile.identity_num = user.identity_num;
      }

      if (user.his_profile && user.his_profile.patient_code) {
        updateProfile.his_profile.patient_code = user.his_profile.patient_code;
      }

      var name = user.last_name.trim() + ' ' + user.first_name.trim();
      //console.log("user ",user)
      var strSex = user.sex == 2 ? 'female' : 'male';
      if (
        // profile.name.toUpperCase().indexOf(user.first_name.toUpperCase()) > -1 &&
        // profile.name.toUpperCase().indexOf(user.last_name.toUpperCase()) > -1
        name.toUpperCase().trim() == profile.name.toUpperCase().trim() &&
        strSex == profile.sex &&
        moment(user.birthday).format('DD/MM/YYYY') == moment(profile.birthday).format('DD/MM/YYYY')
      ) {
        // same user
      } else {
        // other user
        var newProfile = {
          user: user._id,
          first_name: user.first_name,
          last_name: user.last_name,
          names: [user.last_name + ' ' + user.first_name],
          name: user.last_name + ' ' + user.first_name,
          birthday: user.birthday,
          phone: user.username,
          phones: [user.username],
          relationship: 'owner',
          sex: user.sex == 1 ? 'male' : 'female',
          location: {
            province: user.province,
            district: user.district,
            ward: user.ward,
            address: user.address
          }
        };

        var created = await ProfileModel.Model.create(newProfile);

        updateProfile.active = false;
        updateProfile.deleted = true;
        // var updated = await ProfileModel.Model.update(
        //   {
        //     _id: profile._id
        //   },
        //   {
        //     $set: updateProfile
        //   }
        // );
      }

      console.log('Profile update ', updateProfile);
      var updated = await ProfileModel.Model.update(
        {
          _id: profile._id
        },
        {
          $set: updateProfile
        }
      );

      console.log('update profile == ', updated);
    }
  } catch (ex) {
    console.error(ex);
  }
}
