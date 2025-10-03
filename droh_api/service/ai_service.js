var AppConst = require('../contants');
var Helper = require('../helper/helper')
var TokenSecurity = require('../helper/token_security')
var QuestionAnswerModel = require('../models/question_answer');
var FireBaseService = require('../service/firebase')
var QuestionAnswerCtrl = require('../controllers/question_answer')

function XORString(s1, s2) {
    var newStr = ""
    var forStr = s2;
    if (s1.length < s2.length)
        forStr = s1;

    for (var i = 0; i < forStr.length; i++) {
        newStr += String.fromCharCode(s1[i].charCodeAt(0) ^ s2[i].charCodeAt(0));
    }



    return newStr
}

const serverAI = AppConst.SERVER_AI

async function GenTokenAI() {
    try {

        let router = AppConst.AI_LOGIN;
        // command_id = 1 return speciality 
        var dataReq = {
            user_name: "admin",
            password: "admin",
            request_key: "abcdehihdie"
        }


        var result = await Helper.RequestPromise({
            url: serverAI + router,
            method: 'POST',
            body: dataReq,
            json: true
        })

        if (!result)
            return false;

        var secretKey = "";
        if (result.result == 1) {
            secretKey = result.success.user_id + result.success.timestamp + result.request_key;
        }


        // console.log("token  ", result.success.token);
        secretKey = XORString(secretKey, result.success.token);
        //console.log("secretKey ", secretKey);
        data = {
            request_key: result.request_key,
            timestamp: (new Date).getTime(),
            user_id: result.success.user_id
        }

        var token = await TokenSecurity.JWTGenToken(secretKey.toString(), data, {
            algorithm: 'HS256',
            noTimestamp: true
        });

        return {
            token: token,
            ...data
        }


    } catch (ex) {
        console.error(ex);
        return false
    }
}

module.exports = {
    RemoveSession: async function (param) {
        try {
            // param = {
            //     room : <roomId>
            // }
            console.log('Request chat ')
            var loginInfo = await GenTokenAI()
            if (!loginInfo) {
                return false;
            }

            let router = AppConst.REMOVE_SESSION

            // EXT 
            // {
            //     "command_id": 3,
            //     "request_key": "abcdehihdie",
            //     "timestamp": 1548063878,
            //     "user_id": "user_id",
            //     "token": "token",
            //     "session_id": "9UC2SPAT6752V4GO7WZ3YJKNYUSDSB"
            //   }

            var dataReq = {
                command_id: 3,
                request_key: loginInfo.request_key,
                timestamp: loginInfo.timestamp,
                user_id: loginInfo.user_id,
                token: loginInfo.token,
                session_id: param.room,
            }

            var resp = await Helper.RequestPromise({
                url: serverAI + router,
                method: 'POST',
                body: dataReq,
                json: true
            })

            if (resp.result == 1) {
                return resp.success
            }

        } catch (ex) {
            console.error(ex);
        }        return false;
    },
    /*
    name PatientSummary
    params ={
        username : <string> 
    }
    */
    PatientSummary: async function (params) {
        try {
            var router = AppConst.PATIENT_SUMMARY

            var loginInfo = await GenTokenAI()
            if (!loginInfo) {
                return false;
            }

            var dataReq = {
                request_key: loginInfo.request_key,
                timestamp: loginInfo.timestamp,
                user_id: loginInfo.user_id,
                token: loginInfo.token,
                username: params.username,
                command_id : params.command_id || 4,
                human_part_code : params.human_part_code || '' 
            }

            var resp = await Helper.RequestPromise({
                url: serverAI + router,
                method: 'POST',
                body: dataReq,
                json: true
            })


            if (resp.result == 1) {
                resp = resp.success
            }

            return resp;

        } catch (ex) {
            console.error(ex);
        }

        return false;

    },
    SendQuesToAIAndUpdate : async(question)=>{
        let updateSuggest = await QuestionAnswerCtrl.SendToAI(question._id);
        if (updateSuggest && updateSuggest.result == 1){
            var suggestQuesion =  updateSuggest.success.question_category;
            if (suggestQuesion){
                var suggestIds = []
                suggestQuesion.forEach(item => {
                    suggestIds.push({
                        _id : item.specialty,
                        rate : item.rate
                    });
                })
                let updateInfo = { suggest_speciality : suggestIds };
                // Auto distribute if > 80%
                suggestQuesion.sort((a,b)=> { return b.rate - a.rate; })
                if (suggestQuesion[0].rate > 0.8){
                    updateInfo.speciality = suggestQuesion[0].specialty;
                    updateInfo.ai_distributed = true;
                    updateInfo.status = 2 
                    updateInfo.modified_status_time = new Date()
                    try {
                        console.log("suggestQuesion updateInfo == ", updateInfo)
                        let update = await QuestionAnswerModel.Model.update({_id : question._id },{ $set : updateInfo })
                        if (update){
                            let data = dataSendDoctor(question);
                            let sendNotiBySpecicalityID = await FireBaseService.SendNotiBySpecicalityIDPromise(updateInfo.speciality, data);
                            if (sendNotiBySpecicalityID) {
                                if (sendNotiBySpecicalityID.lstResult && sendNotiBySpecicalityID.lstResult.length !== 0) { Helper.ConsoleLog("Send Noti By Specicality success: ", sendNotiBySpecicalityID.lstResult); }
                                if (sendNotiBySpecicalityID.lstError && sendNotiBySpecicalityID.lstError.length !== 0) { Helper.ConsoleLog("Send Noti By Specicality fail: ", sendNotiBySpecicalityID.lstError); }
                            }
                            
                            CallAIConfirm(question._id).then(suc =>{}).catch(ex => { console.error(ex) })
                            return;
                        }
                    } catch (error) { return Helper.ConsoleLog(error); }
                }else{
                    let update = await QuestionAnswerModel.Model.update({_id : question._id },{ $set : updateInfo });
                    if (update) { Helper.ConsoleLog("Update normal question successfull"); }
                    return;
                }

            }   
        }
    }
}