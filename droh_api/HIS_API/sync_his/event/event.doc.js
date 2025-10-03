
/**
 * @apiDefine AppError Format error app.
 */

/**
 * @api {GET} /his_api/v1/events
 * @apiName Create Event.
 * @apiGroup HIS_API
 * @apiUse AppError
 * @apiDescription 
   API to create event on DrOH.
 * @apiParam {String} his_token (headers) token secret server.
 * @apiParam {Object} one_health_msg (body) Data request.
 * @apiParamExample {json} 
{
    "one_health_msg" : {
        "type" : "his_create_user",
        "meta" : {
            "patient_code" : "546166"
        }
    }
}
 * @apiSuccess {Object} one_health_msg  Data response.
 * @apiSuccess {String} one_health_msg.event_id Id of event created.
 * @apiSuccessExample Success-Response:
 *     HTTP/1.1 200 OK
{
    "result": "true",
    "one_health_msg": {
       "event_id" : "5b14997b08b318095c976316"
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
 *           "message": "problem with data""
 *        },
 *        "result" : "false",
 *        "one_health_msg": {}
 *       }
 *    }
 *
 *  @apiError (AppError) {String} code Error code.
 *  @apiError (AppError){String} description Description code.
 */


