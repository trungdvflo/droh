
/**
 * @apiDefine AppError Format error app.
 */

/**
 * @api {POST} /his_api/v1/refund_payment/:pay_receipt_code 
 * REFUND PAYMENT.
 * @apiGroup HIS_API
 * @apiUse AppError
 * @apiDescription 
 - Demo please call https://dev-mobile.onehealth.vn:3000/his_api/v1/refund_payment/1U805926
 * @apiParam {String} pay_receipt_code (query param) code invoice (HIS) will be refunded.
 * @apiParam {String} his_token (headers) token secret server.
 * @apiParam {Object} one_health_msg format data body.
 * @apiParam {Object} one_health_msg.refund_info refund info.
 * @apiParam {String} one_health_msg.refund_info.pay_receipt_code Code transaction refund of HIS.
 * @apiParam {String} one_health_msg.refund_info.pay_receipt_id Id transaction refund of HIS.
 * @apiParam {String} one_health_msg.refund_info.payment Payment type ('droh','by_cash').
 * @apiParam {String} one_health_msg.refund_info.amount Amount refund.
 * @apiParam {String} one_health_msg.pay_receipt_id  Id invoice will be refunded.
 * 
 *  @apiParamExample {json} Request-Example:
 *     {
 *       "one_health_msg": {
 *          "refund_info" : {
 *              "pay_receipt_id" : 12345123
 *              "pay_receipt_code" : "2C110121",
 *              "payment" : "droh",
 *              "amount" : 100000
 *          },
 *          "pay_receipt_id" : 123123
 *       }
 *     }
 *
 * @apiSuccess {Object} one_health_msg  Invoice info.
 * @apiSuccess {Object} one_health_msg.inv_code  DrOH invoice code.
 * @apiSuccess {Object} one_health_msg.status  status invoice.
 * @apiSuccess {Object} one_health_msg.amount  amount refund.
 * @apiSuccessExample Success-Response:
 *     {
 *       "result" : "true",
 *       "error" : null,
 *       "one_health_msg": {
 *          "inv_code" : "PC-10072019-034290",
 *          "status" : "paid",
 *          "amount" : 100000
 *       }
 *     }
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


