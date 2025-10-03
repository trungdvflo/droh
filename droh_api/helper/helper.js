/**
 * Created by Admin on 3/14/2017.
 */
// Log
var mongoose = require('mongoose');
var randomstring = require('randomstring');
var logger = require('./logger');
var Validator = require('./validator');
var OHHelper = require('./oh_card');
var RequestUtil = require('./request_util');
var request = require('request');
var listPhone = require('../convert_phone_number');
var LogDebug = require('./log_debug');
var LogV3 = require('./log_v3')
var fs = require('fs');
var logHelper = {
  funcName: '',
  fileName: 'helper',
  type: 'helper'
};
var logObj = '';
var nconf = require('nconf');
nconf
  .argv()
  .env()
  .file({ file: appRoot + '/config/config.json' });

var imageConf = nconf.get('image');
var separateFolder = '\\';
if (nconf.get('separateFolder')) {
  separateFolder = nconf.get('separateFolder');
}
var url = 'localhost/';
var physical_path = 'C:' + separateFolder + 'inetpub' + separateFolder + 'wwwroot' + separateFolder;
var Config = require('../config/config.json');
const ErrorHandle = require('./error_handle');
if (imageConf) {
  if (imageConf.url) {
    url = imageConf.url;
  }

  if (imageConf.physical_path) {
    physical_path = imageConf.physical_path;
  }
}
var ResponseFormat = function (res, isResSuccess, dataSend, errorCode, notWriteLog, version) {
  logHelper.funcName = 'ResponseFormat';
  logObj = NewObjLogType(logHelper);
  logger.info('call ResponseFormat!!!', logObj);
  var jsonResult = {
    error: null,
    result: 'false',
    one_health_msg: {}
  };
  LogV3.info(jsonResult)
  try {
    // Check Res
    if (!res) {
      return false;
    }

    var isSuccess = 'false';
    var dataRes = null;
    var error = null;

    if (isResSuccess) {
      isSuccess = 'true';
    }

    if (dataSend) {
      dataRes = dataSend;
    }

    if (errorCode) {
      error = errorCode;
    }

    jsonResult = {
      error: error,
      result: isSuccess,
      one_health_msg: dataRes
    };

    // console.log("jsonResult ==", jsonResult);
  } catch (ex) {
    logger.error(ex, logObj);
  }

  if (res.version) {
    jsonResult.version = res.version;
  }

  notWriteLog = true;
  if (!notWriteLog) {
    ConsoleLog(JSON.stringify(jsonResult));
    logger.info(JSON.stringify(jsonResult));
  }

  if (jsonResult.result == 'false') {
    if (!res.headersSent) {
      return res.status(500).send(jsonResult);
    }
  } else {
    if (!res.headersSent) {
      return res.status(200).send(jsonResult);
    }
  }

  return true;
};
var ConsoleLog = function (funcName, reqHeader, reqbody) {
  try {
    return 'false';
    logHelper.funcName = 'ConsoleLog';
    logObj = NewObjLogType(logHelper);
    logger.info('call ConsoleLog!!!', logObj);

    if (funcName) {
      ConsoleLog('function: ' + funcName);
    } else {
      ConsoleLog('function is null or undefined');
    }

    if (reqHeader) {
      ConsoleLog('header: ', reqHeader);
    } else {
      ConsoleLog('header is null or undefined');
    }

    if (reqbody) {
      ConsoleLog('body: ', reqbody);
    } else {
      ConsoleLog('body is null or undefined');
    }
  } catch (ex) {
    logger.error(ex, logObj);
  }
};

var ConsoleLogValue = function (funcName, key, value) {
  try {
    logHelper.funcName = 'ConsoleLogValue';
    logObj = NewObjLogType(logHelper);
    logger.info('call ConsoleLogValue!!!', logObj);

    if (funcName) {
      ConsoleLog('function: ' + funcName);
    } else {
      ConsoleLog('function is null or undefined');
    }

    if (key) {
      ConsoleLog('%s value: ', key);
      ConsoleLog(value);
    } else {
      ConsoleLog('key is null or undefined');
    }
  } catch (ex) {
    logger.error(ex, logObj);
  }
};

var HandleError = function (funcName, err, strType, isCheckValueVar, varValue, varName) {
  try {
    logHelper.funcName = 'HandleError';
    logObj = NewObjLogType(logHelper);
    logger.info('call HandleError!!!', logObj);

    if (strType) {
      ConsoleLog('type: %s', strType);
    }
    if (funcName) {
      ConsoleLog('function: %s error!!!', funcName);
    }
    if (err) {
      console.error(err);
    }
    if (isCheckValueVar) {
      if (varName) {
        ConsoleLog('%s value:', varName);
        ConsoleLog(varValue);
      }
    }
  } catch (ex) {
    logger.error(ex, logObj);
  }
};

var GetCurrentDate = function () {
  try {
    logHelper.funcName = 'GetCurrentDate';
    logObj = NewObjLogType(logHelper);
    //logger.info("call GetCurrentDate!!!",logObj);

    var currentDate = new Date();
    //currentDate = new Date(currentDate.setMinutes(currentDate.getMinutes()-currentDate.getTimezoneOffset()));
    return currentDate;
  } catch (ex) {
    logger.error(ex, logObj);
  }
};

var DateDiffBySecord = function (start, end) {
  logHelper.funcName = 'DateDiffBySecord';
  logObj = NewObjLogType(logHelper);
  //logger.info("call DateDiffBySecord!!!",logObj);
  var duration = -1;
  try {
    duration = end.getTime() / 1000 - start.getTime() / 1000;
    duration = Math.round(duration);
  } catch (ex) {
    ConsoleLog(ex);
    logger.error(ex, logObj);
  }
  return duration;
};

var RequestFormatBody = function (req, notShowConsole) {
  //default result false req will be reject
  var result = {
    result: false,
    one_health_msg: {}
  };
  try {
    logHelper.funcName = 'RequestFormatBody';
    logObj = NewObjLogType(logHelper);
    logger.info('call RequestFormatBody!!!', logObj);

    if (!req) {
      return result;
    }
    if (req.body) {
      if (!notShowConsole) {
        logger.info(JSON.stringify(req.body), logObj);
        ConsoleLog(JSON.stringify(req.body));
      }
    }
    if (!notShowConsole) {
      ConsoleLog(req.body);
    }

    if (!req.body) {
      return result;
    }

    if (!req.body.one_health_msg) {
      result = {
        result: true,
        one_health_msg: {}
      };
      return result;
    }

    result = {
      result: true,
      one_health_msg: req.body.one_health_msg
    };
  } catch (ex) {
    ConsoleLog(ex);
    logger.error(ex, logObj);
  }
  return result;
};

