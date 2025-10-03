
/**
 * @apiDefine AppError Format error app.
 */

/**
 * @api {POST} /pac_api/v1/patient_notify/:code Notify result paraclinical
 * @apiName GET Order Service Detail.
 * @apiGroup PAC_API
 * @apiUse AppError
 * @apiDescription 
 - Set url test=true&pay='paid' get demo invoice paid and  test=true&pay='unpay' get demo un pay.
 - Demo please call https://dev-mobile.onehealth.vn:3000/pac_api/v1/patient_notify/:code
 - Demo please use pac_token = '1aa2505e797ba286cee3be50d03a40d07270c085'
 * @apiParam {String} code (query param) patient_code.
 * @apiParam {String} pac_token (headers) token of server.
 * @apiParam {Object} one_health_msg Data request.
 * @apiParam {String} one_health_msg.phone phone number of user.
 * @apiParam {String} one_health_msg.ticketId His ticket id.
 * @apiParam {String} one_health_msg.patientId patient_code.
 * @apiParam {String} one_health_msg.modality Service type(LAB,RIS).
 * @apiParam {String} one_health_msg.orderStatus Service status.
 * @apiParam {Array}  one_health_msg.result list results.
 * @apiParam {String} one_health_msg.services list info services(modality = LAB).
 * @apiParamExample {json} Request-Example LAB:
{
   "one_health_msg": {
         "id": 2274662,
         "patientId": 380907,
         "ticketId": 44446722,
         "ticketItemId": 44446728,
         "itemId": 244446728,
         "mobileId": null,
         "mobileCode": null,
         "mobileDate": null,
         "orderDate": "2018-03-02 13:46:07",
         "updateDate": "2019-08-24 09:16:21",
         "orderStatus": "4",
         "accessionId": "LAB201803020646",
         "notes": "KHẨN ",
         "diagnosis": "BỨOU GIÁP",
         "serviceName": "XN Tổng phân tích tế bào máu bằng máy đếm laser",
         "departmentName": "HĐ III Phòng Khám",
         "providerName": "TS BS Phạm Văn Bùng",
         "modality": "LAB",
         "deleted": "0",
         "result": {
            "resultCode": "020318-5982",
            "dateIn": "2018-03-02 12:47:00",
            "dateGet": "2018-03-02 12:47:00",
            "comment": null,
            "doctorOrder": "TS BS Phạm Văn Bùng",
            "placeOrder": "PHÒNG KHÁM",
            "placeObject": "NGOẠI TRÚ",
            "reportUrl": "/api/report/lab/2b6b524d4a44345045524d3d6f345a7551597075713433795948464a637134507a513d3d",
            "isResultLater": false,
            "testList": [
               {
                  "testCode": "002ABO         ",
                  "testName": "         Nhóm máu ABO (KT phiến đá)",
                  "result": "O",
                  "normalRange": "                                    ",
                  "unit": "               "
               },
               {
                  "testCode": "003Rh          ",
                  "testName": "         Rh (KT phiến đá)",
                  "result": "+",
                  "normalRange": null,
                  "unit": null
               },
               {
                  "testCode": "010TPTTBM      ",
                  "testName": "* TPT tế bào máu bằng máy đếm Laser",
                  "result": ".",
                  "normalRange": null,
                  "unit": null
               },
               {
                  "testCode": "012WBC         ",
                  "testName": "        WBC",
                  "result": "7.67",
                  "normalRange": "4.5 - 10.5                          ",
                  "unit": "K/mm3          "
               },
               {
                  "testCode": "013NEU%        ",
                  "testName": "        NEU %",
                  "result": "52.6",
                  "normalRange": "43.0 - 72.0                         ",
                  "unit": "%              "
               },
               {
                  "testCode": "014LYM%        ",
                  "testName": "        LYM%",
                  "result": "35.1",
                  "normalRange": "18.0 - 43.0                         ",
                  "unit": "%              "
               },
               {
                  "testCode": "017MONO%       ",
                  "testName": "        MONO%",
                  "result": "7.62",
                  "normalRange": "4.0 - 12.0                          ",
                  "unit": "%              "
               },
               {
                  "testCode": "018EOS%        ",
                  "testName": "        EOS%",
                  "result": "4.18",
                  "normalRange": "0.0 - 8.0                           ",
                  "unit": "%              "
               },
               {
                  "testCode": "019BASO%       ",
                  "testName": "        BASO%",
                  "result": "0.51",
                  "normalRange": "0.0 - 2.0                           ",
                  "unit": "%              "
               },
               {
                  "testCode": "020NEU         ",
                  "testName": "        NEU",
                  "result": "4.03",
                  "normalRange": "1.8 - 7.7                           ",
                  "unit": "K/mm3          "
               },
               {
                  "testCode": "021LYM         ",
                  "testName": "        LYM",
                  "result": "2.69",
                  "normalRange": "1.0 - 4.8                           ",
                  "unit": "K/mm3          "
               },
               {
                  "testCode": "024MON         ",
                  "testName": "        MONO",
                  "result": "0.584",
                  "normalRange": "0.2 - 0.9                           ",
                  "unit": "K/mm3          "
               },
               {
                  "testCode": "025EOS         ",
                  "testName": "        EOS",
                  "result": "0.321",
                  "normalRange": "0.0 - 0.7                           ",
                  "unit": "K/mm3          "
               },
               {
                  "testCode": "026BASO        ",
                  "testName": "        BASO",
                  "result": "0.039",
                  "normalRange": "0.0 - 0.4                           ",
                  "unit": "K/mm3          "
               },
               {
                  "testCode": "027RBC         ",
                  "testName": "        RBC",
                  "result": "4.66",
                  "normalRange": "4.0 - 5.4                           ",
                  "unit": "T/mm3          "
               },
               {
                  "testCode": "028HGB         ",
                  "testName": "        HGB",
                  "result": "14.6",
                  "normalRange": "11.0 - 15.5                         ",
                  "unit": "g/dl           "
               },
               {
                  "testCode": "029HCT         ",
                  "testName": "        HCT",
                  "result": "39.8",
                  "normalRange": "34.4 - 48.0                         ",
                  "unit": "%              "
               },
               {
                  "testCode": "030MCV         ",
                  "testName": "        MCV",
                  "result": "85.6",
                  "normalRange": "80.0 - 97.0                         ",
                  "unit": "um3            "
               },
               {
                  "testCode": "031MCH         ",
                  "testName": "        MCH",
                  "result": "31.4",
                  "normalRange": "27.0 - 33.0                         ",
                  "unit": "pg             "
               },
               {
                  "testCode": "032MCHC        ",
                  "testName": "        MCHC",
                  "result": "36.7",
                  "normalRange": "31.0 - 36.0                         ",
                  "unit": "g/dl           "
               },
               {
                  "testCode": "033RDW         ",
                  "testName": "        RDW",
                  "result": "9.1",
                  "normalRange": "11.0 - 14.5                         ",
                  "unit": "%              "
               },
               {
                  "testCode": "034PLT         ",
                  "testName": "        PLT",
                  "result": "217.",
                  "normalRange": "150.0 - 440.0                       ",
                  "unit": "K/mm3          "
               },
               {
                  "testCode": "035MPV         ",
                  "testName": "        MPV",
                  "result": "6.73",
                  "normalRange": "6.0 - 11.0                          ",
                  "unit": "um3            "
               },
               {
                  "testCode": "074TQ          ",
                  "testName": "             TQ",
                  "result": "11.70",
                  "normalRange": "10.6 - 14.9                         ",
                  "unit": "s              "
               },
               {
                  "testCode": "078TCK         ",
                  "testName": "             TCK",
                  "result": "32.10",
                  "normalRange": "23.0 - 35.0                         ",
                  "unit": "s              "
               },
               {
                  "testCode": "129GLU         ",
                  "testName": "Glucose",
                  "result": "5.47",
                  "normalRange": "4.1 - 6.6                           ",
                  "unit": "mmol/L         "
               },
               {
                  "testCode": "139BUN         ",
                  "testName": "BUN",
                  "result": "2.30",
                  "normalRange": "0.85 - 4.15                         ",
                  "unit": "mmol/L         "
               },
               {
                  "testCode": "141CRE         ",
                  "testName": "Creatinine",
                  "result": "98.78",
                  "normalRange": "45.0 - 84.0 ",
                  "unit": "µmol/L         "
               },
               {
                  "testCode": "155AST         ",
                  "testName": "AST (SGOT)",
                  "result": "19.70",
                  "normalRange": "<37.0                               ",
                  "unit": "U/L            "
               },
               {
                  "testCode": "156ALT         ",
                  "testName": "ALT (SGPT)",
                  "result": "22.40",
                  "normalRange": "<40.0                               ",
                  "unit": "U/L            "
               },
               {
                  "testCode": "157GGT         ",
                  "testName": "GGT",
                  "result": "61.01",
                  "normalRange": "<35.0 - 45.0                        ",
                  "unit": "U/L            "
               },
               {
                  "testCode": "275HIV1-2      ",
                  "testName": "Determine HIV 1-2 (Rapid test) ",
                  "result": "Negative",
                  "normalRange": "Negative                            ",
                  "unit": "               "
               },
               {
                  "testCode": "351TSH         ",
                  "testName": "TSH ",
                  "result": "1.03",
                  "normalRange": "0.4 - 4.0                           ",
                  "unit": "µIU/ml         "
               },
               {
                  "testCode": "352FT4         ",
                  "testName": "Free T4",
                  "result": "18.00",
                  "normalRange": "12.0 - 22.0                         ",
                  "unit": "pmol/L         "
               },
               {
                  "testCode": "353FT3         ",
                  "testName": "Free T3",
                  "result": "4.51",
                  "normalRange": "3.1 - 6.8                           ",
                  "unit": "pmol/L         "
               }
            ]
         },
         "sid": "020318-5982",
         "phone": "0938433614",
         "quantity": 1,
         "serviceCode": "XN-CTM",
         "serviceId": 10387,
         "services": [
            {
               "ticketId": 44446722,
               "ticketItemId": 44446728,
               "quantity": 1,
               "serviceCode": "XN-CTM",
               "serviceId": 10387,
               "serviceName" : "XN-CTM"
            },
            {
               "ticketId": 44446722,
               "ticketItemId": 44446730,
               "quantity": 1,
               "serviceCode": "XN-GS",
               "serviceId": 5380652,
               "serviceName" : "XN-CTM"
            }
         ]
      }
}
 * @apiParamExample {json} Request-Example RIS:
 {
   "one_health_msg": {
         "id": 2788495,
         "patientId": 380907,
         "ticketId": 43899531,
         "ticketItemId": 43897095,
         "itemId": 343897095,
         "mobileId": null,
         "mobileCode": null,
         "mobileDate": null,
         "orderDate": "2019-08-23 09:34:08",
         "updateDate": "2019-08-23 16:03:26",
         "orderStatus": "4",
         "accessionId": "US201908230001",
         "notes": null,
         "diagnosis": null,
         "serviceName": "SA thai nhi trong 3 tháng cuối",
         "departmentName": "HĐ III Phòng Khám",
         "providerName": null,
         "modality": "US",
         "deleted": "0",
         "result": {
            "resultCode": "US201908230001",
            "performedDate": "2019-08-23 15:13:31",
            "conclusion": null,
            "description": null,
            "descriptionJSON": null,
            "comments": null,
            "machine": "PHILIPS HD7",
            "placePerformedName": "HĐ III CĐHA",
            "performedName": "BS CKI Bùi Thị Thanh Trúc",
            "reportUrl": "/api/report/ris/7061506d30305358414d453d49572b2f6a4d4a506d65553d",
            "images": []
         },
         "phone": "0938433614",
         "quantity": 1,
         "serviceCode": "SA-3tc",
         "serviceId": 31723915
   }
}
 * @apiSuccess {Object} one_health_msg response info.
 * @apiSuccess {String} one_health_msg.user_status User status ('acive','not_existed','deactive')
 * @apiSuccessExample Success-Response:
 *     HTTP/1.1 200 OK
{
    "result": true,
    "one_health_msg": {
       "user_status" : "active" 
    }
}
 *
 * @apiSuccess {String} result true/false.
 * @apiSuccess {Object} error  Error object message.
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
 *        "result" : false,
 *        "one_health_msg": {}
 *       }
 *    }
 *
 *  @apiError (AppError) {String} code Error code.
 *  @apiError (AppError){String} description Description code.
 */


