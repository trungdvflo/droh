const Helper = require('../helper/helper');
const VoiceOTPModel = require('../models/voice_otp');
const providerMobile = require('../helper/provider_mobile');
const moment = require('moment');
const provider = 'vietguys'
const errorCode = {
    '0': 'Gửi thành công',
    '-1': 'Chưa truyền đủ tham số',
    '-2': 'Máy chủ đang bận',
    '-3': 'Không tìm thấy tài khoản người dùng',
    '-4': 'Tài khoản bị khoá',
    '-5': 'Thông tin xác thực chưa chính xác',
    '-6': 'Chưa kích hoạt tính nắng gữi API',
    '-7': 'IP bị giới hạn truy cập',
    '-8': 'Tên thương hiệu chưa khai báo',
    '-9': 'Tài khoản hết credits gữi tin',
    '-10': 'Số điện thoại chưa chính xác',
    '-11': 'Số điện thoại nằm trong danh sách từ chối nhận tin.',
    '-12': 'Hết credits gữi tin.',
    '-13': 'Tên thương hiệu chưa khai báo',
    '-14': 'Số kí tự vượt quá 459 kí tự (lỗi tin nhắn dài)',
    '-16': 'Gữi trùng số diện thoại, thương hiệu, nội dung trong 01 phút',
    '-18': 'Nội dung có chứa từ khoá quản cáo',
    '-19': 'Vượt quá số tin nhắn giới hạn trong một ngày do khách hàng quy định',
    '-20': 'Sai template đầu số di động cố định',
    '-22': 'Lỗi giữ số chuyển mạng'
}

const Config = {
    url: 'https://cloudsms.vietguys.biz:4438/api/index.php',
    account: 'onehealth',
    password: '5vg42',
    service_id: "ONEHEALTH",
    phone: "904531347",
    template: "Ma xac nhan cua ban la 123456"
}

//EXT resp 
// {
//     "msgid":"995.84908176769.1ec857f40850f4b",
//     "log":"Gui thanh cong",
//     "carrier":"mobifone",
//     "error":0,
//     "error_code":"-8"

//   }

function SendVoiceOTPVietGuyProvider(phone, sms, messageId) {
    return new Promise(async (resolve, reject) => {
        try {
            // phone replace to 84 
            if (phone[0] == '0') {
                phone = phone.replace('0', '84')
            }
            console.log(phone);
           
            var params = {
                u: Config.account,
                pwd: Config.password,
                from: Config.service_id,
                phone: phone,
                bid: messageId, // Transaction ID DrOH
                type: 8, // UNICODE 
                json: 1, // Resp json format
                sms: encodeURI(sms)
            }

            console.log(params)

            var body = await Helper.RequestPromise({
                url: Config.url,
                qs: params,
                json: true
            })

            console.log('Voice OTP resp ', body);
            // error : 0 - success , 1 - fail
            if (body.error == 1) {
                console.log('Voice OTP error', errorCode[body.error_code])
                return reject('')
            }

            resolve(body);
        } catch (ex) {
            console.error(ex);
            return false;
        }
    })
}

module.exports = {
    SendVoiceOTP: async function (phone, sms) {
        try {

            // Create log and send
            switch (provider) {
                case 'vietguys':
                    var created = await VoiceOTPModel.Model.create({
                        phones: [phone],
                        message: sms,
                        message_id: `${moment().format('DDMMYYYY')}_${(new Date().getTime())}`,
                        provider_mobile: providerMobile.phoneNumber(phone),
                        provider: provider
                    })

                    var resp = await SendVoiceOTPVietGuyProvider(phone, sms, created.message_id)
                    var result = false;
                    var dataUpdate = {}
                    if (!resp){
                        dataUpdate = {
                            status: 'fail',
                            error: {
                                message: 'lỗi kết nối.'
                            }
                        }
                    }


                    if (resp.error == 1){
                        dataUpdate = {
                            status: 'fail',
                            provider_resp: resp,
                            error: {
                                error_code: resp.error_code,
                                message: errorCode[resp.error_code]
                            }
                        }
                    }else{
                        result = true;
                        dataUpdate = {
                            status: 'sent',
                            provider_resp: resp
                        }

                    }
                        
                    var update = await VoiceOTPModel.Model.update({ _id: created._id }, {
                        $set: dataUpdate
                    })

                    return {
                        result : result
                    }
            }

        } catch (ex) {
            console.error(ex);
            return {
                result: false,
                message: ex.message
            }
        }
    },
    VoiceOTPErrCode: errorCode
}