var NewObjLogType = function (params) {
  try {
    var logObj = {
      function: 'Unknown',
      type: 'App',
      file: 'Unknown'
    };
    if (params) {
      if (params.funcName && params.fileName && params.type) {
        var typeFun = 'App';
        switch (params.type.trim().toLowerCase()) {
          case 'model':
            typeFun = 'Model';
            break;
          case 'controller':
            typeFun = 'Controller';
            break;
          case 'service':
            typeFun = 'Service';
            break;
          case 'helper':
            typeFun = 'Helper';
            break;
          case 'soap':
            typeFun = 'Soap';
            break;
          case 'validator':
            typeFun = 'Validator';
            break;
          case 'push-notification':
            typeFun = 'push-notification';
            break;
          case 'transaction':
            typeFun = 'transaction';
            break;
          case 'token-security':
            typeFun = 'token-security';
            break;
          case '1pay_service':
            typeFun = 'token-1pay_service';
            break;
          default:
            typeFun = 'App';
            break;
        }

        logObj = {
          function: params.funcName,
          type: typeFun,
          file: params.fileName
        };
      }
    }
  } catch (ex) {
    ConsoleLog(ex);
    logger.error({ function: 'NewObjLogType' }, ex);
  }
  return logObj;
};

var RandomBetween = function (min, max) {
  return Math.floor(Math.random() * (max - min)) + min;
};

var config = 'debug';
if (nconf.get('deloy')) {
  var deloy = nconf.get('deloy');
  if (deloy.type) {
    config = deloy.type;
  }
}
var ConsoleLog = function (mess, param) {
  if (config == 'debug') {
    if (param) {
      console.log(mess, param);
    } else {
      console.log(mess);
    }
  }
};

var FindDateFromToByType = function (type, day, month, year) {
  var objReturn = {
    status: false,
    data: {
      fromDate: null,
      toDate: null
    }
  };

  try {
    if (!type) {
      objReturn.status = false;
      return objReturn;
    }

    if (!year) {
      year = GetCurrentDate().getFullYear();
    }

    if (!month) {
      month = GetCurrentDate().getMonth() + 1;
    }

    if (!day) {
      day = GetCurrentDate().getDate();
    }
    //2017-06-21T09:33:52.826Z
    var strDate = year + '-' + month + '-' + day + ' 00:00:00.000Z';
    var dateValue = null;
    var fromDate = dateValue;
    var toDate = null;
    if (!Validator.isDate(strDate)) {
      objReturn.status = false;
      return objReturn;
    }

    switch (type.toString().toLowerCase()) {
      case 'day':
        dateValue = new Date(strDate);
        fromDate = new Date(strDate);
        toDate = new Date(dateValue.setDate(dateValue.getDate() + 1));
        break;
      case 'month':
        strDate = year + '-' + month + '-' + '01' + ' 00:00:00.000Z';
        dateValue = new Date(strDate);
        fromDate = new Date(strDate);
        toDate = new Date(dateValue.setMonth(dateValue.getMonth() + 1));
        break;
      case 'year':
        strDate = year + '-' + '01' + '-' + '01' + ' 00:00:00.000Z';
        dateValue = new Date(strDate);
        fromDate = new Date(strDate);
        toDate = new Date(dateValue.setYear(dateValue.getYear() + 1));
        break;
    }

    objReturn.status = true;
    objReturn.data.fromDate = fromDate;
    objReturn.data.toDate = toDate;
    ConsoleLog(JSON.stringify(objReturn));
  } catch (ex) {
    ConsoleLog(ex);
    objReturn.status = false;
    return objReturn;
  }

  return objReturn;
};

var ConvertDateToJavaISO = function (dateObj) {
  try {
    var strDate = dateObj.toISOString();
    strDate = strDate.substr(0, strDate.indexOf('.'));
    var timezone = dateObj.getTimezoneOffset();
    var gmcTimezone = Math.floor(timezone / -60);
    var strTimeZone = '';
    ConsoleLog(gmcTimezone);
    if (Math.abs(gmcTimezone) < 10) {
      strTimeZone = '0' + gmcTimezone;
    } else {
      strTimeZone = gmcTimezone.toString();
    }

    if (parseFloat(timezone) < 0) {
      strDate = strDate + '+' + strTimeZone + ':00';
    } else {
      strDate = strDate + '-' + strTimeZone + ':00';
    }
    return strDate;
  } catch (ex) {
    ConsoleLog(ex);
    return new Date().toISOString();
  }
};

var CheckFolder = function () {
  // Check folder images
  console.log('Check folder when start app!');
  console.log(appRoot + separateFolder + 'logs' + separateFolder + 'pharmacy');
  if (!fs.existsSync(physical_path)) {
    physical_path = 'C:' + separateFolder + 'inetpub' + separateFolder + 'wwwroot' + separateFolder;
    return;
  }

  if (!fs.existsSync(appRoot + separateFolder + 'logs')) {
    fs.mkdirSync(appRoot + separateFolder + 'logs');
  }

  if (!fs.existsSync(appRoot + separateFolder + 'logs' + separateFolder + 'pharmacy')) {
    fs.mkdirSync(appRoot + separateFolder + 'logs' + separateFolder + 'pharmacy');
  }

  // Check folder images
  if (!fs.existsSync(physical_path + 'images')) {
    fs.mkdirSync(physical_path + 'images');
  }

  if (!fs.existsSync(physical_path + 'images' + separateFolder + 'diploma')) {
    fs.mkdirSync(physical_path + 'images' + separateFolder + 'diploma');
  }

  if (!fs.existsSync(physical_path + 'images' + separateFolder + 'question')) {
    fs.mkdirSync(physical_path + 'images' + separateFolder + 'question');
  }

  if (!fs.existsSync(physical_path + 'images' + separateFolder + 'service')) {
    fs.mkdirSync(physical_path + 'images' + separateFolder + 'service');
  }

  if (!fs.existsSync(physical_path + 'images' + separateFolder + 'service' + separateFolder + 'banner')) {
    fs.mkdirSync(physical_path + 'images' + separateFolder + 'service' + separateFolder + 'banner');
  }

  if (!fs.existsSync(physical_path + 'images' + separateFolder + 'service' + separateFolder + 'icon')) {
    fs.mkdirSync(physical_path + 'images' + separateFolder + 'service' + separateFolder + 'icon');
  }

  if (!fs.existsSync(physical_path + 'images' + separateFolder + 'service' + separateFolder + 'img')) {
    fs.mkdirSync(physical_path + 'images' + separateFolder + 'service' + separateFolder + 'img');
  }

  if (!fs.existsSync(physical_path + 'images' + separateFolder + 'group_service')) {
    fs.mkdirSync(physical_path + 'images' + separateFolder + 'group_service');
  }

  if (!fs.existsSync(physical_path + 'images' + separateFolder + 'group_service' + separateFolder + 'icon')) {
    fs.mkdirSync(physical_path + 'images' + separateFolder + 'group_service' + separateFolder + 'icon');
  }

  if (!fs.existsSync(physical_path + 'images' + separateFolder + 'promotion')) {
    fs.mkdirSync(physical_path + 'images' + separateFolder + 'promotion');
  }

  if (!fs.existsSync(physical_path + 'images' + separateFolder + 'voucher')) {
    fs.mkdirSync(physical_path + 'images' + separateFolder + 'voucher');
  }

  if (!fs.existsSync(physical_path + 'images' + separateFolder + 'practice_certificate')) {
    fs.mkdirSync(physical_path + 'images' + separateFolder + 'practice_certificate');
  }

  if (!fs.existsSync(physical_path + 'images' + separateFolder + 'order')) {
    fs.mkdirSync(physical_path + 'images' + separateFolder + 'order');
    fs.mkdirSync(physical_path + 'images' + separateFolder + 'order' + separateFolder + 'feedback');
  }
};

