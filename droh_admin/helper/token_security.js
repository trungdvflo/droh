/**
 * Created by Admin on 4/21/2017.
 */
var hash  = require('crypto-js');
var Hashids = require('hashids');
var format = require('date-format');
var Helper = require('./helper');
var JavaCrypto  = require('./java-crypto')
var Validator = require('./validator');
var logger = require('./logger');
var Error = require('./error')
var userModel = require('../models/user');
var logHelper = {
    funcName : "",
    fileName : "token_security",
    type : "token-security"
}

var Hex = require("crypto-js/format-hex")

var logObj = "";
var key = "onehealth";
var jwt = require('jsonwebtoken');
var key = "14265dded8b731f9efe81aaf30e1072f";
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});

var tokenCheck = false;
if(nconf.get("token_check")){
    if (nconf.get("token_check") == 1){
        tokenCheck = true;
    }
};

var TokenSecurity = {
    CheckTokenFirstUse : function () {
        try{
            var key = "onehealth_key";
            var clientID = "onehealth";
            var message = hash.MD5(clientID,key).toString();
            Helper.ConsoleLog(message);
        }catch (ex){
            Helper.ConsoleLog(ex);
        }
        return
    },
    CheckToken : function (tokenClient,callback) {
        logHelper.funcName = "CheckToken";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("callCheckToken!!!",logObj);
        Helper.ConsoleLog("Client token: %s",tokenClient);
        var error = {
            error : {},
            status : false
        }
        try{
            //Key for test
            if (tokenClient == "onehealth_sysadmin"){
                error.status = true;
                callback(error);
                return;
            }

            // new token secret + time  hash
            // token =  hash(secret+time)
            //  token[$]time
            // time (milisec)
            var arrInfo = tokenClient.split("[$]"); // token[$]time(milisec)
            if (arrInfo.length < 2){
                Helper.ConsoleLog('check token param invalid.')
                logger.info("Param invalid !!!",logObj);
                error.status = false;
                error.error = Error.GetError("008","token invalid format.")
                callback(error);
                return
            }
            var token_client = arrInfo[0];
            //var user_id = arrInfo[1];
            var client_time = arrInfo[1];
            var currendate = Helper.GetCurrentDate()
            if (currendate - client_time > 3600000){
                Helper.ConsoleLog("token expire")
                error.status = false;
                error.error = Error.GetError("008","token is invalid or expired")
                callback(error);
                return
            }

            var strHash = key + client_time
            Helper.ConsoleLog("String hash %s",strHash);
            var tokenServer = hash.MD5(strHash).toString();
            Helper.ConsoleLog("Server token: %s",tokenServer);
            if (tokenServer.trim().toLowerCase() != token_client.trim().toLowerCase()){
                error.status = false;
                error.error = Error.GetError("008","token is invalid or expired")
                callback(error);
                return
            }

            error.status = true
            callback(error);
            return

        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(error);
        }
    },
    CreateTokenSend : function (callback) {
        logHelper.funcName = "CheckToken";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("callCheckToken!!!",logObj);
        try{
            var currentTime = Helper.GetCurrentDate().getTime();
            var rawStr = key+currentTime;
            var token = hash.MD5(rawStr).toString();
            var result = {
                token : token,
                time : currentTime,
            }

            callback(null,result);
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex);
            logger.error(ex,logObj);
        }
    },
    HashMD5 : function (key) {
        var token = hash.MD5(key).toString();
        return token
    },
    HashIDS : function () {
        logHelper.funcName = "HashIDS";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("HashIDS!!!",logObj);
        try{
            var hashids = new Hashids();
            var key = "UVv82EnMP008LB7h" + "cls";
            var date = "2017-07-12T19:40:10+07:00";
            var fullStr = key + date + "59250547f5042010a812df61"
            var encode =  hash.MD5(fullStr).toString()
            Helper.ConsoleLog(fullStr);
            Helper.ConsoleLog("token : ");
            Helper.ConsoleLog(encode);
        }catch (ex){
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    JavaCrypto : function (keyPAC,service_id,callback) {
        logHelper.funcName = "JavaCrypto";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("JavaCrypto!!!",logObj);
        try {
            var key = keyPAC + "cls";
            var iterations = 1000;
            var currentDate = new Date()
            var javaDate = Helper.ConvertDateToJavaISO(currentDate);
            Helper.ConsoleLog(javaDate);
            var salt = Buffer.from([0xA9, 0x9B, 0xC8, 0x32, 0x56, 0x35, 0xE3, 0x03]);
            var raw_str = service_id + "," + javaDate
            //. var raw_hex = new Buffer(raw_str).toString('base64');
            var raw_hex = raw_str
            JavaCrypto.encrypt(raw_hex, key, salt, iterations, function (err, msg) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }
                console.log('encrypted: ' + msg);
                var encodeUri = encodeURIComponent(msg)
                Helper.ConsoleLog(encodeUri)
                token = {token:  encodeUri}
                callback(null, token);
                //.  callback(null,token)
                // eat your own dogfood
                JavaCrypto.decrypt(msg, key, salt, iterations, function (err, msg) {
                    console.log('decrypted: ' + msg);
                });
            });
        }catch (ex){
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    // GeneraToken : function(secret,id){
    //     var token = jwt.sign({
    //         token : id
    //     },secret)
    //    return token;
    // },
    GeneraToken : GeneraToken,
    VerifyToken : function(token,callback){
        userModel.FindByOption({ token : token },function(err,result){
            if (err){
                callback(err);
                return
            }

            if (result.length ==0){
                callback("Token not found");
                return;
            }

            var user = result[0];
            jwt.verify(token,result[0].secret,function(err,result){
                if (err){
                    if (err.name == 'TokenExpiredError'){
                        console.error("Token expire");
                        var secret = user._id + (new Date).getTime()
                        var token = GeneraToken(secret,user._id);
                        // Update new Token
                        userModel.Model.update({
                            _id : user._id
                        },{ $set :
                            {
                                secret : secret,
                                token : token
                            } 
                        }).then(suc =>{
                            callback(null,user);
                        })
                       
                    }else{
                        callback(err);
                        return;
                    }
                   
                }
    
                callback(null,user);
            })
        })
    },
    CheckTokenRequest : function(req,res,next){
        logHelper.funcName = "CheckTokenRequest";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("CheckTokenRequest",logObj);
        try{
            var currentDate = new Date(Helper.GetCurrentDate())
            Helper.ConsoleLog(currentDate.getTime());
            Helper.ConsoleLog(req.method);
            Helper.ConsoleLog(req.originalUrl.toString().toLowerCase());
            Helper.ConsoleLog(req.headers.token);
            var token = req.headers.token === undefined ? "" : req.headers.token;
            var OHToken = req.headers.oh_token || req.query.oh_token;
            Helper.ConsoleLog("OHToken ",OHToken);
            if (tokenCheck) {
                if (OHToken){
                    TokenSecurity.VerifyToken(OHToken,function(err,result){
                        if (err){
                            console.log(err);
                            if ((req.originalUrl.toString().toUpperCase() == "/USERS" && req.method.toString() == "POST")
                            || (req.originalUrl.toString().toUpperCase() == "/USERS/LOGIN" && req.method.toString() == "POST")
                            || req.originalUrl.toString().toUpperCase().indexOf("/VERIFY") > -1
                            || (req.originalUrl.toString().toUpperCase() == "/USERS/DOCTOR" && req.method.toString() == "POST")
                            || (req.originalUrl.toString().toUpperCase() == "/USERS/PATIENT" && req.method.toString() == "POST")) {
                            next();
                            } else {
                               Helper.ResponseFormat(res, false, {}, Error.GetError("007", "Token invalid or expire")) 
                            }
                        return;
                        }

                        req.user = result;
        
                        next();
                    })
                }else {
                    TokenSecurity.CheckToken(token, function (result) {
                        if (result.status == true) {
                            next();
                        } else {
                            console.log("req.originalUrl");
                            console.log(req.originalUrl);
                            if ((req.originalUrl.toString().toUpperCase() == "/USERS" && req.method.toString() == "POST")
                                || (req.originalUrl.toString().toUpperCase() == "/USERS/LOGIN" && req.method.toString() == "POST")
                                || req.originalUrl.toString().toUpperCase().indexOf("/VERIFY") > -1
                                || (req.originalUrl.toString().toUpperCase() == "/USERS/DOCTOR" && req.method.toString() == "POST")
                                || (req.originalUrl.toString().toUpperCase() == "/USERS/PATIENT" && req.method.toString() == "POST")) {
                                next();
                            } else {
                                Helper.ResponseFormat(res, false, {}, Error.GetError("007", "Token invalid or expire"))
                            }
                        }
                    })
                }
                
            } else {
                next()
            }
        }catch(ex){
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }

    },
    JavaCryptoWithPromise: function (keyPAC, service_id) {
        logHelper.funcName = "JavaCryptoWithPromise";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("JavaCryptoWithPromise!!!", logObj);
        try {
            return new Promise(function(resolve,reject){
                try{
                    var key = keyPAC + "cls";
                    var iterations = 1000;
                    var currentDate = new Date()
                    var javaDate = Helper.ConvertDateToJavaISO(currentDate);
                    Helper.ConsoleLog(javaDate);
                    var salt = Buffer.from([0xA9, 0x9B, 0xC8, 0x32, 0x56, 0x35, 0xE3, 0x03]);
                    var raw_str = service_id + "," + javaDate;
                    var raw_hex = raw_str;
                    JavaCrypto.encrypt(raw_hex, key, salt, iterations, function (err, msg) {
                        if (err) {
                            throw err;
                            return;
                        }

                        console.log('encrypted: ' + msg);
                        var encodeUri = encodeURIComponent(msg)
                        Helper.ConsoleLog(encodeUri)
                        token = { token: encodeUri }
                        resolve(token)
                        //callback(null, token);
                        //.  callback(null,token)
                        // eat your own dogfood
                        JavaCrypto.decrypt(msg, key, salt, iterations, function (err, msg) {
                            console.log('decrypted: ' + msg);
                        });
                    });
                }catch(ex){
                    console.log(ex)
                    reject(ex);
                }
               
            })
        } catch (ex) {
            callback(ex);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
        }
    },
    JWTGenToken :function(secret,data,otp){
        data = data || {}
        return new Promise((resolve,reject)=>{
            try{
                var token = jwt.sign(data, secret,otp)
                resolve(token);
            }catch(ex){
                reject(ex);
            }
        })
       
    }
}

function GeneraToken (secret,id){
    var token = jwt.sign({
        token : id
    },secret)
   return token;
}

module.exports = TokenSecurity
