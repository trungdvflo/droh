var jwt = require("jsonwebtoken");
var ScheduleConst = require("../schedule.const");
var moment = require("moment");
var scheduleAppoitModel = require("../appointment/schedule_appointment.model");
var scheduleConst = require("../schedule.const");
var AppConst = require("../../contants");
var TokenUtil = {
  GenTokenJWT: function(secret, data, opts) {
    console.log("secret, data ", secret, data);
    var token = jwt.sign(data, secret);
    return token;
  },
  VerifyJWT: function(secret, token) {
    return new Promise((resolve, reject) => {
      try {
        console.log("Verify here !!!")
        console.log("token,secret ",token,secret)
        var decode = jwt.verify(token, secret,function(err,decode){
          if(err) return reject(err);
          console.log(decode);
          resolve(decode);
        });
      
      } catch (ex) {
        console.error(ex);
        return reject(ex);
      }
    });
  },
  TokenScheduleCheck: async function(scheduleId, token) {
    try {
      var schedule = await scheduleAppoitModel.findById({ _id: scheduleId });
      if (!schedule) return false;

      var secret = ScheduleConst.Secret[schedule.source];
      var payload = {
        created_time: moment(schedule.created_time).format("DD/MM/YYYY hh:mm")
      };
      var decode = await TokenUtil.VerifyJWT(secret, token);
      if (payload.created_time == decode.created_time) return true;
    } catch (ex) {
      console.error(ex);
    }
    return false;
  },
  GenTokenSchedule: async function(scheduleId) {
    try {
      var schedule = await scheduleAppoitModel.findById({ _id: scheduleId });
      if (!schedule) return false;
      var secret = ScheduleConst.Secret[schedule.source];
      var payload = {
        created_time: moment(schedule.created_time).format("DD/MM/YYYY hh:mm")
      };
      var token = TokenUtil.GenTokenJWT(secret, payload);
      if (token) return token;
    } catch (ex) {
      console.error(ex);
    }
    return false;
  },
  GenTokenForOther: async function(source) {
    var secret = ScheduleConst.Secret[source];
    var user = ScheduleConst.Users.filter(user => user.key == source);
    var payload = {
      exp: Math.floor(Date.now() / 1000) + ScheduleConst.Token_EXP,
      user : user[0].user,
      password : user[0].password
    };
    console.log("payload ==",payload);
    var token = await TokenUtil.GenTokenJWT(secret, payload);
    return token;
  },
  VerifyTokenForOther: async function(source, token) {
    try {
      var secret = ScheduleConst.Secret[source];
      var decode = await TokenUtil.VerifyJWT(secret, token);
      if (decode) return decode;
    } catch (ex) {
      console.error(ex);
    }
    return false;
  },
  VerifyReq: async function(req, res) {
    try {
      var token = req.query.hos_token || req.headers.hos_token;
      var source = req.query.source || req.headers.source;
      console.log("header ==",req.headers)
      if (!token || !source)
        return false;
      console.log("source =",source);
      console.log("token =",token);
      var result = await TokenUtil.VerifyTokenForOther(source, token);
      if (result) {
        console.log("token valid",result)
          if (result.date){
             var createdDate = new Date(moment(result.date,'DD/MM/YYYY HH:mm:ss'));
             var convertMili = createdDate.getTime();
             var dateNow = (new Date()).getTime();
             var duration = (dateNow -  convertMili  )
             console.log("duration=",duration)
             if ( duration  > (scheduleConst.Token_EXP * 1000) ){
                return false;
             } 
          }
          // Valid token
          var users = scheduleConst.Users;
          var key = ""
          users.forEach(user =>{
            if(result.user == user.user && result.password == user.password)
              key = scheduleConst.SourceKeys[user.key].key;
          })

          
          console.log("key ",key)
          if(!key || key.trim() == "")
            return false;
          req.source =key;
       
        return true;
      }
        
    } catch (ex) {
      console.error(ex);
    }

    return false;
  },
  GeneratePacToken: function(secret) {
    var payload = {iat: Date.now()};
    return jwt.sign(payload, secret, {algorithm:  "HS256"});
  },
};

// var Test = async function(){
//     var scheduleId = "5bcd8d731cd3eedffce96aca"
//     var  token = await TokenUtil.GenTokenSchedule(scheduleId);
//     console.log("token herr == ",token);
//     var result = await TokenUtil.TokenScheduleCheck(scheduleId,token);
//     console.log("result == ",result);
// }

// Test().then(suc => { console.log("suc ", suc) });

// var Test = async function(){
//     var secret = ScheduleConst.Secret['ung_buou'];
//     var payload = {
//         exp: Math.floor(Date.now() / 1000) + 20,
//     }
//     var token = await TokenUtil.GenTokenJWT(secret, payload,{ expiresIn : 10 });
//     console.log("token == ",token);
//     setTimeout( async function(){
//         var decode = await TokenUtil.VerifyJWT(secret,token);
//         console.log("decode == ",decode)
//     },25000)

// }

// Test().then(suc => {
//   console.log("suc ");
// });
module.exports = TokenUtil;