var ReturnTypeExtraNotiToAction = function (type) {
  if (type) {
    type = type.toString() || '';
  }
  var action = '';
  switch (type) {
    case '1':
      action = 'info';
      break;
    case '2':
      action = 'call';
      break;
    case '3':
      action = 'cancel-call';
      break;
    case '4':
      action = 'chat';
      break;
    case '5':
      action = 'new-prescription';
      break;
    case '6':
      action = 'napas';
      break;
    case '7':
      action = 'promotion';
      break;
    case '8':
      action = 'new-paraclinical';
      break;
    case '9':
      action = 'active-doctor';
      break;
    case '10':
      action = 'new-question';
      break;
    case '11':
      action = 'new-answer';
      break;
    case '12':
      action = 'cash-in-doctor';
      break;
    case '13':
      action = 'pay-prescription';
      break;
    case '14':
      action = 'pay-paraclinical';
      break;
    case '15':
      action = 'logout';
      break;
    case '16':
      action = 'result-paraclinical';
      break;
    case '17':
      action = 'oh-card';
      break;
    case '18':
      action = 'rating-doctor';
      break;
    case '20':
      action = 'request-callback';
      break;
    case '21':
      action = 'new-paraclinical';
      break;
    case '22':
      action = 'topup';
      break;
    case '23':
      action = 'new-appointment';
      break;
    case '24':
      action = 'confirm-appointment';
      break;
    case '25':
      action = 'cancel-appointment';
      break;
    case '26':
      action = 'cash-in-appointment';
      break;
    case '27':
      action = 'refund-appointment';
      break;
    case '28':
      action = 'payment-refund';
      break;
    case '29':
      action = 'doctor-close-chat';
      break;
    case '30':
      action = 'pay-service-success';
      break;
    case '31':
      action = 'confirm-service-admin';
      break;
    case '32':
      action = 'cancel-service-admin';
      break;
    case '33':
      action = 'success-service';
      break;
    case '34':
      action = 'remind-online';
      break;
    case '35':
      action = 'remind-missed-cal';
      break;
    case '36':
      action = 'refer-speciality';
      break;
    case '37':
      action = 'cancel-prescription';
      break;
    case '38':
      action = 'schedule_appointment';
      break;

    case '200':
      action = 'apply-promotion';
      break;

    case '400':
      action = 'takeblood-customer';
      break;
    case '201':
      action = 'recharge';
      break;
    case '701':
      action = 'cancel_prescription';
      break;
    case '700':
      action = 'prescription_waitting';
      break;
    case '702':
      action = 'prescription_confirm';
      break;
    case '705':
      action = 'lucky_money';
      break;
    case '1001':
      action = 'his_thuho_ngoaitru';
      break;
    case '1002':
      action = 'his_tamung_noitru';
      break;
    case '1003':
      action = 'refund_from_his';
      break;
    case '1004':
      action = 'his_thuho_toathuoc';
      break;
    case '1005':
      action = 'his_thanhtoan_xuatvien';
      break;
    case '1006':
      action = 'call_video_schedule';
      break;
    case '1007':
      action = 'call_video_schedule_doctor';
      break;
  }

  return action;
};

var revestTagname = function (params = []) {
  var length = params.length,
    i = 0,
    keys = [];
  if (!length) return keys;

  for (i; i < length; ++i) {
    const chars = params[i];
    var j = 0,
      lengthChar = chars.length,
      key = '';

    while (j < lengthChar) {
      if (j == 0) key = chars.charAt(j);
      else key += chars.charAt(j);
      keys.push(key);
      j++;
    }

    if (i == length - 1) return keys;
  }
};

