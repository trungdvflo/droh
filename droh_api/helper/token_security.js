/**
 * Created by Admin on 4/21/2017.
 */
var hash = require("crypto-js");
var fs = require("fs");
var Hashids = require("hashids");
var format = require("date-format");
var Helper = require("./helper");
var JavaCrypto = require("./java-crypto");
var Validator = require("./validator");
var jwt = require("jsonwebtoken");
var logger = require("./logger");
var CustomError = require("./error");
var userModel = require("../models/user");
var logHelper = {
  funcName: "",
  fileName: "token_security",
  type: "token-security"
};

var Hex = require("crypto-js/format-hex");
var crypto = require("crypto");
var logObj = "";
var key = "14265dded8b731f9efe81aaf30e1072f";
var key_his =
  "d1f66295ab081ede99db9356fac568e7055f21731854108b32623bcf5678654a";
// config file
var nconf = require("nconf");
nconf
  .argv()
  .env()
  .file({ file: appRoot + "/config/config.json" });

var tokenCheck = false;
if (nconf.get("token_check")) {
  if (nconf.get("token_check") == 1) {
    tokenCheck = true;
  }
}

const _verifyPromise = (token, secret) => {
  return new Promise((resolve,reject) => {
    return jwt.verify(token, secret, (err, decoded) => {
      if(err){
        return reject(err);
      }
      resolve(decoded)
    })
  })
}

const _getPayloadFromToken = async token => {
  try {
    const userInfo = await userModel.Model.findOne({token});
    const {secret} = userInfo;
    await _verifyPromise(token, secret);
    return userInfo
  } catch (error) {
    console.error('[_getPayloadFromToken] error: ',error.message)
    return null;
  }
}

const checkTokenMiddleware = async (req, res, next) => {
  try {
    const token = tokenIdForRequest(req);
    if(!token){
      return Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("007", "Token invalid or expire")
      );
    }
    const userInfo = await _getPayloadFromToken(token);
    if(!userInfo){
      return Helper.ResponseFormat(
        res,
        false,
        {},
        CustomError.GetError("007", "Token invalid or expire")
      );
    }
    req.user = userInfo
    next()
  } catch (error) {
    return Helper.exceptionHandler(res, error)
  }
}

