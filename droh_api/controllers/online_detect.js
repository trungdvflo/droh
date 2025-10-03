/**
 * Created by Admin on 6/13/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var Validator = require('../helper/validator');
var UserModel = require('../models/user');
var OnlineDetectModel = require('../models/online_detect');
var RedisService = require('../service/redis');
var Error = require('../helper/error');
var mongoose = require('mongoose');
var logModel = {
  funcName: '',
  fileName: 'online_detect',
  type: 'controller'
};
var logObj = '';
var nconf = require('nconf');
nconf
  .argv()
  .env()
  .file({ file: appRoot + '/config/config.json' });
var pingTimeout = 60;
if (nconf.get('ping')) {
  if (nconf.get('ping').timeout) {
    pingTimeout = nconf.get('ping').timeout;
  }
}

var OnelineDetectController = {
  PushDoctorOnline: function(req, res) {
    logModel.funcName = 'PushDoctorOnline';
    logObj = Helper.NewObjLogType(logModel);
    //logger.info("call PushDoctorOnline!!!",logObj);
    try {
      var body = Helper.RequestFormatBody(req, true);
      var data = body.one_health_msg.data;
      if (!data || !data.id) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      var currentDate = Helper.GetCurrentDate();
      var doctor_ping = {
        id: data.id,
        time_stamp: currentDate
      };

      var isExist = false;
      for (var i = 0; i < list_online.length; i++) {
        if (doctor_ping.id == list_online[i].id) {
          list_online[i] = doctor_ping;
          isExist = true;
        }

        if (Helper.DateDiffBySecord(list_online[i].time_stamp, currentDate) > pingTimeout) {
          if (list_online[i].idel == 2) {
            list_online[i].idel = 'idel';
          } else {
            list_online.splice(i, 1);
            i--;
          }
        }
      }

      if (!isExist) {
        list_online.push(doctor_ping);
      }

      res.header('cache-control', 'no-cache');
      UserModel.CheckExistUserByUsername('test', function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, {}, {}, true);
      });

      //Helper.ConsoleLog(JSON.stringify(list_online));
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  GetlistOnline: function(req, res) {
    logModel.funcName = 'GetlistOnlineFromDB';
    logObj = Helper.NewObjLogType(logModel);
    //logger.info("call GetlistOnlineFromDB!!!",logObj);
    try {
      //Helper.ConsoleLog(req.headers);

      var list_online = result[0].list_online;
      var listGet = [];
      var currentDate = Helper.GetCurrentDate();
      //Helper.ConsoleLog("Current : "  +  currentDate);
      //Helper.ConsoleLog('before : ' + JSON.stringify(list_online));
      for (var i = 0; i < list_online.length; i++) {
        var dataDiffSec = Helper.DateDiffBySecord(list_online[i].time_stamp, currentDate);
        Helper.ConsoleLog(dataDiffSec);
        if (dataDiffSec <= pingTimeout) {
          //var mongoID = mongoose.Types.ObjectId();
          list_online[i].id = mongoose.Types.ObjectId(list_online[i].id);
          listGet.push(list_online[i].id);
        } else {
          if (list_online[i].idel == 2) {
            list_online[i].idel = 'idel';
          } else {
            list_online.splice(i, 1);
            i--;
          }
        }
      }

      //Helper.ConsoleLog('after : '+ JSON.stringify(list_online));
      //Helper.ConsoleLog(listGet);
      UserModel.GetListDoctorOnline(listGet, function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        Helper.ResponseFormat(res, true, result, {}, true);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  PushDoctorOnlineIntoDB: function(req, res) {
    logModel.funcName = 'PushDoctorOnlineIntoDB';
    logObj = Helper.NewObjLogType(logModel);
    //logger.info("call PushDoctorOnlineIntoDB!!!",logObj);
    try {
      var body = Helper.RequestFormatBody(req, true);
      var data = body.one_health_msg.data;
      if (!data || !data.id || !data.idel) {
        Helper.ResponseFormat(res, false, {}, Error.GetError('001', 'Request invalid format'));
        return;
      }

      OnlineDetectModel.GetOnline(function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }

        var list_online = result[0].list_online;
        var currentDate = Helper.GetCurrentDate();
        var doctor_ping = {
          id: data.id,
          time_stamp: currentDate,
          status: 'online',
          idel: data.idel
        };

        if (data.idel != 2) {
          doctor_ping.status = 'offline';
        }

        //Helper.ConsoleLog(doctor_ping)
        var isExist = false;
        for (var i = 0; i < list_online.length; i++) {
          if (doctor_ping.id == list_online[i].id) {
            list_online[i] = doctor_ping;
            isExist = true;
          }

          if (Helper.DateDiffBySecord(list_online[i].time_stamp, currentDate) > pingTimeout) {
            //Helper.ConsoleLog(list_online[i])
            if (list_online[i].idel == 2) {
              list_online[i].status = 'idel';
            } else {
              list_online.splice(i, 1);
              i--;
            }
          }
        }

        if (!isExist) {
          list_online.push(doctor_ping);
        }
        //Helper.ConsoleLog(JSON.stringify(list_online));

        OnlineDetectModel.UpdateList(list_online, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          Helper.ResponseFormat(res, true, {}, {}, true);
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  GetlistOnlineFromDB: async function(req, res) {
    logModel.funcName = 'GetlistOnline';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call GetlistOnline!!!', logObj);
    try {
      //Helper.ConsoleLog(req.headers);
      var dataRes = null;
      dataRes = await RedisService.GeTCacheJson('online');
      if (dataRes) {
        console.log('Load cache ===');
        return Helper.ResponseFormat(res, true, dataRes, {}, true);
      }

      OnlineDetectModel.GetOnline(function(err, result) {
        if (err) {
          Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
          return;
        }
        var list_online = result[0].list_online;
        var listGet = [];
        var currentDate = Helper.GetCurrentDate();
        //Helper.ConsoleLog("Current : "  +  currentDate);
        //Helper.ConsoleLog('before : ' + JSON.stringify(list_online));
        for (var i = 0; i < list_online.length; i++) {
          var dataDiffSec = Helper.DateDiffBySecord(list_online[i].time_stamp, currentDate);
          //Helper.ConsoleLog(dataDiffSec);
          if (dataDiffSec <= pingTimeout) {
            //var mongoID = mongoose.Types.ObjectId();
            listGet.push(list_online[i].id);
          } else {
            if (list_online[i].idel != 2) {
              list_online.splice(i, 1);
              i--;
            } else {
              listGet.push(list_online[i].id);
              list_online[i].status = 'idel';
            }
          }
        }
        //Helper.ConsoleLog('after : '+ JSON.stringify(list_online));
        //Helper.ConsoleLog(listGet);
        OnlineDetectModel.UpdateList(list_online, function(err, result) {
          if (err) {
            Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
            return;
          }

          // Get From Cache
          UserModel.GetListDoctorOnline(listGet, function(err, result) {
            if (err) {
              Helper.ResponseFormat(res, false, {}, Error.GetError('002', 'problem with data'));
              return;
            }
            dataRes = JSON.parse(JSON.stringify(result));
            for (var i = 0; i < list_online.length; i++) {
              for (var j = 0; j < dataRes.length; j++) {
                if (dataRes[j]._id == list_online[i].id) {
                  dataRes[j].status = list_online[i].status;
                  dataRes[j].idel = list_online[i].idel;
                }
                if (dataRes[j].status == 'online') {
                  var objTemp = dataRes[j];
                  dataRes[j] = dataRes[0];
                  dataRes[0] = objTemp;
                }
              }
            }
            //var listSortOnline = JSON.parse(JSON.stringify(dataRes))
            /*  dataRes.sort(function (a,b) {
                            return a.status - b.status;
                        });*/
            RedisService.SetCacheJson('online', dataRes);
            Helper.ResponseFormat(res, true, dataRes, {}, true);
            //Helper.ConsoleLog(dataRes[0]);
          });
        });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  GetlistOnlineFromDBPromise: async (req, res, next) => {
    try {
      let dataRes = null;
      dataRes = await RedisService.GeTCacheJson('online');
      if (dataRes) {
        console.log('Load cache ===');
        return Helper.ResponseFormat(res, true, dataRes, {}, true);
      }
      const onlineList = await OnlineDetectModel.GetOnlinePromise();
      if (onlineList.length === 0) {
        return Helper.exceptionHandler(res, new Error('Not found list online please update database'));
      }
      let list_online = onlineList[0]._doc.list_online;
      let listGet = [];
      let currentDate = Helper.GetCurrentDate();
      for (let i = 0; i < list_online.length; i++) {
        let dataDiffSec = Helper.DateDiffBySecord(list_online[i].time_stamp, currentDate);
        if (dataDiffSec <= pingTimeout) {
          listGet.push(list_online[i].id);
        } else {
          if (list_online[i].idel != 2) {
            list_online.splice(i, 1);
            i--;
          } else {
            listGet.push(list_online[i].id);
            list_online[i].status = 'idel';
          }
        }
      }
      const promiseArr = [];
      promiseArr.push(OnlineDetectModel.UpdateListPromise(list_online));
      promiseArr.push(UserModel.GetListDoctorOnlinePromise(listGet));
      const [updatedList, doctorOnline] = await Promise.all(promiseArr);
      dataRes = doctorOnline;
      //console.log(dataRes)
      for (var i = 0; i < list_online.length; i++) {
        for (var j = 0; j < dataRes.length; j++) {
          if (dataRes[j]._id == list_online[i].id) {
            dataRes[j].status = list_online[i].status;
            dataRes[j].idel = list_online[i].idel;
          }
          if (dataRes[j].status == 'online') {
            var objTemp = dataRes[j];
            dataRes[j] = dataRes[0];
            dataRes[0] = objTemp;
          }
        }
      }
      await RedisService.SetCacheJson('online', dataRes);
      return Helper.ResponseFormat(res, true, dataRes, {}, true);
    } catch (error) {
      console.error(error);
      return Helper.exceptionHandler(res, error);
    }
  },
  GetlistOnlineFromDB :async function (req,res) {
    logModel.funcName = "GetlistOnline";
    logObj = Helper.NewObjLogType(logModel);
    logger.info("call GetlistOnline!!!",logObj);
    try{
        //Helper.ConsoleLog(req.headers);
        var dataRes = null;
        dataRes = await RedisService.GeTCacheJson('online')
        if (dataRes){
            console.log("Load cache ===")
            return Helper.ResponseFormat(res,true,dataRes,{},true);
        }
        
        OnlineDetectModel.GetOnline(function (err,result) {
            if(err){
                Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                return;
            }
            var list_online = result[0].list_online;
            var listGet  = [];
            var currentDate = Helper.GetCurrentDate();
            //Helper.ConsoleLog("Current : "  +  currentDate);
            //Helper.ConsoleLog('before : ' + JSON.stringify(list_online));
            for(var i =0 ; i < list_online.length;i++){
                var dataDiffSec = Helper.DateDiffBySecord(list_online[i].time_stamp,currentDate)
                //Helper.ConsoleLog(dataDiffSec);
                if(dataDiffSec <= pingTimeout){
                    //var mongoID = mongoose.Types.ObjectId();
                    listGet.push(list_online[i].id);
                }else {
                    if (list_online[i].idel != 2){
                        list_online.splice(i,1);
                        i--;
                    }else{
                        listGet.push(list_online[i].id);
                        list_online[i].status = "idel";
                    }
                }
            }
            //Helper.ConsoleLog('after : '+ JSON.stringify(list_online));
            //Helper.ConsoleLog(listGet);
            OnlineDetectModel.UpdateList(list_online,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                // Get From Cache
                UserModel.GetListDoctorOnline(listGet,function (err,result) {
                    if(err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }
                    dataRes = JSON.parse( JSON.stringify(result))
                    for(var i =0 ; i < list_online.length;i++){
                        for (var j =0;j < dataRes.length;j++){
                            if (dataRes[j]._id ==  list_online[i].id){
                                dataRes[j].status = list_online[i].status;
                                dataRes[j].idel = list_online[i].idel;
                            }
                            if(dataRes[j].status == "online"){
                                var objTemp = dataRes[j];
                                dataRes[j] = dataRes[0];
                                dataRes[0] = objTemp;
                            }
                        }
                    }
                    //var listSortOnline = JSON.parse(JSON.stringify(dataRes))
                  /*  dataRes.sort(function (a,b) {
                        return a.status - b.status;
                    });*/
                    RedisService.SetCacheJson('online',dataRes)
                    Helper.ResponseFormat(res,true,dataRes,{},true);
                    //Helper.ConsoleLog(dataRes[0]);
                })
            })

        })



    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"))
    }
}
};

module.exports = OnelineDetectController;