var removeDiacritics = function (str) {
  var defaultDiacriticsRemovalMap = [
    {
      base: 'A',
      letters:
        '\u0041\u24B6\uFF21\u00C0\u00C1\u00C2\u1EA6\u1EA4\u1EAA\u1EA8\u00C3\u0100\u0102\u1EB0\u1EAE\u1EB4\u1EB2\u0226\u01E0\u00C4\u01DE\u1EA2\u00C5\u01FA\u01CD\u0200\u0202\u1EA0\u1EAC\u1EB6\u1E00\u0104\u023A\u2C6F'
    },
    { base: 'AA', letters: '\uA732' },
    { base: 'AE', letters: '\u00C6\u01FC\u01E2' },
    { base: 'AO', letters: '\uA734' },
    { base: 'AU', letters: '\uA736' },
    { base: 'AV', letters: '\uA738\uA73A' },
    { base: 'AY', letters: '\uA73C' },
    {
      base: 'B',
      letters: '\u0042\u24B7\uFF22\u1E02\u1E04\u1E06\u0243\u0182\u0181'
    },
    {
      base: 'C',
      letters: '\u0043\u24B8\uFF23\u0106\u0108\u010A\u010C\u00C7\u1E08\u0187\u023B\uA73E'
    },
    {
      base: 'D',
      letters: '\u0044\u24B9\uFF24\u1E0A\u010E\u1E0C\u1E10\u1E12\u1E0E\u0110\u018B\u018A\u0189\uA779'
    },
    { base: 'DZ', letters: '\u01F1\u01C4' },
    { base: 'Dz', letters: '\u01F2\u01C5' },
    {
      base: 'E',
      letters:
        '\u0045\u24BA\uFF25\u00C8\u00C9\u00CA\u1EC0\u1EBE\u1EC4\u1EC2\u1EBC\u0112\u1E14\u1E16\u0114\u0116\u00CB\u1EBA\u011A\u0204\u0206\u1EB8\u1EC6\u0228\u1E1C\u0118\u1E18\u1E1A\u0190\u018E'
    },
    { base: 'F', letters: '\u0046\u24BB\uFF26\u1E1E\u0191\uA77B' },
    {
      base: 'G',
      letters: '\u0047\u24BC\uFF27\u01F4\u011C\u1E20\u011E\u0120\u01E6\u0122\u01E4\u0193\uA7A0\uA77D\uA77E'
    },
    {
      base: 'H',
      letters: '\u0048\u24BD\uFF28\u0124\u1E22\u1E26\u021E\u1E24\u1E28\u1E2A\u0126\u2C67\u2C75\uA78D'
    },
    {
      base: 'I',
      letters:
        '\u0049\u24BE\uFF29\u00CC\u00CD\u00CE\u0128\u012A\u012C\u0130\u00CF\u1E2E\u1EC8\u01CF\u0208\u020A\u1ECA\u012E\u1E2C\u0197'
    },
    { base: 'J', letters: '\u004A\u24BF\uFF2A\u0134\u0248' },
    {
      base: 'K',
      letters: '\u004B\u24C0\uFF2B\u1E30\u01E8\u1E32\u0136\u1E34\u0198\u2C69\uA740\uA742\uA744\uA7A2'
    },
    {
      base: 'L',
      letters:
        '\u004C\u24C1\uFF2C\u013F\u0139\u013D\u1E36\u1E38\u013B\u1E3C\u1E3A\u0141\u023D\u2C62\u2C60\uA748\uA746\uA780'
    },
    { base: 'LJ', letters: '\u01C7' },
    { base: 'Lj', letters: '\u01C8' },
    { base: 'M', letters: '\u004D\u24C2\uFF2D\u1E3E\u1E40\u1E42\u2C6E\u019C' },
    {
      base: 'N',
      letters: '\u004E\u24C3\uFF2E\u01F8\u0143\u00D1\u1E44\u0147\u1E46\u0145\u1E4A\u1E48\u0220\u019D\uA790\uA7A4'
    },
    { base: 'NJ', letters: '\u01CA' },
    { base: 'Nj', letters: '\u01CB' },
    {
      base: 'O',
      letters:
        '\u004F\u24C4\uFF2F\u00D2\u00D3\u00D4\u1ED2\u1ED0\u1ED6\u1ED4\u00D5\u1E4C\u022C\u1E4E\u014C\u1E50\u1E52\u014E\u022E\u0230\u00D6\u022A\u1ECE\u0150\u01D1\u020C\u020E\u01A0\u1EDC\u1EDA\u1EE0\u1EDE\u1EE2\u1ECC\u1ED8\u01EA\u01EC\u00D8\u01FE\u0186\u019F\uA74A\uA74C'
    },
    { base: 'OI', letters: '\u01A2' },
    { base: 'OO', letters: '\uA74E' },
    { base: 'OU', letters: '\u0222' },
    { base: 'OE', letters: '\u008C\u0152' },
    { base: 'oe', letters: '\u009C\u0153' },
    {
      base: 'P',
      letters: '\u0050\u24C5\uFF30\u1E54\u1E56\u01A4\u2C63\uA750\uA752\uA754'
    },
    { base: 'Q', letters: '\u0051\u24C6\uFF31\uA756\uA758\u024A' },
    {
      base: 'R',
      letters: '\u0052\u24C7\uFF32\u0154\u1E58\u0158\u0210\u0212\u1E5A\u1E5C\u0156\u1E5E\u024C\u2C64\uA75A\uA7A6\uA782'
    },
    {
      base: 'S',
      letters: '\u0053\u24C8\uFF33\u1E9E\u015A\u1E64\u015C\u1E60\u0160\u1E66\u1E62\u1E68\u0218\u015E\u2C7E\uA7A8\uA784'
    },
    {
      base: 'T',
      letters: '\u0054\u24C9\uFF34\u1E6A\u0164\u1E6C\u021A\u0162\u1E70\u1E6E\u0166\u01AC\u01AE\u023E\uA786'
    },
    { base: 'TZ', letters: '\uA728' },
    {
      base: 'U',
      letters:
        '\u0055\u24CA\uFF35\u00D9\u00DA\u00DB\u0168\u1E78\u016A\u1E7A\u016C\u00DC\u01DB\u01D7\u01D5\u01D9\u1EE6\u016E\u0170\u01D3\u0214\u0216\u01AF\u1EEA\u1EE8\u1EEE\u1EEC\u1EF0\u1EE4\u1E72\u0172\u1E76\u1E74\u0244'
    },
    { base: 'V', letters: '\u0056\u24CB\uFF36\u1E7C\u1E7E\u01B2\uA75E\u0245' },
    { base: 'VY', letters: '\uA760' },
    {
      base: 'W',
      letters: '\u0057\u24CC\uFF37\u1E80\u1E82\u0174\u1E86\u1E84\u1E88\u2C72'
    },
    { base: 'X', letters: '\u0058\u24CD\uFF38\u1E8A\u1E8C' },
    {
      base: 'Y',
      letters: '\u0059\u24CE\uFF39\u1EF2\u00DD\u0176\u1EF8\u0232\u1E8E\u0178\u1EF6\u1EF4\u01B3\u024E\u1EFE'
    },
    {
      base: 'Z',
      letters: '\u005A\u24CF\uFF3A\u0179\u1E90\u017B\u017D\u1E92\u1E94\u01B5\u0224\u2C7F\u2C6B\uA762'
    },
    {
      base: 'a',
      letters:
        '\u0061\u24D0\uFF41\u1E9A\u00E0\u00E1\u00E2\u1EA7\u1EA5\u1EAB\u1EA9\u00E3\u0101\u0103\u1EB1\u1EAF\u1EB5\u1EB3\u0227\u01E1\u00E4\u01DF\u1EA3\u00E5\u01FB\u01CE\u0201\u0203\u1EA1\u1EAD\u1EB7\u1E01\u0105\u2C65\u0250'
    },
    { base: 'aa', letters: '\uA733' },
    { base: 'ae', letters: '\u00E6\u01FD\u01E3' },
    { base: 'ao', letters: '\uA735' },
    { base: 'au', letters: '\uA737' },
    { base: 'av', letters: '\uA739\uA73B' },
    { base: 'ay', letters: '\uA73D' },
    {
      base: 'b',
      letters: '\u0062\u24D1\uFF42\u1E03\u1E05\u1E07\u0180\u0183\u0253'
    },
    {
      base: 'c',
      letters: '\u0063\u24D2\uFF43\u0107\u0109\u010B\u010D\u00E7\u1E09\u0188\u023C\uA73F\u2184'
    },
    {
      base: 'd',
      letters: '\u0064\u24D3\uFF44\u1E0B\u010F\u1E0D\u1E11\u1E13\u1E0F\u0111\u018C\u0256\u0257\uA77A'
    },
    { base: 'dz', letters: '\u01F3\u01C6' },
    {
      base: 'e',
      letters:
        '\u0065\u24D4\uFF45\u00E8\u00E9\u00EA\u1EC1\u1EBF\u1EC5\u1EC3\u1EBD\u0113\u1E15\u1E17\u0115\u0117\u00EB\u1EBB\u011B\u0205\u0207\u1EB9\u1EC7\u0229\u1E1D\u0119\u1E19\u1E1B\u0247\u025B\u01DD'
    },
    { base: 'f', letters: '\u0066\u24D5\uFF46\u1E1F\u0192\uA77C' },
    {
      base: 'g',
      letters: '\u0067\u24D6\uFF47\u01F5\u011D\u1E21\u011F\u0121\u01E7\u0123\u01E5\u0260\uA7A1\u1D79\uA77F'
    },
    {
      base: 'h',
      letters: '\u0068\u24D7\uFF48\u0125\u1E23\u1E27\u021F\u1E25\u1E29\u1E2B\u1E96\u0127\u2C68\u2C76\u0265'
    },
    { base: 'hv', letters: '\u0195' },
    {
      base: 'i',
      letters:
        '\u0069\u24D8\uFF49\u00EC\u00ED\u00EE\u0129\u012B\u012D\u00EF\u1E2F\u1EC9\u01D0\u0209\u020B\u1ECB\u012F\u1E2D\u0268\u0131'
    },
    { base: 'j', letters: '\u006A\u24D9\uFF4A\u0135\u01F0\u0249' },
    {
      base: 'k',
      letters: '\u006B\u24DA\uFF4B\u1E31\u01E9\u1E33\u0137\u1E35\u0199\u2C6A\uA741\uA743\uA745\uA7A3'
    },
    {
      base: 'l',
      letters:
        '\u006C\u24DB\uFF4C\u0140\u013A\u013E\u1E37\u1E39\u013C\u1E3D\u1E3B\u017F\u0142\u019A\u026B\u2C61\uA749\uA781\uA747'
    },
    { base: 'lj', letters: '\u01C9' },
    { base: 'm', letters: '\u006D\u24DC\uFF4D\u1E3F\u1E41\u1E43\u0271\u026F' },
    {
      base: 'n',
      letters: '\u006E\u24DD\uFF4E\u01F9\u0144\u00F1\u1E45\u0148\u1E47\u0146\u1E4B\u1E49\u019E\u0272\u0149\uA791\uA7A5'
    },
    { base: 'nj', letters: '\u01CC' },
    {
      base: 'o',
      letters:
        '\u006F\u24DE\uFF4F\u00F2\u00F3\u00F4\u1ED3\u1ED1\u1ED7\u1ED5\u00F5\u1E4D\u022D\u1E4F\u014D\u1E51\u1E53\u014F\u022F\u0231\u00F6\u022B\u1ECF\u0151\u01D2\u020D\u020F\u01A1\u1EDD\u1EDB\u1EE1\u1EDF\u1EE3\u1ECD\u1ED9\u01EB\u01ED\u00F8\u01FF\u0254\uA74B\uA74D\u0275'
    },
    { base: 'oi', letters: '\u01A3' },
    { base: 'ou', letters: '\u0223' },
    { base: 'oo', letters: '\uA74F' },
    {
      base: 'p',
      letters: '\u0070\u24DF\uFF50\u1E55\u1E57\u01A5\u1D7D\uA751\uA753\uA755'
    },
    { base: 'q', letters: '\u0071\u24E0\uFF51\u024B\uA757\uA759' },
    {
      base: 'r',
      letters: '\u0072\u24E1\uFF52\u0155\u1E59\u0159\u0211\u0213\u1E5B\u1E5D\u0157\u1E5F\u024D\u027D\uA75B\uA7A7\uA783'
    },
    {
      base: 's',
      letters:
        '\u0073\u24E2\uFF53\u00DF\u015B\u1E65\u015D\u1E61\u0161\u1E67\u1E63\u1E69\u0219\u015F\u023F\uA7A9\uA785\u1E9B'
    },
    {
      base: 't',
      letters: '\u0074\u24E3\uFF54\u1E6B\u1E97\u0165\u1E6D\u021B\u0163\u1E71\u1E6F\u0167\u01AD\u0288\u2C66\uA787'
    },
    { base: 'tz', letters: '\uA729' },
    {
      base: 'u',
      letters:
        '\u0075\u24E4\uFF55\u00F9\u00FA\u00FB\u0169\u1E79\u016B\u1E7B\u016D\u00FC\u01DC\u01D8\u01D6\u01DA\u1EE7\u016F\u0171\u01D4\u0215\u0217\u01B0\u1EEB\u1EE9\u1EEF\u1EED\u1EF1\u1EE5\u1E73\u0173\u1E77\u1E75\u0289'
    },
    { base: 'v', letters: '\u0076\u24E5\uFF56\u1E7D\u1E7F\u028B\uA75F\u028C' },
    { base: 'vy', letters: '\uA761' },
    {
      base: 'w',
      letters: '\u0077\u24E6\uFF57\u1E81\u1E83\u0175\u1E87\u1E85\u1E98\u1E89\u2C73'
    },
    { base: 'x', letters: '\u0078\u24E7\uFF58\u1E8B\u1E8D' },
    {
      base: 'y',
      letters: '\u0079\u24E8\uFF59\u1EF3\u00FD\u0177\u1EF9\u0233\u1E8F\u00FF\u1EF7\u1E99\u1EF5\u01B4\u024F\u1EFF'
    },
    {
      base: 'z',
      letters: '\u007A\u24E9\uFF5A\u017A\u1E91\u017C\u017E\u1E93\u1E95\u01B6\u0225\u0240\u2C6C\uA763'
    }
  ];

  var diacriticsMap = {};
  for (var i = 0; i < defaultDiacriticsRemovalMap.length; i++) {
    var letters = defaultDiacriticsRemovalMap[i].letters;
    for (var j = 0; j < letters.length; j++) {
      diacriticsMap[letters[j]] = defaultDiacriticsRemovalMap[i].base;
    }
  }

  return str
    ? str.replace(/[^\u0000-\u007E]/g, function (a) {
      return diacriticsMap[a] || a;
    })
    : null;
};