var TokenSecurity = {
  checkTokenMiddleware,
  CheckTokenFirstUse: function() {
    try {
      var key = "onehealth_key";
      var clientID = "onehealth";
      var message = hash.MD5(clientID, key).toString();
      Helper.ConsoleLog(message);
    } catch (ex) {
      Helper.ConsoleLog(ex);
    }
    return;
  },
  CheckToken: function(tokenClient, callback) {
    logHelper.funcName = "CheckToken";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("callCheckToken!!!", logObj);
    Helper.ConsoleLog("Client token: %s", tokenClient);
    var error = {
      error: {},
      status: false
    };
    try {
      //Key for test
      if (tokenClient == "onehealth_sysadmin") {
        error.status = true;
        callback(error);
        return;
      }

      // new token secret + time  hash
      // token  hash(secret+time)
      //  token[$]time
      // time (milisec)
      var arrInfo = tokenClient.split("[$]"); // token[$]time(milisec)
      if (arrInfo.length < 2) {
        Helper.ConsoleLog("check token param invalid.");
        logger.info("Param invalid !!!", logObj);
        error.status = false;
        error.error = CustomError.GetError("008", "token invalid format.");
        callback(error);
        return;
      }
      var token_client = arrInfo[0];
      //var user_id = arrInfo[1];
      var client_time = arrInfo[1];
      var currendate = Helper.GetCurrentDate();
      if (currendate - client_time > 3600000) {
        Helper.ConsoleLog("token expire");
        error.status = false;
        error.error = CustomError.GetError("008", "token is invalid or expired");
        callback(error);
        return;
      }

      var strHash = key + client_time;
      Helper.ConsoleLog("String hash %s", strHash);
      var tokenServer = hash.MD5(strHash).toString();
      Helper.ConsoleLog("Server token: %s", tokenServer);
      if (
        tokenServer.trim().toLowerCase() != token_client.trim().toLowerCase()
      ) {
        error.status = false;
        error.error = CustomError.GetError("008", "token is invalid or expired");
        callback(error);
        return;
      }

      error.status = true;
      callback(error);
      return;
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(error);
    }
  },
  HashMD5: function(key) {
    var token = hash.MD5(key).toString();
    return token;
  },
  HashIDS: function() {
    logHelper.funcName = "HashIDS";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("HashIDS!!!", logObj);
    try {
      var hashids = new Hashids();
      var key = "UVv82EnMP008LB7h" + "cls";
      var date = "2017-07-12T19:40:10+07:00";
      var fullStr = key + date + "59250547f5042010a812df61";
      var encode = hash.MD5(fullStr).toString();
      Helper.ConsoleLog(fullStr);
      Helper.ConsoleLog("token : ");
      Helper.ConsoleLog(encode);
    } catch (ex) {
      callback(ex);
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  JavaCrypto: function(keyPAC, service_id, callback) {
    logHelper.funcName = "JavaCrypto";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("JavaCrypto!!!", logObj);
    try {
      var key = keyPAC + "cls";
      var iterations = 1000;
      var currentDate = new Date();
      var javaDate = Helper.ConvertDateToJavaISO(currentDate);
      Helper.ConsoleLog(javaDate);
      var salt = Buffer.from([0xa9, 0x9b, 0xc8, 0x32, 0x56, 0x35, 0xe3, 0x03]);
      var raw_str = service_id + "," + javaDate;
      //. var raw_hex = new Buffer(raw_str).toString('base64');
      var raw_hex = raw_str;
      JavaCrypto.encrypt(raw_hex, key, salt, iterations, function(err, msg) {
        if (err) {
          callback(err);
          logger.error(err, logObj);
          Helper.ConsoleLog(err);
          return;
        }
        console.log("encrypted: " + msg);
        var encodeUri = encodeURIComponent(msg);
        Helper.ConsoleLog(encodeUri);
        token = { token: encodeUri };
        callback(null, token);
        //.  callback(null,token)
        // eat your own dogfood
        JavaCrypto.decrypt(msg, key, salt, iterations, function(err, msg) {
          console.log("decrypted: " + msg);
        });
      });
    } catch (ex) {
      callback(ex);
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  JavaCryptoWithPromise: function(keyPAC, service_id) {
    logHelper.funcName = "JavaCryptoWithPromise";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("JavaCryptoWithPromise!!!", logObj);
    try {
      return new Promise(function(resolve, reject) {
        try {
          var key = keyPAC + "cls";
          var iterations = 1000;
          var currentDate = new Date();
          var javaDate = Helper.ConvertDateToJavaISO(currentDate);
          Helper.ConsoleLog(javaDate);
          var salt = Buffer.from([
            0xa9,
            0x9b,
            0xc8,
            0x32,
            0x56,
            0x35,
            0xe3,
            0x03
          ]);
          var raw_str = service_id + "," + javaDate;
          var raw_hex = raw_str;
          JavaCrypto.encrypt(raw_hex, key, salt, iterations, function(
            err,
            msg
          ) {
            if (err) {
              throw err;
              return;
            }

            console.log("encrypted: " + msg);
            var encodeUri = encodeURIComponent(msg);
            Helper.ConsoleLog(encodeUri);
            token = { token: encodeUri };
            resolve(token);
            //callback(null, token);
            //.  callback(null,token)
            // eat your own dogfood
            JavaCrypto.decrypt(msg, key, salt, iterations, function(err, msg) {
              console.log("decrypted: " + msg);
            });
          });
        } catch (ex) {
          console.log(ex);
          reject(ex);
        }
      });
    } catch (ex) {
      callback(ex);
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  CreateHisToken: function() {
    var time = new Date().getTime().toString();
    var tokenServer = crypto
      .createHmac("sha256", key_his)
      .update(time)
      .digest("hex");
    return {
      token: tokenServer,
      time: time
    };
  },
  CheckHisToken: function(req, res, next){
    const token = req.headers.his_token || req.query.his_token;
    if(!token){
      return Helper.exceptionHandler(res, new Error('Invalid token !'));
    }
    let [clientToken, expiredTime] = token.split("[$]");
    if(!clientToken || !expiredTime || isNaN(parseInt(expiredTime))){
      return Helper.exceptionHandler(res, new Error('Invalid token !'));
    }
    expiredTime = parseInt(expiredTime);
    const currentTime = Date.now();
    if(currentTime - expiredTime > 3600000){
      return Helper.exceptionHandler(res, new Error('Token is expire !'));
    }
    const compareToken = crypto
    .createHmac("sha256", key_his)
    .update(expiredTime.toString())
    .digest("hex");
    if(compareToken !== clientToken){
      return Helper.exceptionHandler(res, new Error('Invalid token !'));
    }
    next();
  },
  HisTokenCheck: function(token, callback) {
    logHelper.funcName = "CheckToken";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("callCheckToken!!!", logObj);
    Helper.ConsoleLog("Client token: %s", token);
    var error = {
      error: {},
      status: false
    };
    try {
      // new token secret + time  hash
      // @param key_his : secret server
      // @param time (milisec)
      // token = crypto.createHmac('sha256', key_his)
      // .update(time)
      // .digest('hex');
      // format his_token=token[$]time
      var arrInfo = token.split("[$]"); // token[$]time(milisec)
      if (arrInfo.length < 2) {
        Helper.ConsoleLog("check token param invalid.");
        logger.info("Param invalid !!!", logObj);
        error.status = false;
        error.error = CustomError.GetError("008", "token invalid format.");
        callback(error);
        return;
      }
      var token_client = arrInfo[0];
      //var user_id = arrInfo[1];
      var client_time = arrInfo[1];

      /*if(!Validator.isMongoID(user_id)){
             Helper.ConsoleLog('check token user id invalid.');
             logger.info('User id in valid !!!',logObj);
             error.status = false;
             error.error = CustomError.GetError("008","token invalid format.")
             callback(error);
             return
             }*/
      /*userModel.GetOneByID(user_id,function (err,result) {
             if(err){
             Helper.ConsoleLog('check token problem with data.');
             error.status = false;
             error.error = CustomError.GetError("002","problem with data")
             callback(error);
             return
             }

             if (result.length == 0){
             Helper.ConsoleLog("user id is not existed")
             error.status = false;
             error.error = CustomError.GetError("U003","user is invalid")
             callback(error);
             return
             }
             // Check token
             var currendate = Helper.GetCurrentDate()
             if (currendate - client_time > 900000){
             Helper.ConsoleLog("token expire")
             error.status = false;
             error.error = CustomError.GetError("008","token is invalid or expired")
             callback(error);
             return
             }

             var strHash = key + result[0].password + client_time
             Helper.ConsoleLog("String hash %s",strHash);
             var tokenServer = hash.MD5(strHash).toString();
             Helper.ConsoleLog("Server token: %s",tokenServer);
             if (tokenServer.trim().toLowerCase() != token_client.trim().toLowerCase()){
             error.status = false;
             error.error = CustomError.GetError("008","token is invalid or expired")
             callback(error);
             return
             }

             error.status = true
             callback(error);
             return
             },true)*/
      var currendate = Helper.GetCurrentDate();
      if (currendate - client_time > 3600000) {
        Helper.ConsoleLog("token expire");
        error.status = false;
        error.error = CustomError.GetError("008", "token is invalid or expired");
        callback(error);
        return;
      }

      /*if(!his_server.request_key){
                error.status = false;
                error.error = CustomError.GetError("008","token is invalid or expired")
                callback(error);
                return;
            }*/

      var strHash = client_time.toString();
      Helper.ConsoleLog("String hash %s", strHash);
      var tokenServer = crypto
        .createHmac("sha256", key_his)
        .update(strHash)
        .digest("hex");

      Helper.ConsoleLog("Server token: %s", tokenServer);
      Helper.ConsoleLog("Token client: %s", token_client);
      if (
        tokenServer.trim().toLowerCase() != token_client.trim().toLowerCase()
      ) {
        error.status = false;
        error.error = CustomError.GetError("008", "token is invalid or expired");
        callback(error);
        return;
      }

      error.status = true;
      callback(error);
      return;
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(error);
      return;
    }
  },
  HisTokenCheckPromise: function(token, callback) {
    logHelper.funcName = "CheckToken";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("callCheckToken!!!", logObj);
    Helper.ConsoleLog("Client token: %s", token);
    var error = {
      error: {},
      status: false
    };
    try {
      // new token secret + time  hash
      // token hash(secret+time)
      // token[$]time
      // time (milisec)
      var arrInfo = token.split("[$]"); // token[$]time(milisec)
      if (arrInfo.length < 2) {
        Helper.ConsoleLog("check token param invalid.");
        logger.info("Param invalid !!!", logObj);
        error.status = false;
        error.error = CustomError.GetError("008", "token invalid format.");
        callback(error);
        return;
      }
      var token_client = arrInfo[0];
      //var user_id = arrInfo[1];
      var client_time = arrInfo[1];

      /*if(!Validator.isMongoID(user_id)){
             Helper.ConsoleLog('check token user id invalid.');
             logger.info('User id in valid !!!',logObj);
             error.status = false;
             error.error = CustomError.GetError("008","token invalid format.")
             callback(error);
             return
             }*/
      /*userModel.GetOneByID(user_id,function (err,result) {
             if(err){
             Helper.ConsoleLog('check token problem with data.');
             error.status = false;
             error.error = CustomError.GetError("002","problem with data")
             callback(error);
             return
             }

             if (result.length == 0){
             Helper.ConsoleLog("user id is not existed")
             error.status = false;
             error.error = CustomError.GetError("U003","user is invalid")
             callback(error);
             return
             }
             // Check token
             var currendate = Helper.GetCurrentDate()
             if (currendate - client_time > 900000){
             Helper.ConsoleLog("token expire")
             error.status = false;
             error.error = CustomError.GetError("008","token is invalid or expired")
             callback(error);
             return
             }

             var strHash = key + result[0].password + client_time
             Helper.ConsoleLog("String hash %s",strHash);
             var tokenServer = hash.MD5(strHash).toString();
             Helper.ConsoleLog("Server token: %s",tokenServer);
             if (tokenServer.trim().toLowerCase() != token_client.trim().toLowerCase()){
             error.status = false;
             error.error = CustomError.GetError("008","token is invalid or expired")
             callback(error);
             return
             }

             error.status = true
             callback(error);
             return
             },true)*/
      var currendate = Helper.GetCurrentDate();
      if (currendate - client_time > 3600000) {
        Helper.ConsoleLog("token expire");
        error.status = false;
        error.error = CustomError.GetError("008", "token is invalid or expired");
        callback(error);
        return;
      }

      /*if(!his_server.request_key){
                error.status = false;
                error.error = CustomError.GetError("008","token is invalid or expired")
                callback(error);
                return;
            }*/

      var strHash = client_time.toString();
      Helper.ConsoleLog("String hash %s", strHash);
      var tokenServer = crypto
        .createHmac("sha256", key_his)
        .update(strHash)
        .digest("hex");

      Helper.ConsoleLog("Server token: %s", tokenServer);
      Helper.ConsoleLog("Token client: %s", token_client);
      if (
        tokenServer.trim().toLowerCase() != token_client.trim().toLowerCase()
      ) {
        error.status = false;
        error.error = CustomError.GetError("008", "token is invalid or expired");
        callback(error);
        return;
      }

      error.status = true;
      callback(error);
      return;
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(error);
      return;
    }
  },
  GeneraToken: function(secret, id) {
    var token = jwt.sign(
      {
        token: id
      },
      secret
    );
    return token;
  },
  VerifyToken: function(token, callback) {
    //console.log('next here 0')
    return userModel.FindByOption({ token: token }, function(err, result) {
      //console.log('next here', err, result)
      if (err) {
        return callback(err);
      }

      if (result.length == 0) {
        return callback("Token not found");
      }

      var user = result[0];
      return jwt.verify(token, result[0].secret, function(err, result) {
        if (err) {
          return callback(err);
        }
        return callback(null, user);
      });
    });
  },
  CheckTokenRequest: function(req, res, next) {
    if (req.originalUrl.indexOf("api") > -1) tokenCheck = true;

    logHelper.funcName = "CheckTokenRequest";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("CheckTokenRequest", logObj);
    try {
      var currentDate = new Date(Helper.GetCurrentDate());
      Helper.ConsoleLog(currentDate.getTime());
      Helper.ConsoleLog(req.method);
      Helper.ConsoleLog(req.originalUrl.toString().toLowerCase());
      Helper.ConsoleLog(req.headers.token);
      var token = req.headers.token === undefined ? "" : req.headers.token;
      var OHToken = tokenIdForRequest(req);
      var originalUrlUpperCase = req.originalUrl.toString().toUpperCase();
      var reqMethodString = req.method.toString();

      //console.log('herreeeeee', req.headers, tokenCheck, token, OHToken)
      if (tokenCheck) {
        if (OHToken) {
          if (internalToken && OHToken == internalToken) {
            next();
          } else {
            console.log("???2");

            TokenSecurity.VerifyToken(OHToken, function(err, result) {
              if (err) {
                console.log(err);
                if (
                  (originalUrlUpperCase == "/USERS" && reqMethodString == "POST") 
                  || (originalUrlUpperCase == "/USERS/LOGIN" && reqMethodString == "POST") 
                  || originalUrlUpperCase.indexOf("/VERIFY") > -1 
                  || (originalUrlUpperCase == "/USERS/DOCTOR" && reqMethodString == "POST") 
                  || (originalUrlUpperCase == "/USERS/PATIENT" && reqMethodString == "POST")
                  || (originalUrlUpperCase == "/TAKE_BLOOD/LOCUS/CALLBACK/TASK-UPDATE" && reqMethodString == "POST")
                  || (originalUrlUpperCase == "/TAKE_BLOOD/LOCUS/CALLBACK/PLAN-UPDATE" && reqMethodString == "POST")
                  || (originalUrlUpperCase == "/TAKE_BLOOD/TAKE_BLOOD/LOCUS/CALLBACK/TASK-UPDATE" && reqMethodString == "POST")
                  || (originalUrlUpperCase == "/TAKE_BLOOD/TAKE_BLOOD/LOCUS/CALLBACK/PLAN-UPDATE" && reqMethodString == "POST")
                ) {
                  next();
                } else {
                  Helper.ResponseFormat(
                    res,
                    false,
                    {},
                    CustomError.GetError("007", "Token invalid or expire")
                  );
                }
                return;
              }

              var user = result;

              console.log("status", user.status);

              if (user.status == 3) {
                Helper.ResponseFormat(
                  res,
                  false,
                  {},
                  CustomError.GetError("039", "account is locked")
                );
                return;
              }

              //console.log("user ahihi",user);
              req.user = user;
              next();
            });
          }
        } else {
          TokenSecurity.CheckToken(token, function(result) {
            if (result.status == true) {
              next();
            } else {
              console.log("req.originalUrl");
              console.log(req.originalUrl);
              if (
                (originalUrlUpperCase == "/USERS" && reqMethodString == "POST") 
                || (originalUrlUpperCase == "/USERS/LOGIN" && reqMethodString == "POST") 
                || originalUrlUpperCase.indexOf("/VERIFY") > -1 
                || (originalUrlUpperCase == "/USERS/DOCTOR" && reqMethodString == "POST") 
                || (originalUrlUpperCase == "/USERS/PATIENT" && reqMethodString == "POST")
                || (originalUrlUpperCase == "/TAKE_BLOOD/LOCUS/CALLBACK/TASK-UPDATE" && reqMethodString == "POST")
                || (originalUrlUpperCase == "/TAKE_BLOOD/LOCUS/CALLBACK/PLAN-UPDATE" && reqMethodString == "POST")
                || (originalUrlUpperCase == "/TAKE_BLOOD/TAKE_BLOOD/LOCUS/CALLBACK/TASK-UPDATE" && reqMethodString == "POST")
                || (originalUrlUpperCase == "/TAKE_BLOOD/TAKE_BLOOD/LOCUS/CALLBACK/PLAN-UPDATE" && reqMethodString == "POST")
              ) {
                next();
              } else {
                Helper.ResponseFormat(
                  res,
                  false,
                  {},
                  CustomError.GetError("007", "Token invalid or expire")
                );
              }
            }
          });
        }
      } else {
        next();
      }
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  RefeshInternalKey: function() {
    logHelper.funcName = "CheckTokenRequest";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("CheckTokenRequest", logObj);
    try {
      // var secretDynamid = Math.random().toString();
      // var strinHash = new Date().getTime().toString() + "onehealth";
      // var jsonFormat = {
      //   internal_token: TokenSecurity.GeneraToken(secretDynamid, TokenSecurity)
      // };
      // if (fs.existsSync(appRoot + "/internalToken.json")) {
      //   fs.writeFileSync(
      //     appRoot + "/internalToken.json",
      //     JSON.stringify(jsonFormat)
      //   );
      // } else {
      //   fs.writeFileSync(appRoot + "/internalToken.json", "{}");
      // }

      // internalToken = JSON.parse(
      //   fs.readFileSync(appRoot + "/internalToken.json")
      // );
    
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      internal_token = "";
    }
  },
  JWTGenToken: function(secret, data, otp) {
    data = data || {};
    return new Promise((resolve, reject) => {
      try {
        var token = jwt.sign(data, secret, otp);
        resolve(token);
      } catch (ex) {
        reject(ex);
      }
    });
  },
  JWTVerify : function(token,secret){
    return new Promise((resolve, reject) => {
      try {
        console.log("JWTVerify ",token,secret)
        jwt.verify(token, secret, function(err, result) {
          if (err) {
            console.error(err)
            return resolve({ valid : false });
          }
          
        return resolve({ valid : true  });
        })
      } catch (ex) {
        reject(ex);
      }
    });
  }
};

function tokenIdForRequest(req) {
  var params = ["oh_token"],
    headers = ["oh_token"],
    cookies = ["oh_token"],
    i = 0,
    length,
    id;

  for (length = params.length; i < length; i++) {
    var param = params[i];
    // replacement for deprecated req.param()
    id =
      req.params && req.params[param] !== undefined
        ? req.params[param]
        : req.body && req.body[param] !== undefined
        ? req.body[param]
        : req.query && req.query[param] !== undefined
        ? req.query[param]
        : undefined;

    if (typeof id === "string") {
      return id;
    }
  }

  for (i = 0, length = headers.length; i < length; i++) {
    id = req.header(headers[i]);

    if (typeof id === "string") {
      if (id.indexOf("Bearer ") === 0) {
        id = id.substring(7);
        // Decode from base64
        var buf = new Buffer(id, "base64");
        id = buf.toString("utf8");
      } else if (/^Basic /i.test(id)) {
        id = id.substring(6);
        id = new Buffer(id, "base64").toString("utf8");
        var parts = /^([^:]*):(.*)$/.exec(id);
        if (parts) {
          id = parts[2].length > parts[1].length ? parts[2] : parts[1];
        }
      }
      return id;
    }
  }

  if (req.signedCookies) {
    for (i = 0, length = cookies.length; i < length; i++) {
      id = req.signedCookies[cookies[i]];

      if (typeof id === "string") {
        return id;
      }
    }
  }
  return null;
}

module.exports = TokenSecurity;
