
/**
 * @apiDefine AppError Format error app.
 */

/**
 * @api {GET} /his_api/v1/patient_order/:code GET DETAIL ORDER.
 * @apiName GET Order Service Detail.
 * @apiGroup HIS_API
 * @apiUse AppError
 * @apiDescription 
 - Set url test=true&pay='paid' get demo invoice paid and  test=true&pay='unpay' get demo un pay.
 - Demo please call https://dev-mobile.onehealth.vn:3000/his_api/v1/search_order/SV000471?test=true&pay=unpay
 * @apiParam {String} code (query param) code order.
 * @apiParam {String} his_token (headers) token secret server.
 * @apiSuccess {Object} one_health_msg  Order info.
 * @apiSuccess {String} one_health_msg.order_status  Status order ('draft','wait_regis','registed','cancel','refund','done').
 * @apiSuccess {Object} one_health_msg.patient  Patient info.
 * @apiSuccess {String} one_health_msg.patient.profile_id  Profile ID.
 * @apiSuccess {String} one_health_msg.patient.patient_code  HIS patient code.
 * @apiSuccess {Object[]} one_health_msg.paraclinicals  List pracalinical.
 * @apiSuccess {Sring} one_health_msg.paraclinicals.status  status parclinical ('draft','wait_regis','registed','cancel','refund','done').
 * @apiSuccess {Object} one_health_msg.paraclinicals.service  Service info. 
 * @apiSuccess {String} one_health_msg.paraclinicals.service.mobile_id  Id service register in app.
 * @apiSuccess {String} one_health_msg.paraclinicals.service.type  Type service ('primary','option') 
 * @apiSuccess {Object} one_health_msg.invoice Invoice info.
 * @apiSuccess {String} one_health_msg.invoice.status  Status of invoice ('paid','unpaid') 
 * @apiSuccessExample Success-Response:
 *     HTTP/1.1 200 OK
{
    "result": "true",
    "one_health_msg": {
        "_id": "5aebbe0562793914b98ff287",
        "code": "SV000471",
        "note": "",
        "his_verify": true,
        "modified_time": "2018-07-25 10:05:11",
        "created_time": "2018-07-25 10:05:11",
        "order_status" : "new",
        "patient" : {
            "profile_id" : "5aebbe0562793914b98ff287", 
            "phone": "0904531347",
            "last_name": "phamhhhh",
            "first_name": "phu 123",
            "patient_code" : "",
            "sex" : "male",
            "birthday": "2001-07-25",
            "location": {
                "province": {
                    "code": 701,
                    "vi_name": "Thành phố Hồ Chí Minh"
                },
                "district": {
                    "district_id": 70125,
                    "code": 701,
                    "vi_name": "Quận Gò Vấp"
                },
                "ward": {
                    "code": 701,
                    "ward_id": 7012503,
                    "vi_name": "Phường 3"
                }
            },
        },
        "paraclinicals": [
            {
                "created_time": "2018-07-25 10:05:11",
                "diagnose": "Khám tổng quát",
                "note": "Gói khám",
                "status" : "wait_regis"
                "service": {
                    "type" : "primary",
                    "en_group_name": "Laboratory",
                    "vi_group_name": "Xét nghiệm",
                    "service_group_id": 14,
                    "insurance_name": "",
                    "insurance_price": 850000,
                    "normal_price": 1020000,
                    "en_name": "DV Khám kết hôn",
                    "vi_name": "Khám kết hôn",
                    "item_type": "laboratory",
                    "payment_type": "before",
                    "code_insurance": "",
                    "code": "KH-kethon",
                    "service_id": 2236477,
                    "mobile_id": "5aebbe0562793914b98ff288"
                }
            },
            {
                "created_time": "2018-07-25 10:05:11",
                "diagnose": "Khám tổng quát",
                "note": "Gói khám",
                "state" : "wait_regis"
                "service": {
                    "type" : "option",
                    "en_group_name": "Laboratory",
                    "vi_group_name": "Xét nghiệm",
                    "service_group_id": 14,
                    "insurance_name": "",
                    "insurance_price": 60000,
                    "normal_price": 72000,
                    "en_name": "Xn Acid Phosphatase",
                    "vi_name": "Xn Acid Phosphatase",
                    "item_type": "laboratory",
                    "payment_type": "before",
                    "code_insurance": "",
                    "code": "XN-ACIDPP",
                    "service_id": 3249046,
                    "mobile_id": "5aebbe0562793914b98ff28a"
                }
            },
            {
                "created_time": "2018-07-25 10:05:11",
                "diagnose": "Khám tổng quát",
                "note": "Gói khám",
                "status" : "wait_regis"
                "service": {
                    "type" : "option"
                    "en_group_name": "Thủ thuật - Phẫu thuật",
                    "vi_group_name": "Thủ thuật - Phẫu thuật",
                    "service_group_id": 21,
                    "insurance_name": "Nội soi mật tuỵ ngược dòng (ERCP)",
                    "insurance_price": 7500000,
                    "normal_price": 9000000,
                    "en_name": "Nội soi mật tụy tán sỏi + đặt stent",
                    "vi_name": "Nội soi mật tụy tán sỏi + đặt stent",
                    "item_type": "endoscopy",
                    "payment_type": "before",
                    "code_insurance": "03.1046.0141",
                    "code": "NSD-25",
                    "service_id": 12415923,
                    "mobile_id": "5aebbe0562793914b98ff28c"
                }
            }
        ],
        "invoice": {
            "code" : "INV001233",
            "originMoney": 100000,
            "totalMoney": 100000,
            "amount_unpay" : 10000,
            "amount_paid" : 0,
            "amount_tax" : 0,
            "cashType": "out",
            "paymentSystem": "his",
            "modified_time": "2018-07-25 10:05:11",
            "created_time": "2018-07-25 10:05:11",
            "discountMoney": 0,
            "status": "paid"
        }
    }
}
 *
 * @apiSuccess {String} result true/false.
 * @apiSuccess {Object} error  Error object description.
 * @apiSuccess {Object} one_health_msg  Reponse data.
 *
 * @apiErrorExample {json} Error-Response:
 *    HTTP/1.1 200 OK
 *    {
 *       {
 *        "error": {
 *           "code":"002",
 *           "description": "problem with data""
 *        },
 *        "result" : "false",
 *        "one_health_msg": {}
 *       }
 *    }
 *
 *  @apiError (AppError) {String} code Error code.
 *  @apiError (AppError){String} description Description code.
 */