var replaceTabKeyword = function (str) {
  return str.toLowerCase().split(' ');
};

var checkSpecialCharacters = function (str) {
  var regex = /^[a-zA-Z0-9]*$/;
  return regex.test(str);
};

var SearchName = function (keyword) {
  //var keyword = query.keyword || '';
  //var conditions = {};
  var filter = null;

  if (keyword) {
    if (keyword.length == 1 && !checkSpecialCharacters(keyword)) {
      return '';
    }

    filter = replaceTabKeyword(keyword);
    console.log(' filer name', filter);
  }

  return filter;
};

var FormatCode = function (collectionName) {
  collectionName = collectionName.toString().toLowerCase();
  var strFormat = 'OH';

  switch (collectionName.trim()) {
    case 'users':
      strFormat = 'KH';
      break;
    case 'accounts':
      strFormat = 'AC';
      break;
    case 'appointments':
      strFormat = 'AP';
      break;
    case 'call_history':
      strFormat = 'CALL-';
      break;
    case 'firebase_token':
      strFormat = 'FBS';
      break;
    case 'group_health_service':
      strFormat = 'GHS';
      break;
    case 'group_users':
      strFormat = 'GU';
      break;
    case 'health_service':
      strFormat = 'HS';
      break;
    case 'images':
      strFormat = 'IMG';
      break;
    case 'medica_records':
      strFormat = 'MRD';
      break;
    case 'napas_payment':
      strFormat = 'NAPAS';
      break;
    case 'news':
      strFormat = 'NEW';
      break;
    case 'oh_card':
      strFormat = 'OH';
      break;
    case 'order':
      strFormat = 'SV';
      break;
    case 'paraclinical':
      strFormat = 'CLS';
      break;
    case 'payment_his':
      strFormat = 'PAY';
      break;
    case 'prescriptions':
      strFormat = 'PRE';
      break;
    case 'question_answer':
      strFormat = 'QA';
      break;
    case 'rate':
      strFormat = 'RATE';
      break;
    case 'room_chat':
      strFormat = 'ROOM';
      break;
    case 'schedule':
      strFormat = 'SCH';
      break;
    case 'specialities':
      strFormat = 'SP';
      break;
    case 'symptons':
      strFormat = 'SYM';
      break;
    case 'invoices':
      strFormat = 'INV';
      break;
    case 'invoice_items':
      strFormat = 'INT';
      break;
    case 'series_exam':
      strFormat = 'SR';
      break;
    case 'schedule_appointments':
      strFormat = 'SA';
      break;
    case 'profiles':
      strFormat = 'PRO';
      break;
  }

  return strFormat;
};

