
let Helper = require('../helper/helper');
let ErrUtil = require('../error_code');
let Config = require('../config/config.json')
module.exports = {
    Payment: async (req, res, next) => {
        try {
            let token = req.headers.oh_token || req.query.oh_token;
            let data = (req.body && req.body.one_health_msg) ? req.body.one_health_msg : {}
            if (!data.patient_code) return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'vi', 'Mã bệnh nhân là bắt buộc'))
            if (!data.action) return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'vi', 'Bạn phải chọn hành dộng'))

            let dataSend = {
                patient_code : data.patient_code,
                action : data.action,
                phone : [ data.phone ], 
                title : 'Thanh toán viện phí',
                body : 'Thanh toán viện phí'
            }

            if (data.amount_suggest){
                dataSend.amount_suggest = data.amount_suggest
            }

            let server = Config.droh_api;
            let route = '/auto-pay-service-config/pay-immediately';
          
            let result = await Helper.RequestPromise({
                url : server + route,
                method : 'POST',
                headers  :{
                    oh_token : token
                },
                body : {
                    one_health_msg : dataSend
                },
                json: true
            })

            if (result && result.result && result.result.toString() != 'false')
                return Helper.successHandler(res,true,200,{})
            
            return Helper.successHandler(res,false,201,{},result.error)

        } catch (ex) {
            console.error(ex)
            return Helper.successHandler(res,false,403,{},ErrUtil.GetERR('ProblemData'))
        }
    }
}