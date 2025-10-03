/**
 * Created by Admin on 3/14/2017.
 */
var request = require('request');
var Helper = require('../helper/helper');
var SoapHelper = require('../helper/soap');
var PushNotification = require('../helper/push_notification');
var Error = require('../helper/error');
var ExportHelper = require('../helper/export_helper');
var TokenSecurity = require('../helper/token_security');
var ErrUtil = require('../error_code');
var Config = require('../config/config.json');
var Constant = require('../constant');
var moment = require('moment');
var ConvertPhone = require('../helper/convert_phone');
// Model
var UserModel = require('../models/user');
var UserModelDB = require('../models/group_user');
var VerifyModel = require('../models/verify_code');
var AccountModel = require('../models/account');
var ImageModel = require('../models/image');
var FireBaseTokenModel = require('../models/firebase_token');
var PaymentHisModel = require('../models/payment_his');
var ProfileModel = require('../models/profile');
var ParaclinicalModel = require('../models/paraclinical');
var OrderModel = require('../models/order');
var VehicleModel = require('../models/locus_vehicle');
var TeamModel = require('../models/locus_team');
// Service
var ProfileController = require('../controllers/profile');
var UserService = require('../service/user');
var SpecialityService = require('../service/speciality');
var ParaclinicalService = require('../service/paraclinical');
var logger = require('../helper/logger');
var randomstring = require('randomstring');
var logControllerUser = {
  funcName: '',
  fileName: 'user',
  type: 'Controller'
};
var Validator = require('../helper/validator');
var logObj = '';
var nconf = require('nconf');
nconf
  .argv()
  .env()
  .file({ file: appRoot + '/config/config.json' });
var mongoose = require('mongoose');
var LogDebug = require('../helper/log_debug');
var CustomError = require('../helper/custom_error');
var LocusService = require('../service/locus');

const _getProfileInfo = profileItem => {
  const patient_code =
    profileItem.his_profile && profileItem.his_profile.patient_code ? profileItem.his_profile.patient_code : null;
  const profile_name = profileItem.name ? profileItem.name : null;
  let information = '';
  if (profile_name && patient_code) {
    information = patient_code + ' - ' + profile_name;
  } else if (profile_name) {
    information = profile_name;
  } else if (patient_code) {
    information = patient_code;
  }
  return information;
};

