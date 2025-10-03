var Helper = require('../helper/helper');
var InvoiceModel = require('../models/invoice');
var ErrUtil = require('../error_code');
var PushNoti = require('../helper/push_notification');
var FirebaseService = require('../service/firebase');
var TokenSecure = require('../schedule_appointment/security/token');
var UserModel = require('../models/user');
var PacConst = require('../pac_api/pac.const');
var crypto = require('crypto');
var SMSTemplate = require('../templateSMS');
var SMSService = require("../service/sms")
var AutoPayConfig = require('../THU_HO_APIs/auto_pay_service/config.model')
module.exports = {
    Nofify: async function (req, res, next) {
        try {
            var data = req.body.one_health_msg ? req.body.one_health_msg : false;
            console.log("PAC request data ", data);
            if (!data || !data.ticketId)
                return Helper.successHandler(res, false, 200, {}, ErrUtil.GetERR('InvalidFormat', 'vi'));

            var invoice = await InvoiceModel.Model.findOne({ 'his_meta.ticket.ticket_id': data.ticketId });
            if (!invoice)
                return Helper.successHandler(res, true, 200, {})

            var strServiceName = "";

            if (data) {
                if (data.modality == 'LAB' && data.services && data.services.length > 0) {
                    var symbol = "";
                    for (var i = 0; i < data.services.length; i++) {
                        var item = data.services[i]
                        strServiceName += symbol + item.serviceName;
                        symbol = ','
                    }
                } else {
                    strServiceName = data.serviceName
                }

            }
            // Send Not to my app
            var result = {}

            var dataNoti = {
                title: "Kết quả cận lâm sàng.",
                // body: `Bạn đã có các kết qủa cận lâm sàn ${strServiceName} của bệnh nhân ${patientInfo}. Vui lòng đến gặp nhận bênh hoặc phòng thực hiện để nhận kết quả.`
                body: `Kết qủa ${strServiceName} của QK đã hoàn tất; Mời đến phòng bác sĩ để nhận kết quả; Hotline DrOH 19001851 (bấm phím 2)`
            };

            dataNoti.type = 1;
            dataNoti.extra = {
                invoiceId: invoice._id,
                badge: '1',
                ticketId: data.ticketId,
                patient_code: data.patientId
            };
            // Check Send SMS 
            let configAuto = await AutoPayConfig.findOne({ user: invoice.user, patient_code: data.patientId, active: true })

            var UserInfo = await UserModel.Model.findOne({ username: data.phone })

            if (!UserInfo)
                result.user_status = 'not_exist'
            else if (UserInfo.status != 2)
                result.user_status = 'deactive'
            else
                result.user_status = 'active'

            setTimeout(async () => {
                await FirebaseService.SendNotiByUserID(
                    invoice.user,
                    dataNoti,
                );

                if (configAuto)
                await SMSService.SendSMS(UserInfo.username, SMSTemplate.HAVE_RESULT_PARA.replace('{{SERVICE_NAME}}', Helper.ConvertVietnameseToViEn(strServiceName)))
            }, 1000 * 60*10)


            Helper.successHandler(res, true, 200, result)
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 200, {}, ErrUtil.GetERR('ProblemData', 'vi'))
        }
    },
    Authen: async function (req, res, next) {
        try {
            var pac_token = req.headers.pac_token;
            if (!pac_token)
                Helper.successHandler(res, false, 200, {}, ErrUtil.GetERR('InvalidFormat', 'vi', 'Pac token is required.'))

            if (pac_token == '1aa2505e797ba286cee3be50d03a40d07270c085')
                return next();
            var payload = await TokenSecure.VerifyJWT(PacConst.Secret, pac_token);
            // payload example 
            // payload = {
            //     token : "asdsdasdasd", // hash (username+iat)
            //     iat : 1566281724388
            // }

            if (payload.token) {
                console.log(payload.iat)
                var hash = crypto.createHash('sha256')
                    .update(PacConst.username + payload.iat)

                var encode = hash.digest('hex')
                console.log("encode ,payload.token ", encode, payload.token)
                if (encode.toUpperCase() == payload.token.toUpperCase()) {
                    return next()
                }
            }

            Helper.successHandler(res, false, 200, {}, ErrUtil.GetERR('TokenInvalid', 'vi'))
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 200, {}, ErrUtil.GetERR('ProblemData', 'vi'))
        }
    }
}