var FormatCodeSeq = (collectionName, seq) => {
  var prefix = FormatCode(collectionName);
  var code = seq.toString();
  while (code.length < 6) {
    code = '0' + code;
  }

  code = prefix + code;
  return code;
};

var HookForSchema = function (schema, collectionName) {
  schema.pre('save', function (next) {
    console.log('pre create ');
    var self = this;
    console.log('Save ', self.isNew);
    if (self.isNew) {
      var code = FormatCode(collectionName);
      OHHelper.GenCodeBySeq(collectionName, 'seq', code + '', function (err, result) {
        if (err) {
          console.log('error ', err);
          next(err);
          return;
        }

        console.log('result ', result);
        if (result) {
          self.code = result.code;
          self.seq = result.seq;
          next();
        } else {
          var error = new Error('Gen code error');
          next(error);
        }
      });
    } else {
      next();
    }
  });
  return schema;
};

var GenCodeBySeq = function (seq, format) {
  var sCount = seq.toString();
  format = format || '';
  while (sCount.length < 6) {
    sCount = '0' + sCount;
  }
  return format + sCount;
};

var ScriptAutoGenCode = function (model) {
  if (!model) return false;
  var collectionName = model.collection.name;
  model
    .find()
    .sort({ seq: -1 })
    .limit(1)
    .exec(function (err, result) {
      if (err) throw err;
      var seq = 1;
      if (result.length > 0) {
        seq = result[0].seq || 1;
      }

      var format = FormatCode(collectionName);

      model.find({ seq: null }).exec(function (err, result) {
        if (err) {
          console.log('error ');
          return;
        }

        result.forEach(function (item, index) {
          var count = seq + index + 1;
          var code = GenCodeBySeq(count, format);
          model.update(
            { _id: item._id },
            {
              $set: {
                seq: count,
                code: code
              }
            },
            function (err, result) {
              if (err) {
                console.log('error ', err);
                return;
              }

              console.log(result);
            }
          );
        });
      });
    });
};

var ConditionFindOrder = function (cashInfo) {
  try {
    var condition = { deleted: { $ne: 1 } };
    if (cashInfo.cash.order) {
      condition.ordeType = 'service';
      condition.service = mongoose.Types.ObjectId(cashInfo.cash.order);
      return condition;
    }

    if (cashInfo.cash.prescription) {
      condition.ordeType = 'prescription';
      condition.service = mongoose.Types.ObjectId(cashInfo.cash.prescritpion);
      return condition;
    }

    if (cashInfo.cash.paraclinical) {
      condition.ordeType = 'paraclinical';
      condition.service = mongoose.Types.ObjectId(cashInfo.cash.paraclinical);
      return condition;
    }

    if (cashInfo.cash.call_history) {
      condition.ordeType = 'call-his';
      condition.callHistory = mongoose.Types.ObjectId(cashInfo.cash.call_history);
      return condition;
    }

    if (cashInfo.cash.room_chat) {
      condition.ordeType = 'chat';
      condition.chat = mongoose.Types.ObjectId(cashInfo.cash.room_chat);
      return condition;
    }

    if (cashInfo.cash.napas) {
      condition.ordeType = 'napas';
      condition.napas = mongoose.Types.ObjectId(cashInfo.cash.napas);
      return condition;
    }

    if (cashInfo.cash.one_pay) {
      condition.ordeType = 'one_pay';
      condition.onePay = mongoose.Types.ObjectId(cashInfo.cash.one_pay);
      return condition;
    }

    if (cashInfo.cash.cash_by) {
      condition.ordeType = 'top-up';
      condition.topUpBy = mongoose.Types.ObjectId(cashInfo.cash.cash_by);
      return condition;
    }

    if (cashInfo.cash.appointment) {
      condition.ordeType = 'appointment';
      condition.appointment = mongoose.Types.ObjectId(cashInfo.cash.appointment);
      return condition;
    }
  } catch (ex) {
    return false;
  }
};

var RequestPromise = async function (opt) {
  // console.log('request API ', JSON.stringify(opt, null, 2));
  try {
    return await RequestUtil.RequrestPromise(opt);
  } catch (error) {
    throw new Error(error.message);
  }
};

var DefaultListOption = function (options) {
  options = options || {};
  var limit = options.limit || Config.paging_option.limit || 25;
  limit = parseInt(limit);
  var offset = 0;
  var sort = options.sort || { created_time: -1 };
  if (options.page && options.page > 1) {
    offset = (options.page - 1) * limit;
  }
  options.limit = limit;
  options.skip = offset;
  options.offset = offset;
  options.sort = sort;
  console.log('options =', options);
  return options;
};

var CreateTempInvoice = function (invoiceType, cashType, payment, money, credit, creatorId, userId) {
  var InvoiceModel = require('../models/invoice');
  var invoiceChat = new InvoiceModel.Model();
  invoiceChat.invoiceType = invoiceType;
  invoiceChat.cashType = cashType;
  invoiceChat.payment = payment;
  invoiceChat.creator = creatorId;
  invoiceChat.user = userId;
  invoiceChat.originMoney = invoiceChat.totalMoney = money;
  invoiceChat.originCredit = invoiceChat.totalCredit = credit;
  return invoiceChat;
};

var CheckPromotionInvoice = async function (invoice) {
  var InvoiceService = require('../service/invoice');
  invoice = await InvoiceService.CheckPromotionForInvoiceData(invoice);
  return invoice;
};

function successHandler(res, isSuccess, status, data, error) {
  try {
    LogV3.info({
      result: isSuccess.toString(),
      one_health_msg: JSON.stringify(data),
      error: error,
      status: status
    })
    if (error) {
      console.log('error response :', JSON.stringify(error));

      return res.send({
        result: isSuccess.toString(),
        one_health_msg: data,
        error: error,
        status: status
      });
    }
    return res.send({
      result: isSuccess.toString(),
      one_health_msg: data,
      error: error,
      status: status
    });
  } catch (error) {
    console.error(error);
  }
}

const removeErrorPrefix = errMessage => {
  const removeErrorRegex = /^.+Error\:/gm;
  if (removeErrorRegex.test(errMessage)) {
    return errMessage.split(removeErrorRegex)[1].trim();
  }
  return errMessage;
};