var users = {
  GetAll: function(req, res) {
    try {
      var options = {};
      var page = req.query.page;
      var user_type = req.query.user_type;
      var staff_type = req.query.staff_type;
      var query = req.query;

      if (page) {
        options.page = page;
      }

      if (user_type) {
        options.user_type = user_type;
      }

      if (staff_type) {
        options.staff_type = staff_type;
      }

      if (query) {
        if (query.status) {
          options.status = query.status;
        }

        if (query.type) {
          options.type = query.type;
        }

        if (query.search) {
          options.search = query.search;
        }

        if (query.from) {
          options.from = query.from;
        }

        if (query.to) {
          options.to = query.to;
        }

        if (query.schedule_status) {
          options.schedule_status = query.schedule_status;
        }

        if (query.searchText) {
          options.searchText = query.searchText;
        }

        if (query.group) {
          options.group = query.group;
        }

        if (query.groups) {
          options.groups = Helper.convertUrlArray(query.groups);
        }

        if (query.show_all) {
          options.show_all = true;
        }

      }

      logControllerUser.funcName = 'getAll';
      logObj = Helper.NewObjLogType(logControllerUser);
      logger.info('call get all!!!', logObj);
      Helper.ConsoleLog('getAll - User Controller', req.headers, req.body);
      UserModel.GetList(function(err, result) {
        //UserModel.GetAlL(function (err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      }, options);
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
        Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
        return;
      }

      UserModel.GetOneByID(
        id,
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }
          Helper.ResponseFormat(res, true, result);
        },
        options
      );
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
        if (type) newUser.type = type;
        //Helper.ConsoleLog(newUser)
        newUser.status = req.query.status || 1;
        if (newUser.type != 1) {
          newUser.birthday = new Date(newUser.birthday);
        } else {
          newUser.token = req.headers.oh_token;
        }
        newUser.created_time = Helper.GetCurrentDate();
        newUser.modified_time = Helper.GetCurrentDate();
        if (!newUser.type) return Helper.ResponseFormat(res, false, {}, Error.GetError('001'));
        if (newUser.group) {
          newUser.connecttions = [
            {
              kind: 'modelGroup',
              item: newUser.group
            }
          ];
        }
        UserModel.Create(newUser, function(err, result) {
          if (err) return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
          Helper.ResponseFormat(res, true, result);
        });
      } else {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('004'));
      }
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
      Helper.HandleError('create', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  CreateShipper: async (req, res) => {
    try {
      logControllerUser.funcName = 'create';
      logObj = Helper.NewObjLogType(logControllerUser);
      var body = Helper.RequestFormatBody(req);
      var newUser = body.one_health_msg.user;
      var type = req.query.type;
      var admin = req.user;

      LogDebug.info('call create shipper!!!', logObj);
      LogDebug.info('create shipper- User Controller', req.headers, req.body);
      if (!newUser) {
        throw new CustomError('004', 'vi');
      }

      if (!newUser.shipper_info || !newUser.shipper_info.license_plate) {
        throw new CustomError('ProblemData', 'vi', 'Biển số xe là bắt buộc');
      }

      if (!newUser.shipper_info.vehicle_name) {
        throw new CustomError('ProblemData', 'vi', 'Tên xe là bắt buộc');
      }

      if (!newUser.shipper_info.start_location) {
        throw new CustomError('ProblemData', 'vi', 'Địa chỉ bắt đầu là bắt buộc');
      }

      if (!newUser.shipper_info.end_location) {
        throw new CustomError('ProblemData', 'vi', 'Địa chỉ kết thúc là bắt buộc');
      }

      if (!newUser.shipper_info.start_time) {
        throw new CustomError('ProblemData', 'vi', 'Thời gian bắt đầu làm việc là bắt buộc');
      }

      if (!newUser.shipper_info.end_time) {
        throw new CustomError('ProblemData', 'vi', 'Thời gian kết thúc làm việc là bắt buộc');
      }

      if (!newUser.shipper_info.title) {
        throw new CustomError('ProblemData', 'vi', 'Chức danh cho nhân viên lấy máu là bắt buộc');
      }

      if (!newUser.shipper_info.skills) {
        throw new CustomError('ProblemData', 'vi', 'Khu vực làm việc là bắt buộc');
      }

      newUser.type = 3; //type 1 => Customer, 2 => Doctor, 3 => Patient, 4 => Staff, 5 => Shipper
      newUser.staff_type = 'SHIPPER';
      //newUser.status                    = req.query.status || 1;
      newUser.birthday = new Date(newUser.birthday);
      newUser.shipper_info.locus_status = 'WAIT_REGIS';
      newUser.created_time = Helper.GetCurrentDate();
      newUser.modified_time = Helper.GetCurrentDate();

      if (!newUser.type) throw new CustomError('001', 'vi');
      if (newUser.group) {
        newUser.connecttions = [
          {
            kind: 'modelGroup',
            item: newUser.group
          }
        ];
      }

      let exists = await UserModel.Model.findOne({ username: newUser.username });
      // if(exists){
      //     throw new CustomError('ProblemData', 'vi', 'Số điện thoại '+ newUser.username + ' đã tồn tại trong hệ thống');
      // }

      //Last User
      let last = await UserModel.Model.findOne({}).sort({ created_time: -1 });
      if (!last) throw new CustomError('ProblemData', 'vi');
      newUser.seq = last.seq + 1;

      //------ Get Vehicle ---------
      let vehicle = await VehicleModel.Model.findById(newUser.shipper_info.vehicle._id);
      if (!vehicle) {
        throw new CustomError('ProblemData', 'vi', 'Không tồn tại phương tiện này');
      }
      //let vehicle = await VehicleModel.GetCurrent();

      //let team = await TeamModel.GetCurrent();
      let team = await TeamModel.Model.findById(newUser.shipper_info.team._id);
      if (!team) {
        throw new CustomError('ProblemData', 'vi', 'Không tồn tại nhóm nhân viên');
      }

      newUser.shipper_info = {
        team: team._id,
        locus_status: 'WAIT_REGIS',
        vehicle: {
          _id: vehicle._id,
          vehicle_name: newUser.shipper_info.vehicle_name,
          license_plate: newUser.shipper_info.license_plate
        },
        operationShift: {
          startTime: newUser.shipper_info.start_time,
          startLocation: {
            address: newUser.shipper_info.start_location.address,
            lat: newUser.shipper_info.start_location.lat,
            lng: newUser.shipper_info.start_location.lng,
            accuracy: 0
          },
          endLocation: {
            address: newUser.shipper_info.end_location.address,
            lat: newUser.shipper_info.end_location.lat,
            lng: newUser.shipper_info.end_location.lng,
            accuracy: 0
          },
          endTime: newUser.shipper_info.end_time
        },
        title: newUser.shipper_info.title,
        skills: newUser.shipper_info.skills,
        date_of_week: newUser.shipper_info.date_of_week || []
      };
      let user = false;
      if (exists) {
        exists.shipper_info = newUser.shipper_info;
        exists.staff_type = 'SHIPPER';
        await UserModel.Model.updateOne({ _id: exists._id }, exists);
        user = exists;
      } else {
        user = await UserModel.Model.create(newUser);
      }

      if (!user) throw new CustomError('ProblemData', 'vi', 'Tạo nhân viên lấy máu không thành công');
      //----------------------------

      //------ Create Shipper --------
      let locusUser = await LocusService.Shipper.Create(user, team._id);
      let update = {
        'shipper_info.locus_user_id': user.username,
        'shipper_info.locus_meta': locusUser
      };

      //Change status
      let statusUser = await LocusService.Shipper.ChangeStatus(user);
      console.log('statusUserstatusUser ===', statusUser);
      update['shipper_info.locus_status'] = statusUser.status.status;

      await UserModel.Model.updateOne({ _id: user._id }, update);
      //------ End Create Shipper ----

      //SMS
      if (locusUser.userId) {
        let sms =
          'Tài khoản đăng nhập Locus: ' +
          locusUser.userId.clientId +
          '/' +
          locusUser.userId.userId +
          '/' +
          locusUser.authToken.token;

        LogDebug.info('SMS =============================');
        LogDebug.info(sms);

        let sms_data = {
          one_health_msg: {
            phones: [user.username],
            content: sms
          }
        };

        Helper.RequestPromise({
          url: Config.droh_api + '/send-sms',
          method: 'POST',
          json: true,
          body: sms_data,
          headers: {
            oh_token: admin.token
          }
        });
      }

      return Helper.ResponseFormat(res, true, locusUser);
    } catch (ex) {
      LogDebug.error(ex);
      Helper.exceptionHandler(res, ex);
    }
  },
  RegLocusShipper: async (req, res) => {
    try {
      logControllerUser.funcName = 'reg locus';
      logObj = Helper.NewObjLogType(logControllerUser);
      //Last User
      let user = await UserModel.Model.findById(req.params.id);
      let admin = req.user;

      if (!user) {
        throw new CustomError('ProblemData', 'vi');
      }

      if (user.shipper_info.locus_status != 'WAIT_REGIS') {
        throw new CustomError('ProblemData', 'vi', 'Tài khoản này đã đăng ký với locus');
      }

      //Create Locus
      let locus_new_user = await LocusService.Shipper.Create(user, user.shipper_info.team);
      if (!locus_new_user) {
        throw new CustomError('ProblemData', 'vi', 'Không thể đăng ký với locus');
      }

      //Change status
      let statusUser = await LocusService.Shipper.ChangeStatus(user);
      let updateData = {
        'shipper_info.locus_status': statusUser.status.status,
        'shipper_info.locus_meta': locus_new_user,
        'shipper_info.locus_user_id': locus_new_user.userId.userId
      };

      let update = await UserModel.Model.updateOne({ _id: user._id }, updateData);

      //SMS
      if (locus_new_user.userId) {
        let sms =
          'Tài khoản đăng nhập Locus: ' +
          locus_new_user.userId.clientId +
          '/' +
          locus_new_user.userId.userId +
          '/' +
          locus_new_user.authToken.token;

        LogDebug.info('SMS =============================');
        LogDebug.info(sms);

        let sms_data = {
          one_health_msg: {
            phones: [user.username],
            content: sms
          }
        };

        Helper.RequestPromise({
          url: Config.droh_api + '/send-sms',
          method: 'POST',
          json: true,
          body: sms_data,
          headers: {
            oh_token: admin.token
          }
        });
      }

      return Helper.ResponseFormat(res, true, update);
    } catch (ex) {
      LogDebug.error(ex);
      Helper.exceptionHandler(res, ex);
    }
  },
  UpdateByID: function(req, res) {
    try {
      logControllerUser.funcName = 'updateByID';
      logObj = Helper.NewObjLogType(logControllerUser);
      logger.info('call updateByID!!!', logObj);
      //Get ID from param
      Helper.ConsoleLog('updateByID - User Controller', req.headers, req.body);
      var id = req.params.id;
      var body = Helper.RequestFormatBody(req);
      var updateUser = body.one_health_msg.user;

      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
        return;
      }

      var validUser = Validator.isUserValid(updateUser);
      if (!validUser.status) {
        console.log(validUser);
        Helper.ResponseFormat(res, false, {}, validUser.error);
        return;
      }
      if (updateUser.group) {
        //console.log("updateUser.group",updateUser.group);
        var groupId = updateUser.group._id || updateUser.group;
        updateUser.connections = [
          {
            kind: 'modelGroup',
            item: groupId
          }
        ];
      }

      function doUpdateUser(id, user) {
        console.log('doUpdateUser');
        UserModel.FindOneAndUpdate(id, user, async function(err, result) {
          if (err) return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));

          console.log('doUpdateUser success');
          console.log('user.password, result.password', user.password, result.password);

          console.log('hello');
          var secret = result._id + Date.now().toString() + result.password;

          updateSecret = {
            secret: secret,
            token: TokenSecurity.GeneraToken(secret, result._id)
          };

          UserModel.Model.update({ _id: result._id }, { $set: updateSecret }).then(success => {
            console.log(success);
          });

          //---------- Change info Shipper ------------
          if (result.staff_type == 'SHIPPER') {
            console.log('============ SHIPPER change info ===========');
            //------ Edit Shipper --------
            //let team = await TeamModel.GetCurrent();
            let locusUser = await LocusService.Shipper.Edit(result, user.shipper_info.team);

            //Change status
            if (
              (user.status == 2 && user.shipper_info.locus_status != 'AVAILABLE') ||
              (user.status != 2 && user.shipper_info.locus_status != 'DISABLE')
            ) {
              LogDebug.info('Change Shipper Locus status ===');
              let statusUser = await LocusService.Shipper.ChangeStatus(result);
              let update = {
                'shipper_info.locus_meta': locusUser,
                'shipper_info.locus_status': statusUser.status.status
              };
              await UserModel.Model.updateOne({ _id: result._id }, update);
            }

            //------ End Shipper ----
          }
          //-------------------------------------------

          Helper.ResponseFormat(res, true, result);
        });
      }

      // Check upload image
      if (updateUser.avatar) {
        ImageModel.FindOneByID(updateUser.avatar.id, function(err, result) {
          if (err) return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
          if (result.length == 0) return Helper.ResponseFormat(res, false, {}, Error.GetError('I002'));
          updateUser.avatar.url = result[0].url;
          updateUser.avatar.type = result[0].type;

          //UserModel.UpdateByID(id,updateUser,function (err,result) {
          if (updateUser.province || updateUser.district || updateUser.ward) {
            if (updateUser.province) {
              if (!updateUser.province.province_id) {
                updateUser.province.province_id = -1;
              }
            } else {
              updateUser.province = {
                province_id: -1
              };
            }

            if (updateUser.district) {
              if (!updateUser.district.district_id) {
                updateUser.district.district_id = -1;
              }
            } else {
              updateUser.district = {
                district_id: -1
              };
            }

            if (updateUser.ward) {
              if (!updateUser.ward.ward_id) {
                updateUser.ward.ward_id = -1;
              }
            } else {
              updateUser.ward = {
                ward_id: -1
              };
            }
            UserService.GetProvinceDistrictWard(
              updateUser.province.province_id,
              updateUser.district.district_id,
              updateUser.ward.ward_id,
              function(err, result) {
                if (err) return Helper.ResponseFormat(res, false, {}, Error.GetError('002'));
                if (result.province) updateUser.province = result.province;
                if (result.district) updateUser.district = result.district;
                if (result.ward) updateUser.ward = result.ward;
                doUpdateUser(id, updateUser);
              }
            );
          } else {
            doUpdateUser(id, updateUser);
          }
        });
      } else {
        if (typeof updateUser.province != 'object' && (updateUser.province || updateUser.district || updateUser.ward)) {
          UserService.GetProvinceDistrictWard(updateUser.province, updateUser.district, updateUser.ward, function(
            err,
            result
          ) {
            if (err) return Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            if (result.province) updateUser.province = result.province;
            if (result.district) updateUser.district = result.district;
            if (result.ward) updateUser.ward = result.ward;
            doUpdateUser(id, updateUser);
          });
        } else {
          doUpdateUser(id, updateUser);
        }
      }
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003'));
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
        Helper.RequestFormatBody(res, false, {}, Error.GetError('004', 'ID invalid'));
        return;
      }

      UserModel.DeleteByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
      Helper.HandleError('deleteByID', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  /* CheckLogin : function (req,res) {
         try{
             logControllerUser.funcName = "CheckLogin";
             logObj = Helper.NewObjLogType(logControllerUser);
             logger.info("call CheckLogin!!!",logObj);
             Helper.ConsoleLog("CheckLogin - User Controller",req.headers,req.body);
             var body  = Helper.RequestFormatBody(req);
             var username = body.one_health_msg.username;
             var password =  body.one_health_msg.password;
             var type =  body.one_health_msg.type;
             var webAdmin = req.query.webAdmin;
             var token = req.header.token;

             if (username != "sysadmin"){
                 if (!Validator.isPhone(username)){
                     Helper.ResponseFormat(res,false,{},Error.GetError("U010","Phone invalid"));
                     return;
                 }
             }


             if (Validator.isEmpty(password)){
                 Helper.ResponseFormat(res,false,{},Error.GetError("U002","Password invalid"));
                 return;
             }

             UserModel.GetByUsernameAndPassword(username,password,function (err,result) {
                 if (err){
                     Helper.ResponseFormat(res, false,{},Error.GetError("002","problem with data"));
                     return;
                 }

                 if (!result){
                     Helper.ResponseFormat(res,false,{ _id : "" },Error("U012","Phone or password invalid, please check again."))
                     return;
                 }

                 if (result.length == 0 ){
                     Helper.ResponseFormat(res,false,{},Error.GetError('005','phone or password invalid'));
                     return;
                 }

                 if (type && type != result[0].type){
                     Helper.ResponseFormat(res,false,{},Error.GetError('005','phone or password invalid'));
                     return;
                 }

                 if (webAdmin && result[0].type != 1 && result[0].type != 4){
                     Helper.ResponseFormat(res,false,{},Error.GetError('U026','User login must be staff or admin'));
                     return;
                 }

                 Helper.ConsoleLog(result[0]._id)
                 var user = result[0];
                 // Check Exit Account
                 AccountModel.FindOneByUserID(user._id,function (err,result) {
                     if (err){
                         Helper.ResponseFormat(res, false,{},Error.GetError("002","problem with data"));
                         return;
                     }

                     if (result.length > 0){

                         Helper.ResponseFormat(res,true,user);
                         return;
                     }

                     if (result.length == 0 ){
                         var account = {
                             user : user._id,
                             balance : 0,
                             //current_payment : "",
                             pendingPayments : []
                         }

                         AccountModel.Create(account,function (err,result) {
                             if(err){
                                 Helper.ResponseFormat(res, false,{},Error.GetError("002","problem with data"));
                                 return;
                             }

                             Helper.ResponseFormat(res,true,user)
                         })
                     }

                 })

             });
         }catch (ex){
             Helper.ResponseFormat(res, false,{},Error.GetError("003","Unknown error") );
             Helper.HandleError("CheckLogin",ex,"User Controller",false);
             logger.error(ex,logObj)
         }
     },*/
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

      if (username != 'sysadmin') {
        if (!Validator.isPhone(username)) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U010', 'Phone invalid'));
          return;
        }
      }

      if (Validator.isEmpty(password)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('U002', 'Password invalid'));
        return;
      }

      UserModel.GetByUsernameAndPassword(username, password, async function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (!result) {
          Helper.ResponseFormat(
            res,
            false,
            { _id: '' },
            Error('U012', 'Phone or password invalid, please check again.')
          );
          return;
        }

        //console.log(result)
        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('005', 'phone or password invalid'));
          return;
        }

        if (type && type != result[0].type) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('005', 'phone or password invalid'));
          return;
        }

        if (result[0].status == 3) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('031', 'account is locked'));
          return;
        }

        if (webAdmin && result[0].type != 1 && result[0].type != 4) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U026', 'User login must be staff or admin'));
          return;
        }

        if (result[0].status == 3) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('030', 'account is locked'));
          return;
        }

        //Helper.ConsoleLog(result[0]._id)
        var user = JSON.parse(JSON.stringify(result[0]));
        // Generate Secret And token
        var secret = user._id + Date.now().toString() + password;

        updateSecret = {
          //secret: secret,
          //token: TokenSecurity.GeneraToken(secret,user._id)
        };

        UserModel.FindOneByID(user._id, async function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('005', 'phone or password invalid'));
            return;
          }

          user = result[0];
          user = JSON.parse(JSON.stringify(user));

          console.log('user.doctor_id ', user.doctor_id);
          if (user.doctor_id) {
            var doctor = await UserModel.Model.findOne(
              { _id: user.doctor_id },
              { username: 1, first_name: 1, last_name: 1 }
            );
            user.doctor = doctor;
            //console.log("doctor ", user.doctor);
          }
          // Check Exit Account
          AccountModel.FindOneByUserID(user._id, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (result.length > 0) {
              if (user.username == 'sysadmin') user.root = true;
              Helper.ResponseFormat(res, true, user);
              return;
            }

            if (result.length == 0) {
              var account = {
                user: user._id,
                balance: 0,
                //current_payment : "",
                pendingPayments: []
              };

              AccountModel.Create(account, function(err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                if (user.username == 'sysadmin') user.root = true;
                Helper.ResponseFormat(res, true, user);
              });
            }
          });
        });

        // UserModel.UpdateByID(user._id, updateSecret, function (err, result) {
        //     if (err) {
        //         Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
        //         return;
        //     }

        //     UserModel.FindOneByID(user._id, function (err, result) {
        //         if (err) {
        //             Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
        //             return;
        //         }

        //         if (result.length == 0) {
        //             Helper.ResponseFormat(res, false, {}, Error.GetError('005', 'phone or password invalid'));
        //             return;
        //         }

        //         user = result[0];
        //         // Check Exit Account
        //         AccountModel.FindOneByUserID(user._id, function (err, result) {
        //             if (err) {
        //                 Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
        //                 return;
        //             }

        //             if (result.length > 0) {

        //                 Helper.ResponseFormat(res, true, user);
        //                 return;
        //             }

        //             if (result.length == 0) {
        //                 var account = {
        //                     user: user._id,
        //                     balance: 0,
        //                     //current_payment : "",
        //                     pendingPayments: []
        //                 }

        //                 AccountModel.Create(account, function (err, result) {
        //                     if (err) {
        //                         Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
        //                         return;
        //                     }

        //                     Helper.ResponseFormat(res, true, user)
        //                 })
        //             }

        //         })
        //     })

        // })
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
        Helper.ResponseFormat(res, false, {}, Error.GetError('U003', 'id invalid'));
        return;
      }

      if (Validator.isEmpty(password)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('U002', 'Password is invalid'));
        return;
      }

      //Get User exist by ID
      UserModel.GetOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (!result || !result[0]) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U005', 'id is not Existed.'));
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
            Error.GetError('U006', 'Can not create passwor,Because password is existed')
          );
          return;
        }

        UserModel.CreatePasswordByID(id, password, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
        });
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
        Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'id invalid'));
        return;
      }

      if (Validator.isEmpty(old_password) || Validator.isEmpty(new_password)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('U002', 'Password is invalid'));
        return;
      }

      if (old_password == new_password) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('U027', 'new password must difference old password'));
        return;
      }

      UserModel.GetOneByID(
        id,
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'id invalid'));
            return;
          }

          if (old_password != result[0].password) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('U002', 'Password is invalid'));
            return;
          }

          UserModel.ChangePasswordByID(id, old_password, new_password, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (!result) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (result.nModified == 0) {
              Helper.ResponseFormat(
                res,
                false,
                {},
                Error.GetError('U027', 'new password must difference old password')
              );
              return;
            }

            Helper.ResponseFormat(res, true, {});
          });
        },
        option
      );
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
        Helper.ResponseFormat(res, false, {}, Error.GetError('U003', 'id invalid'));
        return;
      }

      if (Validator.isEmpty(password)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('U002', 'Password is invalid'));
        return;
      }

      //check verify pin id
      VerifyModel.FindOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (!result) {
          Helper.ResponseFormat(res, false, { verify: 0 }, Error.GetError('VC004', 'pin code not found'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, { verify: 0 }, Error.GetError('VC004', 'pin code not found'));
          return;
        }

        phone = result[0].phone;
        //Check user exsit
        UserModel.CheckExistUserByUsername(phone, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length > 0) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('U004', 'phone is resgisted'));
            return;
          }

          var user = {
            username: phone,
            password: password,
            type: type, // patient,
            status: status
          };
          // true Create user
          UserModel.Create(user, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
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
            AccountModel.Create(account, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              Helper.ResponseFormat(res, true, { _id: newUser.id });
            });
          });
        });
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
      Helper.HandleError('CreatePatientWithPinID', ex, 'User Controller', false);
      logger.error(ex, logObj);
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
        Helper.ResponseFormat(res, false, {}, Error.GetError('U003', 'id invalid'));
        return;
      }

      if (Validator.isEmpty(password)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('U002', 'Password is invalid'));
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
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (!result) {
          Helper.ResponseFormat(res, false, { verify: 0 }, Error.GetError('VC004', 'pin code not found'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, { verify: 0 }, Error.GetError('VC004', 'pin code not found'));
          return;
        }

        var phone = result[0].phone;
        //Check user exsit
        UserModel.CheckExistUserByUsername(phone, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length > 0 && result[0].status == 1) {
            Helper.ResponseFormat(
              res,
              false,
              {},
              Error.GetError('U022', 'phone is resgisted and waiting access from staff.')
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
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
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
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              Helper.ResponseFormat(res, true, { _id: newUser.id });
            });
          });
        });
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
        Helper.ResponseFormat(res, false, {}, Error.GetError('U003', 'User id invalid.'));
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
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U019', 'staff is not exsited'));
          return;
        }

        if (result[0].type != 4 && result[0].type != 1) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U021', 'user is not staff or admin'));
          return;
        }

        var access_by = result[0]._id;
        //Check existed doctor
        UserModel.GetOneByID(
          doctor.id,
          function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (result.length == 0) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('U020', 'doctor is not existed'));
              return;
            }

            if (result[0].type != 2) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('U018', 'user is not doctor'));
              return;
            }

            var password = result[0].password;
            var phone = result[0].username;
            var currentDate = Helper.GetCurrentDate();
            UserModel.FindOneAndUpdate(
              doctor.id,
              { status: doctor.status, access_by: access_by, modified_time: currentDate },
              function(err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  return;
                }

                Helper.ResponseFormat(res, true, result);
                // Send SMS
                if (doctor.status == 2) {
                  var sms = 'Tai khoan cua ban da dc chap nhan';
                  var testNotSendSMS = body.test;
                  SoapHelper.SendSMS(phone, sms, function(err, result) {});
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
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (!result) {
          Helper.ResponseFormat(res, false, { verify: 0 }, Error.GetError('VC004', 'pin code not found'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, { verify: 0 }, Error.GetError('VC004', 'pin code not found'));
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
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          var response = {};
          if (result) {
            response._id = result._id;
            response.status = result.status;
            response.type = result.type;
          }

          Helper.ResponseFormat(res, true, response);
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
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
      Helper.HandleError('CreateDoctorWithPassword', ex, 'User Controller', false);
      logger.error(ex, logObj);
    }
  },
  UpdateInfoDoctor: function(req, res) {
    logControllerUser.funcName = 'UpdateInfoDoctor';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call UpdateInfoDoctor!!!', logObj);
    try {
      var body = Helper.RequestFormatBody(req);
      var doctor_info = body.one_health_msg.doctor_info;
      if (!Validator.isMongoID(doctor_info.id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
        return;
      }

      var valid = Validator.ValidDoctorToCreate(doctor_info);
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      // if valid true
      var doctor = {
        sex: doctor_info.sex,
        first_name: doctor_info.first_name,
        last_name: doctor_info.last_name,
        birthday: doctor_info.birthday,
        status: 1,
        doctor_profile: doctor_info.doctor_profile
      };
      if (doctor_info.avatar) {
        doctor.avatar = doctor_info.avatar;
      }
      UserModel.UpdateByID(doctor_info.id, doctor, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      if (!Validator.isMongoID(speciality.id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
        return;
      }

      UserModel.FindDoctorBySpeciality(speciality.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
        }
      } else {
        query = {};
      }

      if (query.speciality) {
        SpecialityService.CheckExistByCode(query.speciality, function(err, result, err_app) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (err_app) {
            Helper.ResponseFormat(res, false, {}, err_app);
            return;
          }

          var specailityInfo = result[0];
          options.speciality = specailityInfo._id;
          UserModel.GetAllDoctor(function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            Helper.ResponseFormat(res, true, result);
          }, options);
        });
      } else {
        UserModel.GetAllDoctor(function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
        }, options);
      }
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
      var query = req.query;
      var options = {};
      if (page) {
        options.page = page;
      }

      var condition = {};
      if (!searchOption) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      if (searchOption.text_search) {
        var regex = new RegExp(searchOption.text_search);
        condition.$or = [
          { username: { $regex: regex } },
          { last_name: { $regex: regex } },
          { first_name: { $regex: regex } }
        ];
      }

      if (searchOption.type) {
        condition.type = searchOption.type;
      }

      if (searchOption.staff_type) {
        condition.staff_type = searchOption.staff_type;
      }

      if (searchOption.status) {
        condition.status = searchOption.status;
      }

      if (searchOption.date_start) {
        condition.created_time = { $gte: new Date(searchOption.date_start) };
      }

      if (searchOption.date_end) {
        condition.created_time = Object.assign({}, condition.created_time, { $lte: new Date(searchOption.date_end) });
      }

      UserModel.GetAllByCondition(
        condition,
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
        },
        options
      );
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      if (!Validator.isMongoID(speciality.id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('004', 'ID invalid'));
        return;
      }

      var condition = {
        type: 2,
        'doctor_profile.specialities': speciality.id,
        status: 2
      };

      UserModel.GetAllByCondition(condition, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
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
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      if (search.text_seach) {
        var regex = new RegExp(search.text_seach);
        delete search.text_seach;
        search.$or = [
          { username: { $regex: regex } },
          { last_name: { $regex: regex } },
          { first_name: { $regex: regex } }
        ];
      }

      if (search.date_start) {
        search.created_time = { $gte: new Date(search.date_start) };
      }

      if (search.date_end) {
        search.created_time = Object.assign({}, search.created_time, { $lte: new Date(search.date_end) });
      }

      delete search.date_start;
      delete search.date_end;

      Helper.ConsoleLog(search);

      UserModel.GetPageCountByOption(search, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      UserModel.GetDeviceIDByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('DV001', 'Device ID is not exist'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
      if (!valid.status) {
        Helper.ResponseFormat(res, false, {}, valid.error);
        return;
      }
      UserModel.GetOneByID(data.user.id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U003', 'User id invalid'));
          return;
        }

        if (
          !result[0].device_id ||
          result[0].device_id.toString().toUpperCase() != data.device_id.toString().toUpperCase()
        ) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('DV002', 'Device ID invalid'));
          return;
        }

        Helper.ResponseFormat(res, true, {});
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
      //Check User
      /*UserModel.GetOneByID(data.user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                    return;
                }

                if(result.length == 0){
                    Helper.ResponseFormat(res, false, {}, Error.GetError("U003", "User id invalid"));
                    return;
                }

                var userInfo = result[0];
                // Find By Device ID
                var condition = { device_id : data.device_id }
                UserModel.GetAllByCondition(condition,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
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
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            // Update New Device ID for user
                            UserModel.UpdateDeviceID(userInfo._id,data.device_id,function (err,result) {
                                if(err){
                                    Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                    return;
                                }

                                Helper.ResponseFormat(res, true,result);
                            })
                        })
                    }else {
                        // Update New Device ID for user
                        UserModel.UpdateDeviceID(userInfo._id,data.device_id,function (err,result) {
                            if(err){
                                Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
                                return;
                            }

                            Helper.ResponseFormat(res, true,result);
                        })
                    }
                })
            })*/
      UserService.UpdateDeviceIDByID(data.user.id, data.device_id, function(err, result, app_err) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (app_err) {
          Helper.ResponseFormat(res, false, {}, app_err);
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
      Helper.HandleError('GetAllDoctorByStatus', ex, 'User Controller', false);
      logger.error(ex, logObj);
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
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('U003', 'User id invalid'));
          return;
        }

        var userInfo = result[0];
        UserModel.CheckExistHisInfo(data.his_info.his_id, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          if (result.length == 0) {
            UserModel.PushNewHisPatientInfo(userInfo._id, data.his_info, function(err, result) {
              if (err) {
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              if (data.services) {
                ParaclinicalService.ConfrimWithHis(userInfo._id, data.services, function(err, result, app_err) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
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
                Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                return;
              }

              if (data.services) {
                ParaclinicalService.ConfrimWithHis(userInfo._id, data.services, function(err, result, app_err) {
                  if (err) {
                    Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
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
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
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
      if (body.one_health_msg.type) {
        type = body.one_health_msg.type;
      }

      var id = body.one_health_msg.id; //id of pin code
      if (!Validator.isMongoID(id)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('U003', 'id invalid'));
        return;
      }

      if (Validator.isEmpty(password)) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('U002', 'Password is invalid'));
        return;
      }

      VerifyModel.FindOneByID(id, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        if (!result) {
          Helper.ResponseFormat(res, false, { verify: 0 }, Error.GetError('VC004', 'pin code not found'));
          return;
        }

        if (result.length == 0) {
          Helper.ResponseFormat(res, false, { verify: 0 }, Error.GetError('VC004', 'pin code not found'));
          return;
        }

        UserModel.CheckExistUserByUsername(
          result[0].phone,
          function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            if (result.length == 0) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('VC002', 'phone invalid'));
              return;
            }

            var userInfo = result[0];

            Helper.ResponseFormat(res, true, result);
          },
          options
        );
      });
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  getVirtualUser: function(request, response) {
    // Get all user by type (a)
    // Get all user by type, have the same device number (b)
    // return (a - b)
    var data = { type: 2 };
    UserModel.getVirtualUser(data, function(result) {
      Helper.ResponseFormat(response, false, result);
    });
  },
  search: function(request, response) {
    var data = request.body.one_health_msg;
    console.log('usermodel data=============', data);
    return UserModel.search(data, function(result) {
      Helper.ResponseFormat(response, false, result, '');
    });
  },
  getGroup: function(request, response) {
    /*var data = request.body.one_health_msg;
    var data = {
        //deleted : { $ne : 1 },
        type : data.search.type
    }*/
    var data = {};
    UserModelDB.search(data, function(result) {
      Helper.ResponseFormat(response, false, result, '');
    });
  },
  countPatient: function(request, response) {
    let query = request.query || {};

    return UserModel.countPatient(query, function(result) {
      Helper.ResponseFormat(response, false, result);
    });
  },
  countDoctor: function(request, response) {
    return UserModel.countUserByType({ type: 2 }, function(result) {
      Helper.ResponseFormat(response, false, result);
    });
  },
  StatUserByDayMonthYear: function(req, res) {
    logControllerUser.funcName = 'StatPrescriptionByDayMonthYear';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call StatPrescriptionByDayMonthYear!!!', logObj);
    try {
      var query = req.query;
      if (!query) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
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
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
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
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  /*
   * Report user
   */
  ReportUserByDateRange: function(req, res) {
    logControllerUser.funcName = 'ReportUserByDateRange';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call ReportUserByDateRange!!!', logObj);
    try {
      var dateFrom = null;
      var dateTo = null;
      var query = req.query;
      if (query) {
        if (query.fromDate) {
          dateFrom = query.fromDate;
        }

        if (query.toDate) {
          dateTo = query.toDate;
        }
      }
      if (dateFrom) dateFrom = new Date(dateFrom);
      if (dateTo) dateTo = new Date(dateTo);
      UserModel.ReportUserByDateRange(dateFrom, dateTo, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  ReportListUserByDateRange: function(req, res) {
    logControllerUser.funcName = 'ReportListUserByDateRange';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call ReportListUserByDateRange!!!', logObj);
    try {
      var options = {};
      var dateFrom = null;
      var dateTo = null;
      var query = req.query;
      if (query) {
        if (query.fromDate) {
          dateFrom = query.fromDate;
        }

        if (query.toDate) {
          dateTo = query.toDate;
        }

        if (query.page) {
          options.page = query.page;
        }

        if (query.role) {
          if (!Validator.isNumber(query.role)) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
            logger.info('role must be a Number', logObj);
            Helper.ConsoleLog('role must be a Number');
            return;
          }
          options.role = parseInt(query.role);
        }

        if (query.searchvalue) {
          options.searchvalue = query.searchvalue;
        }

        if (query.sort) {
          options.sort = JSON.parse(query.sort);
        }
      }

      console.log('dateFrom ==', dateFrom);
      console.log('dateTo ==', dateTo);
      if (dateFrom) dateFrom = new Date(dateFrom);
      if (dateTo) dateTo = new Date(dateTo);
      UserModel.ReportListUserByDateRange(
        dateFrom,
        dateTo,
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          console.log('userList ==', result);
          var listUserID = result.map(function(item) {
            if (item) return mongoose.Types.ObjectId(item._id);
          });

          /*for (var i=0;i < result.length;i++){
                    listUserID.push(mongoose.Types.ObjectId(result[i]._id))
                }*/

          var listUser = JSON.parse(JSON.stringify(result));
          var currentOpts = options;
          PaymentHisModel.ReportAccountByListUserID(listUserID, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            var listStatPayments = result;
            for (var i = 0; i < listUser.length; i++) {
              var user = listUser[i];
              listUser[i].balance = 0;
              if (listUser[i].account) {
                listUser[i].balance = listUser[i].account.balance || 0;
              }

              listUser[i].credit_used = 0;
              for (var j = 0; j < listStatPayments.length; j++) {
                var payment = listStatPayments[j];
                if (payment._id.toString() == listUser[i]._id.toString()) {
                  listUser[i].credit_used = Math.abs(payment.credit_used);
                }
              }
            }

            console.log('5 = ', new Date());
            if (currentOpts.sort) {
              console.log('currentOpts.sort', currentOpts.sort);
              for (const key in currentOpts.sort) {
                if (currentOpts.sort[key]) {
                  console.log('currentOpts.sort[key]', currentOpts.sort[key]);
                  if (currentOpts.sort[key] == 1) {
                    listUser.sort(function(a, b) {
                      return a[key] - b[key];
                    });
                  } else {
                    listUser.sort(function(a, b) {
                      return b[key] - a[key];
                    });
                  }
                  break;
                }
              }
            }
            console.log('4 = ', new Date());

            Helper.ResponseFormat(res, true, listUser, {}, true);
          });
        },
        options
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  CountPageUserByDateRange: function(req, res) {
    logControllerUser.funcName = 'CountPageUserByDateRange';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call CountPageUserByDateRange!!!', logObj);
    try {
      var options = {};
      var dateFrom = null;
      var dateTo = null;
      var query = req.query;
      if (query) {
        if (query.fromDate) {
          dateFrom = query.fromDate;
        }

        if (query.toDate) {
          dateTo = query.toDate;
        }

        if (query.role) {
          if (!Validator.isNumber(query.role)) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
            logger.info('role must be a Number', logObj);
            Helper.ConsoleLog('role must be a Number');
            return;
          }
          options.role = parseInt(query.role);
        }

        if (query.searchvalue) {
          options.searchvalue = query.searchvalue;
        }
      }

      if (dateFrom) dateFrom = new Date(dateFrom);
      if (dateTo) dateTo = new Date(dateTo);
      UserModel.CountPageUserByDateRange(
        dateFrom,
        dateTo,
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, result);
        },
        options
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  ReportExcelUserByDateRange: function(req, res) {
    logControllerUser.funcName = 'StatPrescriptionByDayMonthYear';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call StatPrescriptionByDayMonthYear!!!', logObj);
    try {
      var options = {
        showAll: 1
      };
      var dateFrom = null;
      var dateTo = null;
      var query = req.query;
      if (query) {
        if (query.fromDate) {
          dateFrom = query.fromDate;
        }

        if (query.toDate) {
          dateTo = query.toDate;
        }

        if (query.role) {
          if (!Validator.isNumber(query.role)) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
            logger.info('role must be a Number', logObj);
            Helper.ConsoleLog('role must be a Number');
            return;
          }
          options.role = parseInt(query.role);
        }

        if (query.searchvalue) {
          options.searchvalue = query.searchvalue;
        }

        if (query.sort) {
          options.sort = JSON.parse(query.sort);
        }
      }
      if (dateFrom) dateFrom = new Date(dateFrom);
      if (dataTo) dateTo = new Date(dateTo);
      Helper.ConsoleLog(options);
      UserModel.ReportListUserByDateRange(
        dateFrom,
        dateTo,
        function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          var listUserID = [];
          for (var i = 0; i < result.length; i++) {
            listUserID.push(mongoose.Types.ObjectId(result[i]._id));
          }

          var listUser = JSON.parse(JSON.stringify(result));
          PaymentHisModel.ReportAccountByListUserID(listUserID, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }

            var listStatPayments = result;
            for (var i = 0; i < listUser.length; i++) {
              var user = listUser[i];
              listUser[i].credit_used = 0;
              for (var j = 0; j < listStatPayments.length; j++) {
                var payment = listStatPayments[j];
                if (payment._id.toString() == listUser[i]._id.toString()) {
                  listUser[i].credit_used = Math.abs(payment.credit_used);
                }
              }
            }

            var listData = [];
            for (var i = 0; i < listUser.length; i++) {
              var user = listUser[i];
              var objData = {};
              (objData['Mã người dùng'] = user._id.toString()),
                (objData['Tên Khách hàng'] =
                  (user.first_name ? user.first_name : '') + ' ' + (user.first_name ? user.first_name : ''));
              objData['Ngày sinh'] = user.birthday;
              objData['Giới Tinh'] = 'Không xác định';
              objData['Số Dư'] = 0;
              if (user.account) {
                objData['Số Dư'] = user.account.balance;
              }

              objData['Số Credit Dùng'] = user.credit_used;
              if (user.sex == 1) {
                objData['Giới Tinh'] = 'Nam';
              }
              if (user.sex == 2) {
                objData['Giới Tinh'] = 'Nữ';
              }
              objData['Email'] = user.email ? user.email : '';
              objData['Số điện thoại'] = user.username;
              objData['Ngày tham gia'] = user.created_time;
              objData['Nhóm'] = '';
              switch (user.type) {
                case 3:
                  objData['Nhóm'] = 'Khách hàng';
                  break;
                case 2:
                  objData['Nhóm'] = 'Bác Sĩ';
                  break;
                case 2:
                  objData['Nhóm'] = 'Nhân viên';
                  break;
                case 1:
                  objData['Nhóm'] = 'Quản trị viên';
                  break;
              }
              listData.push(objData);
            }
            Helper.ConsoleLog(JSON.stringify(listData));
            if (listData.length > 0) {
              var filename = 'nguoidung';
              ExportHelper.writeExcel(listData, filename, function(err, result) {
                if (err) {
                  Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
                  Helper.ConsoleLog(err);
                  logger.error(err, logObj);
                  return;
                }

                var resEnd = {
                  url: '/excel/' + result
                };
                Helper.ResponseFormat(res, true, resEnd);
              });
            } else {
              Helper.ConsoleLog('Parse Data fail');
              Helper.ResponseFormat(res, false, {});
            }
          });
        },
        options
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  GetPageCount: function(req, res) {
    logControllerUser.funcName = 'GetPageCount';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('call GetPageCount!!!', logObj);
    try {
      var options = {};
      var user_type = req.query.user_type;
      var query = req.query;
      var options = {};

      if (user_type) {
        options.user_type = user_type;
      }

      if (query) {
        if (query.status) {
          options.status = query.status;
        }

        if (query.type) {
          options.type = query.type;
        }

        if (query.search) {
          options.search = query.search;
        }

        if (query.from) {
          options.from = query.from;
        }

        if (query.to) {
          options.to = query.to;
        }

        if (query.schedule_status) {
          options.schedule_status = query.schedule_status;
        }
      }

      UserModel.GetPageCountByOptionV2(function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      }, options);
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  CountUser: function(req, res) {
    logControllerUser.funcName = 'CountUser';
    logObj = Helper.NewObjLogType(logControllerUser);
    logger.info('CountUser!!!', logObj);
    try {
      var query = req.query;
      var options = {};
      if (query) {
        if (query.type) {
          options.type = query.type;
        }

        if (query.status) {
          options.status = query.status;
        }

        if (query.from) {
          options.from = query.from;
        }

        if (options.to) {
          options.to = query.to;
        }
      }

      UserModel.CountUser(function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result);
      }, options);
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  getVirtualUser: function(request, response) {
    // Get all user by type (a)
    // Get all user by type, have the same device number (b)
    // return (a - b)
    var data = { type: 2 };
    UserModel.getVirtualUser(data, function(result) {
      Helper.ResponseFormat(response, false, result);
    });
  },
  search: function(request, response) {
    var data = request.body.one_health_msg;
    console.log('usermodel data=============', data);
    return UserModel.search(data, function(result) {
      Helper.ResponseFormat(response, false, result, '');
    });
  },
  getGroup: function(request, response) {
    /*var data = request.body.one_health_msg;
        var data = {
            //deleted : { $ne : 1 },
            type : data.search.type
        }*/
    var data = {};
    UserModelDB.search(data, function(result) {
      Helper.ResponseFormat(response, false, result, '');
    });
  },
  countPatient: function(request, response) {
    return UserModel.countUserByType({ type: 3 }, function(result) {
      Helper.ResponseFormat(response, false, result);
    });
  },
  countDoctor: function(request, response) {
    return UserModel.countUserByType({ type: 2 }, function(result) {
      Helper.ResponseFormat(response, false, result);
    });
  },
  Test: async function() {
    var users = await UserModel.Model.find({
      $or: [{ type: 1 }, { type: 4 }]
    });
    users.forEach(async user => {
      var secret = user.secret;

      updateSecret = {
        secret: secret,
        token: TokenSecurity.GeneraToken(secret, user._id)
      };

      var id = user._id;
      delete user._id;
      var updated = await UserModel.Model.update({ _id: user._id }, { $set: updateSecret });
      console.log(updated);
    });
  },
  CheckExsit: async function(req, res, next) {
    try {
      var params = req.params;
      var query = req.query;
      var showDetail = false;
      if (!params || !params.phone)
        return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'en'));
      var feilds = { _id: 1, username: 1 };
      if (query.show_detail) {
        feilds = { password: 0, token: 0, secret: 0 };
      }

      var newphone = ConvertPhone.ChangeNewNumber(params.phone);
      var cond = {
        username: params.phone
      };

      if (newphone != params.phone)
        cond = {
          $or: [{ username: params.phone }, { username: newphone }]
        };

      var user = await UserModel.Model.findOne(cond, feilds);
      if (!user) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('IdInvalid'));
      user = JSON.parse(JSON.stringify(user));
      if (query.get_profile) {
        var profiles = await ProfileModel.Model.find({ user: user._id, deleted: { $ne: true } });
        user.profiles = profiles;
      }

      Helper.successHandler(res, true, 200, user);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  },
  FindByUserName: async function(req, res, next) {
    let username = req.params['username'];

    if (!username) {
      return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));
    }
    try {
      const selectUserFields = {
        _id: 1,
      };

      let userFind = await UserModel.Model.findOne({ $or: [{ username: username }, { username2: username }] })
        .select(selectUserFields)
        .lean();
      
      let accountBalance = await AccountModel.Model.findOne({ user : userFind._id })

      if (!accountBalance) {
        return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('Không tìm thấy thông tin tài khoản', 'en'));
      }

      if (!userFind) {
        return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('Không tìm thấy thông tin người dùng', 'en'));
      }

      userFind.balance = accountBalance.balance;

      let condition = { user: userFind._id, deleted: false, active: true };

      let profiles = await ProfileModel.Model.find(condition).lean();

      if (profiles && profiles.length > 0) {
        userFind.profiles = [...profiles].map(profileItem => ({
          ...profileItem,
          information: _getProfileInfo(profileItem)
        }));
      }

      return Helper.successHandler(res, true, 200, userFind);
    } catch (error) {
      console.error(error);
      return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  },
  CreateUserNoPassword: async function(req, res, next) {
    try {
      var data = req.body.one_health_msg;
      var user = req.user;
      var query = req.query;
      if (!data || !data.username) return Helper.successHandler(res, false, 403, {});

      var newphone = ConvertPhone.ChangeNewNumber(data.username);
      var cond = {
        username: data.username
      };

      if (newphone != data.username)
        cond = {
          $or: [{ username: data.username }, { username: newphone }]
        };
      var existed = await UserModel.Model.findOne(cond);

      if (existed) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ExistUser', 'en'));
      if (data.type == 1) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ExistUser', 'en'));
      data.status = 1;
      if (!data.type) data.type = 3; // Patient
      data.wait_regis = true;
      if (data.name) {
        var info = ProfileController.ConvertNameToLastFrist(data.name);
        data.last_name = info.last_name.trim();
        data.first_name = info.first_name.trim();
      }

      data.username2 = newphone;
      var createUser = await UserModel.Model.create(data);
      if (!createUser) Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));

      // Generatoken
      var secret = createUser._id + new Date().getTime() + createUser.password;
      var token = TokenSecurity.GeneraToken(secret, createUser._id);
      var updated = await UserModel.Model.update(
        { _id: createUser._id },
        {
          secret: secret,
          token: token
        }
      );
      var account = await AccountModel.Model.create({
        user: createUser._id,
        balance: 0,
        //current_payment : "",
        pendingPayments: []
      });

      if (!query.no_profile) {
        var url = '/users/:id';
        var server = Config.droh_api;
        var user = {
          first_name: createUser.first_name,
          last_name: createUser.last_name,
          birthday: createUser.birthday,
          province: createUser.province.province_id,
          district: createUser.district.district_id,
          ward: createUser.ward.ward_id,
          address: createUser.address,
          sex: createUser.sex
        };

        var createOwner = await Helper.RequestPromise({
          url: server + url.replace(':id', createUser._id),
          method: 'PUT',
          headers: {
            oh_token: token
          },
          body: {
            one_health_msg: {
              user: user
            }
          },
          json: true
        });
      } else {
        // var url = '/profiles'
        // var server = Config.droh_api;
        // var listUser = await Helper.RequestPromise({
        //     url: server + url,
        //     method: 'GET',
        //     headers: {
        //         oh_token: token
        //     },
        //     json: true
        // })
      }

      if (query.action) {
        if (query.action == 'pluspoint') {
          var otherInvoiceCode = data.plus_point.invoice_code + '-' + moment().format('DDMMYYYY');
          otherInvoiceCode = otherInvoiceCode.toUpperCase();
          if (!data.plus_point.invoice_code) otherInvoiceCode = '';

          var rate = Constant.MONEY_PER_POINT || Config.plusPoint.prePay;
          var point = Math.floor(data.plus_point.amount / rate);
          var route = '/api/pointAccount/balance/:id';
          var url = Config.droh_api + route.replace(':id', createUser._id);
          var plustpoint = await Helper.RequestPromise({
            url: url,
            method: 'PUT',
            headers: {
              oh_token: user.token
            },
            body: {
              one_health_msg: {
                point: point,
                type: data.plus_point.type || 'promotion',
                invoice_code: otherInvoiceCode,
                amount: data.plus_point.amount,
                note: data.plus_point.note
              }
            },
            json: true
          });

          console.log('pluspoint == ', plustpoint);
        }
      }

      console.log('=======createOwner =====', createOwner);

      // Create Profile Owner
      // var newProfile = new ProfileModel.Model({
      //     name  : createUser.last_name + ' ' + createUser.first_name,
      //     last_name : createUser.last_name,
      //     first_name : createUser.first_name,
      //     phone : createUser.username,
      //     phones : [createUser.username],
      //     relationship : 'owner',
      //     location : {
      //         province : createUser.province,
      //         district : createUser.district,
      //         ward : createUser.ward,
      //         address : createUser.address
      //     },
      //     sex : createUser.sex == 1 ? 'male' : 'female'
      // })

      // var profileCreated = await ProfileModel.Model.create(profileCreated);

      Helper.successHandler(res, true, 200, createUser);
      NotiUseAPP(token);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProfileData', 'en'));
    }
  },
  AddSerivce: async function(req, res, next) {
    try {
      var data = req.body.one_health_msg;
      var user = req.user;
      var query = req.query;

      var userExchange = await UserModel.Model.findOne({ username: data.username });

      console.log('AddSerivce userExchange:' + JSON.stringify(userExchange));

      if (!data || !data.username) return Helper.successHandler(res, false, 403, {});

      console.log('AddSerivce:' + JSON.stringify(data));

      if (query.action) {
        if (query.action == 'pluspoint') {
          var url = '/api/exchange/:id';
          var server = Config.droh_api;
          var createOwner = await Helper.RequestPromise({
            url: server + url.replace(':id', data.idservice),
            method: 'PUT',
            headers: {
              oh_token: userExchange.token
            },
            body: {
              one_health_msg: {}
            },
            json: true
          });
        }
      }

      console.log(createOwner);

      Helper.successHandler(res, true, 200, {});
    } catch (ex) {
      console.log('AddSerivce ex:' + ex);
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProfileData', 'en'));
    }
  },
  UpdateByPhone: async function(req, res, next) {
    try {
      var params = req.params;
      var data = req.body.one_health_msg;
      var userReq = req.user;
      var query = req.query;
      if (!params || !params.phone || !data)
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en'));

      console.log('params.phone == ', params.phone);
      var newphone = ConvertPhone.ChangeNewNumber(data.username);
      var cond = { username: params.phone, deleted: { $ne: true } };
      if (newphone != params.phone)
        cond = {
          $or: [{ username: params.phone }, { username: newphone }],
          deleted: { $ne: true }
        };
      var user = await UserModel.Model.findOne(cond);
      if (!user) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('IdInvalid'));

      if (data.name) {
        var info = ProfileController.ConvertNameToLastFrist(data.name);
        data.last_name = info.last_name.trim();
        data.first_name = info.first_name.trim();
      }

      var user = await UserModel.Model.findOneAndUpdate({ _id: user._id }, { $set: data }, { new: true });

      if (data.province && data.district && data.ward) {
        var url = '/users/:id';
        var server = Config.droh_api;
        var userUpdate = {
          first_name: user.first_name,
          last_name: user.last_name,
          birthday: user.birthday,
          province: user.province.province_id,
          district: user.district.district_id,
          ward: user.ward.ward_id,
          address: user.address,
          sex: user.sex
        };

        var createOwner = await Helper.RequestPromise({
          url: server + url.replace(':id', user._id),
          method: 'PUT',
          headers: {
            oh_token: user.token
          },
          body: {
            one_health_msg: {
              user: userUpdate
            }
          },
          json: true
        });
      }

      if (query.action) {
        if (query.action == 'pluspoint') {
          var otherInvoiceCode = data.plus_point.invoice_code + '-' + moment().format('DDMMYYYY');
          otherInvoiceCode = otherInvoiceCode.toUpperCase();
          if (!data.plus_point.invoice_code) otherInvoiceCode = '';
          console.log('data ==', data);
          var rate = Constant.MONEY_PER_POINT || Config.plusPoint.prePay;
          var point = Math.round(data.plus_point.amount / rate);
          var route = '/api/pointAccount/balance/:id';
          var url = Config.droh_api + route.replace(':id', user._id);
          var plustpoint = await Helper.RequestPromise({
            url: url,
            method: 'PUT',
            headers: {
              oh_token: userReq.token
            },
            body: {
              one_health_msg: {
                point: point,
                type: data.plus_point.type || 'promotion',
                invoice_code: otherInvoiceCode,
                amount: data.plus_point.amount,
                note: data.plus_point.note
              }
            },
            json: true
          });

          console.log('pluspoint == ', plustpoint);
        }
      }

      Helper.successHandler(res, true, 200, {});
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    }
  },
  FindUser: async function(req, res, next) {
    try {
      var query = req.query || {};
      var profile = null;
      if (!query.phone && !query.patient_code)
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat'));
      var condition = {};
      if (query.phone) {
        var newPhone = ConvertPhone.ChangeNewNumber(query.phone);
        if (newPhone != query.phone) {
          condition['$or'] = [{ username: query.phone }, { username: newPhone }, { username2: newPhone }];
        } else {
          condition['username'] = query.phone;
        }

        console.log('condition ', condition);
        // return list profile
        var userFind = await UserModel.Model.findOne(condition, { _id: 1, username: 1 });
        console.log('userFind ', userFind);
        if (userFind) {
          var profiles = await ProfileModel.Model.find({
            deleted: { $ne: true },
            active: true,
            user: userFind._id
          });

          return Helper.successHandler(res, true, 200, { profiles: profiles });
        }
      }

      if (query.patient_code && !query.source) {
        // Find Profile
        profile = await ProfileModel.Model.findOne({
          'his_profile.patient_code': query.patient_code,
          deleted: { $ne: true }
        });
        if (profile) condition['_id'] = profile.user;
      }
      var dataRes = {
        patient_code: profile.his_profile && profile.his_profile.patient_code ? profile.his_profile.patient_code : '',
        name: profile.name,
        sex: profile.sex,
        birthday: profile.birthday,
        phone: profile.phone,
        location: profile.location,
        exam: []
      };

      var user = await UserModel.Model.findOne(condition);
      if (query.show_service_pack && user) {
        // Show order and service pack booked.
        var filterOrder = {
          categoryType: { $in: ['examination'] },
          order_status: 'registed',
          close: { $ne: true },
          his_service_pack_code: { $ne: null },
          profile: profile._id
        };

        if (query.close_conclusion) {
          // closed exam
          filterOrder['close'] = true;
        }

        if (query.conclusion) {
          // Filter conclusion exam
          var para = await ParaclinicalModel.Model.find({
            'services.type': 'primary',
            categoryType: 'examination',
            paraclinical_status: 'done',
            'services.his_status': 'complete'
          });

          if (para && para.length > 0) {
            var orderIds = [];
            para.forEach(item => {
              if (item.order && orderIds.indexOf(item.order) == -1) orderIds.push(item.order);
            });

            if (orderIds.length > 0) {
              filterOrder['_id'] = { $in: orderIds };
            }
          }
        }

        console.log('filterOrder ', filterOrder);

        var orders = await OrderModel.Model.aggregate([
          {
            $match: filterOrder
          },
          {
            $sort: { created_time: -1 }
          },
          {
            $lookup: {
              from: 'health_service',
              localField: 'service',
              foreignField: '_id',
              as: 'service'
            }
          },
          {
            $unwind: {
              path: '$service',
              preserveNullAndEmptyArrays: true
            }
          }
        ]);

        if (orders && orders.length > 0) {
          orders.forEach(item => {
            dataRes.exam.push({
              order_id: item._id,
              order_code: item.code,
              service_code: item.service.code,
              name: item.service.title
            });
          });
        }

        return Helper.successHandler(res, true, 200, dataRes);
      }

      return Helper.successHandler(res, true, 200, dataRes);
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    }
  },
  GetUserInstalled: async function(req, res, next) {
    try {
      let query = req.query || {};

      let aggregate = [
        {
          $match: {
            $and: [{ created_time: { $gte: new Date(query.from) } }, { created_time: { $lte: new Date(query.to) } }]
          }
        }
      ];

      if (query.device_id) {
        aggregate.push({ $group: { _id: '$device_id' } });
      }

      aggregate.push({ $count: 'total_user' });

      let count = await UserModel.Model.aggregate(aggregate);

      return Helper.successHandler(res, true, 200, {
        user_count: count && count.length !== 0 ? count[0].total_user || 0 : 0
      });
    } catch (error) {
      console.error(error);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    }
  },
  GetUserInstalledDailyMonth: async function(req, res, next) {
    try {
      let query = req.query || {};
      let list = [];
      let aggregate = [
        {
          $match: {
            $and: [{ created_time: { $gte: new Date(query.from) } }, { created_time: { $lte: new Date(query.to) } }]
          }
        }
      ];

      if (query.type === 'week') {
        aggregate.push({ $group: { _id: { $dayOfWeek: '$created_time' }, total: { $sum: 1 } } });
        numOfTime = 7;
      } else if (query.type === 'month') {
        aggregate.push({ $group: { _id: { $dayOfMonth: '$created_time' }, total: { $sum: 1 } } });
        if (query.to && typeof query.to === 'string') {
          numOfTime = query.to.substring(8, 10);
        }
      } else {
        aggregate.push({ $group: { _id: { $substr: ['$created_time', 5, 2] }, total: { $sum: 1 } } });
        numOfTime = 12;
      }

      aggregate.push({ $sort: { _id: 1 } });

      for (let i = 0; i < numOfTime; i++) {
        list.push('0');
      }

      let result = await UserModel.Model.aggregate(aggregate);

      if (result && result.length !== 0) {
        result.forEach(item => {
          if (item._id) {
            list[Number(item._id - 1)] = item.total;
          }
        });
      }
      return Helper.successHandler(res, true, 200, { listUserMonth: list || [] });
    } catch (error) {
      console.error(error);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    }
  },
  GetUserInstalled: async function(req, res, next) {
    try {
      let query = req.query || {};

      let aggregate = [
        {
          $match: {
            $and: [{ created_time: { $gte: new Date(query.from) } }, { created_time: { $lte: new Date(query.to) } }]
          }
        }
      ];

      if (query.device_id) {
        aggregate.push({ $group: { _id: '$device_id' } });
      }

      aggregate.push({ $count: 'total_user' });

      let count = await UserModel.Model.aggregate(aggregate);

      return Helper.successHandler(res, true, 200, {
        user_count: count && count.length !== 0 ? count[0].total_user || 0 : 0
      });
    } catch (error) {
      console.error(error);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    }
  },
  GetUserInstalledDailyMonth: async function(req, res, next) {
    try {
      let query = req.query || {};
      let aggregate = [
        {
          $match: {
            $and: [{ created_time: { $gte: new Date(query.from) } }, { created_time: { $lte: new Date(query.to) } }]
          }
        },
        // {
        //     $group : {
        //         _id : "$device_id",
        //         created_time : { $last :  '$created_time' }
        //     }
        // },
        {
          $group: {
            _id: { $substr: ['$created_time', 5, 2] },
            total: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ];
      let list = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      let result = await UserModel.Model.aggregate(aggregate);
      if (result && result.length !== 0) {
        result.forEach(item => {
          if (item._id) {
            list[Number(item._id - 1)] = item.total;
          }
        });
      }
      return Helper.successHandler(res, true, 200, { listUserMonth: list || [] });
    } catch (error) {
      console.error(error);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData'));
    }
  }
};

//users.Test().then((result) =>{});

function NotiUseAPP(token) {
  var pathRegister = '/api/contact/register';
  var fullRegisterURL = Config.social_api_server + pathRegister;
  request(
    {
      method: 'GET',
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
}
module.exports = users;
