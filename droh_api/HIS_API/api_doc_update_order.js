/**
 * @apiDefine AppError Format error
 */

/**
 * @api {PUT} /his_api/v1/patient_order/:code UPDATE ORDER.
 * @apiName Update order.
 * @apiGroup HIS_API
 * @apiUse AppError
 * @apiParam {String} code (param) id order code Ext(SV000471).
 * @apiParam {String} his_token (headers) token secret server.
 * @apiParam {Object} one_health_msg (body) Object data.
 * @apiParam {Object} one_health_msg.patient (body) (require) Patient Info.
 * @apiParam {String="registed","cancel","refund"} one_health_msg.order_status  (require) Order status update.
 * @apiParam {Object[]} one_health_msg.paraclinicals  (require) List service update.
 * @apiParam {String="registed","cancel","refund"} one_health_msg.paraclinicals.status  (require) Service status update.
 * @apiParam {String} one_health_msg.paraclinicals.service.mobile  (require) ID of service in mobile.
 * @apiParam {Object} one_health_msg.his_invoice  (require) Info invoice of HIS.
 * @apiParamExample {json} Request-Example:
 {
    "one_health_msg" : {
        "patient" : { 
            "patient_code" : "65479",
            "phone" : "0986616952",
            "birthday" : "2007-01-01",
            "identify_id" : "012312031200",
            "name" : "Phu",
            "sex" : "male"
        },
        "order_status" : "registed",
        "paraclnicals" : [
            {
                "status" : 'registed',
                "service" : {
                    "mobile_id" : "5aebbe0562793914b98ff288"
                }
            },
            {
                "status" : "cancel",
                "service" : {
                    "mobile_id" : "5aebbe0562793914b98ff288"
                }
            },
            {
                "status" : "registed",
                "service" : {
                    "mobile_id" : "5aebbe0562793914b98ff288"
                }
            }
        ],
        "his_invoice" : {
            "code" : "INV001213",
            "originMoney": 100000,
            "totalMoney": 100000,
            "amount_unpay" : 0,
            "amount_paid" : 100000,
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
            "order_status" : "registed",
            "patient" : {
                "profile_id" : "5aebbe0562793914b98ff287", 
                "phone": "0904531347",
                "last_name": "phamhhhh",
                "first_name": "phu 123",
                "patient_code" : "65479",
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
                    "status" : "registed"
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
                    "state" : "registed"
                    "service": {
                        "type" : "primary",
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
                    "status" : "registed"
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
                "amount_unpay" : 0,
                "amount_paid" : 100000,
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
 *    HTTP/1.1 500 OK
 *    {
 *       {
 *        "error": {
 *           "name" : "ProblemData",
 *           "status" : "200",
 *           "message" : "Problem with data"
 *        },
 *        "result" : "false",
 *        "one_health_msg" : {}
 *        
 *    }
 *
 *  @apiError (AppError) {Object} error  Error info.
 *  @apiError {String} ProblemData    Problem with internal server.
 *  @apiError {String} InvalidFormat  Request invalid format.
 *  @apiError {String} OrderNotFound  Not found order.
 *  @apiError {String} OrderNotFound  Not found order.
 *  @apiError {String} OrderStatusInvalid  Order status invalid.
 *  @apiError {String} ServiceStatusInvalid  Service status invalid.
 */