function exceptionHandler(res, error, one_health_msg = {}) {
  LogDebug.error(error);
  error = ErrorHandle(error);
  const status = error.status ? error.status : 500;
  let opt = {
    result: false,
    one_health_msg,
    error: {
      name: error.name,
      status,
      message: error.message,
      description: error.message
    },
    status
  };
  return res.send(opt);
}

function ChangeNewNumber(phone) {
  for (var i = 0; i < listPhone.length; i++) {
    if (phone.indexOf(listPhone[i].old) == 0) {
      phone = phone.replace(listPhone[i].old, listPhone[i].new_number);
    }
  }

  return phone;
}

function ConvertNameToLastFrist(name) {
  var arrName = name.split(' ');
  console.log('arrName ==', arrName);
  if (arrName[arrName.length - 1].trim() == '') arrName = arrName.splice(arrName.length - 1, 1);
  var firstName = arrName[arrName.length - 1].trim();
  var lastName = '';
  var symbol = '';
  console.log('arrName ==', arrName);
  for (var i = 0; i < arrName.length - 1; i++) {
    lastName += symbol + arrName[i];
    symbol = ' ';
  }

  return {
    last_name: lastName,
    first_name: firstName
  };
}

function convertVietnameseToViEn(content) {
  var str = content;
  str = str.toLowerCase();
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
  str = str.replace(/đ/g, 'd');
  str = str.replace(/!|@|%|\^|\*|\(|\)|\+|\=|\<|\>|\?|\/|,|\.|\:|\;|\'|\"|\&|\#|\[|\]|~|\$|_|`|-|{|}|\||\\/g, ' ');
  str = str.replace(/ + /g, ' ');
  str = str.trim();
  return str;
}

function convertToEng(content) {
  var str = content;
  str = str.toLowerCase();
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
  str = str.replace(/đ/g, 'd');
  str = str.replace(/!|@|%|\^|\*|\(|\)|\+|\=|\<|\>|\?|\/|,|\.|\:|\;|\'|\"|\&|\#|\[|\]|~|\$|_|`|-|{|}|\||\\/g, ' ');
  str = str.replace(/ + /g, ' ');
  str = str.trim();
  return str;
}

function toSlug(content) {
  var str = content;
  str = str.toLowerCase();
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
  str = str.replace(/đ/g, 'd');
  str = str.replace(/!|@|%|\^|\*|\(|\)|\+|\=|\<|\>|\?|\/|,|\.|\:|\;|\'|\"|\&|\#|\[|\]|~|\$|_|`|-|{|}|\||\\/g, ' ');
  str = str.replace(/ + /g, ' ');
  str = str.trim();

  str = str
    .replace(/[^a-z0-9 -]/g, '') // remove invalid chars
    .replace(/\s+/g, '-') // collapse whitespace and replace by -
    .replace(/-+/g, '-') // collapse dashes
    .replace(/^-+/, '') // trim - from start of text
    .replace(/-+$/, ''); // trim - from end of text

  return str;
}

function ConvertUni2Vni(text) {
  var uni = [
    'à',
    'á',
    'ả',
    'ã',
    'ạ',
    'ă',
    'ằ',
    'ắ',
    'ẳ',
    'ẵ',
    'ặ',
    'â',
    'ầ',
    'ấ',
    'ẩ',
    'ẫ',
    'ậ',
    'đ',
    'è',
    'é',
    'ẻ',
    'ẽ',
    'ẹ',
    'ê',
    'ề',
    'ế',
    'ể',
    'ễ',
    'ệ',
    'ì',
    'í',
    'ỉ',
    'ĩ',
    'ị',
    'ò',
    'ó',
    'ỏ',
    'õ',
    'ọ',
    'ô',
    'ồ',
    'ố',
    'ổ',
    'ỗ',
    'ộ',
    'ơ',
    'ờ',
    'ớ',
    'ở',
    'ỡ',
    'ợ',
    'ù',
    'ú',
    'ủ',
    'ũ',
    'ụ',
    'ư',
    'ừ',
    'ứ',
    'ử',
    'ữ',
    'ự',
    'ỳ',
    'ý',
    'ỷ',
    'ỹ',
    'ỵ',
    'Ă',
    'Â',
    'Đ',
    'Ê',
    'Ô',
    'Ơ',
    'Ư'
  ];
  //var vni = ["µ","¸","¢","·","Ì","Ð","£","×","Ý","ß","ã","¤","â","ï","ó","ý","µ","¸","©","·","Ì","Ð","ª","×","Ý","ß","ã","«","â","ï","ó","ý","¡","¨","§","®","Ü","Ü","ò","ò","¥","¬","¦","­","¹","¹","¶","¶","Ê","Ê","Ç","Ç","È","È","É","É","Ë","Ë","¾","¾","»","»","¼","¼","½","½","Æ","Æ","Ñ","Ñ","Î","Î","Ï","Ï","Õ","Õ","Ò","Ò","Ó","Ó","Ô","Ô","Ö","Ö","Ø","Ø","Þ","Þ","ä","ä","á","á","è","è","å","å","æ","æ","ç","ç","é","é","í","í","ê","ê","ë","ë","ì","ì","î","î","ô","ô","ñ","ñ","ø","ø","õ","õ","ö","ö","÷","÷","ù","ù","ú","ú","þ","þ","û","û","ü","ü"];
  var vni = [
    'aø',
    'aù',
    'aû',
    'aõ',
    'aï',
    'aê',
    'aè',
    'aé',
    'aú',
    'aü',
    'aë',
    'aâ',
    'aà',
    'aá',
    'aå',
    'aã',
    'aä',
    'ñ',
    'eø',
    'eù',
    'eû',
    'eõ',
    'eï',
    'eâ',
    'eà',
    'eá',
    'eå',
    'eã',
    'eä',
    'ì',
    'í',
    'æ',
    'ó',
    'ò',
    'oø',
    'où',
    'oû',
    'oõ',
    'oï',
    'oâ',
    'oà',
    'oá',
    'oå',
    'oã',
    'oä',
    'ô',
    'ôø',
    'ôù',
    'ôû',
    'ôõ',
    'ôï',
    'uø',
    'uù',
    'uû',
    'uõ',
    'uï',
    'ö',
    'öø',
    'öù',
    'öû',
    'öõ',
    'öï',
    'yø',
    'yù',
    'yû',
    'yõ',
    'î',
    'AÊ',
    'AÂ',
    'Ñ',
    'EÂ',
    'OÂ',
    'Ô',
    'Ö'
  ];
  var strConvert = '';
  text = text.toLowerCase();
  for (var i = 0; i < text.length; i++) {
    //console.log("char ",text[i])
    var charConvert = text[i];
    if (uni.indexOf(text[i]) > -1) {
      //console.log("index uni ",uni.indexOf(text[i]))
      charConvert = vni[uni.indexOf(text[i])];
      //console.log(" charConvert ", charConvert )
    }

    //console.log("after",text[i])

    strConvert += charConvert;
  }

  // console.log("eâ")
  // console.log(strConvert)
  return strConvert.toUpperCase();
}

function ConvertVni2Uni(text) {
  var uni = [
    'à',
    'á',
    'ả',
    'ã',
    'ạ',
    'ă',
    'ằ',
    'ắ',
    'ẳ',
    'ẵ',
    'ặ',
    'â',
    'ầ',
    'ấ',
    'ẩ',
    'ẫ',
    'ậ',
    'đ',
    'è',
    'é',
    'ẻ',
    'ẽ',
    'ẹ',
    'ê',
    'ề',
    'ế',
    'ể',
    'ễ',
    'ệ',
    'ì',
    'í',
    'ỉ',
    'ĩ',
    'ị',
    'ò',
    'ó',
    'ỏ',
    'õ',
    'ọ',
    'ô',
    'ồ',
    'ố',
    'ổ',
    'ỗ',
    'ộ',
    'ơ',
    'ờ',
    'ớ',
    'ở',
    'ỡ',
    'ợ',
    'ù',
    'ú',
    'ủ',
    'ũ',
    'ụ',
    'ư',
    'ừ',
    'ứ',
    'ử',
    'ữ',
    'ự',
    'ỳ',
    'ý',
    'ỷ',
    'ỹ',
    'ỵ',
    'Ă',
    'Â',
    'Đ',
    'Ê',
    'Ô',
    'Ơ',
    'Ư'
  ];
  //var vni = ["µ","¸","¢","·","Ì","Ð","£","×","Ý","ß","ã","¤","â","ï","ó","ý","µ","¸","©","·","Ì","Ð","ª","×","Ý","ß","ã","«","â","ï","ó","ý","¡","¨","§","®","Ü","Ü","ò","ò","¥","¬","¦","­","¹","¹","¶","¶","Ê","Ê","Ç","Ç","È","È","É","É","Ë","Ë","¾","¾","»","»","¼","¼","½","½","Æ","Æ","Ñ","Ñ","Î","Î","Ï","Ï","Õ","Õ","Ò","Ò","Ó","Ó","Ô","Ô","Ö","Ö","Ø","Ø","Þ","Þ","ä","ä","á","á","è","è","å","å","æ","æ","ç","ç","é","é","í","í","ê","ê","ë","ë","ì","ì","î","î","ô","ô","ñ","ñ","ø","ø","õ","õ","ö","ö","÷","÷","ù","ù","ú","ú","þ","þ","û","û","ü","ü"];
  var vni = [
    'aø',
    'aù',
    'aû',
    'aõ',
    'aï',
    'aê',
    'aè',
    'aé',
    'aú',
    'aü',
    'aë',
    'aâ',
    'aà',
    'aá',
    'aå',
    'aã',
    'aä',
    'ñ',
    'eø',
    'eù',
    'eû',
    'eõ',
    'eï',
    'eâ',
    'eà',
    'eá',
    'eå',
    'eã',
    'eä',
    'ì',
    'í',
    'æ',
    'ó',
    'ò',
    'oø',
    'où',
    'oû',
    'oõ',
    'oï',
    'oâ',
    'oà',
    'oá',
    'oå',
    'oã',
    'oä',
    'ô',
    'ôø',
    'ôù',
    'ôû',
    'ôõ',
    'ôï',
    'uø',
    'uù',
    'uû',
    'uõ',
    'uï',
    'ö',
    'öø',
    'öù',
    'öû',
    'öõ',
    'öï',
    'yø',
    'yù',
    'yû',
    'yõ',
    'î',
    'AÊ',
    'AÂ',
    'Ñ',
    'EÂ',
    'OÂ',
    'Ô',
    'Ö'
  ];
  var strConvert = text;
  //PHAÏM ÑINH THIEÂN MINH
  for (let i = 0; i < vni.length; i++) {
    strConvert = strConvert.toLowerCase().replace(new RegExp(vni[i], 'g'), uni[i]);
  }

  // console.log("eâ")
  console.log(strConvert);
  return strConvert.toUpperCase();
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

function ConvertToObjectId(input) {
  return mongoose.Types.ObjectId(input);
}

function convertViToEng(str) {
  str = str.toLowerCase();
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
  str = str.replace(/đ/g, 'd');
  return str;
}

function ValidPhone(str) {
  let regPhone = new RegExp('^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$')
  if (regPhone.test(str)) {
    return true
  }

  return false
}

module.exports.ResponseFormat = ResponseFormat;
module.exports.RequestFormatBody = RequestFormatBody;
module.exports.ConsoleLog = ConsoleLog;
module.exports.HandleError = HandleError;
module.exports.ConsoleLogValue = ConsoleLogValue;
module.exports.GetCurrentDate = GetCurrentDate;
module.exports.NewObjLogType = NewObjLogType;
module.exports.DateDiffBySecord = DateDiffBySecord;
module.exports.RandomBetween = RandomBetween;
module.exports.ConsoleLog = ConsoleLog;
module.exports.FindDateFromToByType = FindDateFromToByType;
module.exports.ConvertDateToJavaISO = ConvertDateToJavaISO;
module.exports.CheckFolder = CheckFolder;
module.exports.ReturnTypeExtraNotiToAction = ReturnTypeExtraNotiToAction;
module.exports.revestTagname = revestTagname;
module.exports.removeDiacritics = removeDiacritics;
module.exports.replaceTabKeyword = replaceTabKeyword;
module.exports.checkSpecialCharacters = checkSpecialCharacters;
module.exports.SearchName = SearchName;
module.exports.FormatCode = FormatCode;
module.exports.HookForSchema = HookForSchema;
module.exports.GenCodeBySeq = GenCodeBySeq;
module.exports.ScriptAutoGenCode = ScriptAutoGenCode;
module.exports.ConditionFindOrder = ConditionFindOrder;
module.exports.RequestPromise = RequestPromise;
module.exports.DefaultListOption = DefaultListOption;
module.exports.CreateTempInvoice = CreateTempInvoice;
module.exports.CheckPromotionInvoice = CheckPromotionInvoice;
module.exports.successHandler = successHandler;
module.exports.exceptionHandler = exceptionHandler;
module.exports.FormatCodeSeq = FormatCodeSeq;
module.exports.ChangeNewNumber = ChangeNewNumber;
module.exports.ConvertNameToLastFrist = ConvertNameToLastFrist;
module.exports.ConvertVietnameseToViEn = convertVietnameseToViEn;
module.exports.ConvertUni2Vni = ConvertUni2Vni;
module.exports.ConvertStrTimeToInt = ConvertStrTimeToInt;
module.exports.ConvertVni2Uni = ConvertVni2Uni;
module.exports.ConvertToObjectId = ConvertToObjectId;
module.exports.convertViToEng = convertViToEng;
module.exports.toSlug = toSlug;
module.exports.convertToEng = convertToEng;
module.exports.ValidPhone = ValidPhone;
