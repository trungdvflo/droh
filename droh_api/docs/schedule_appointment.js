/**
 * @apiVersion 0.1.0
 */

/**
 * @api {get} /droh-api/other_hos/schedule_appointments Get Appointment List
 * @apiVersion 0.1.0
 * @apiName GetScheduleAppointment
 * @apiGroup ScheduleAppointment
 * @apiPermission none
 *
 * @apiDescription Get info Schedule Appointment list
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *        "oh_token": OH Token
 *     }
 *
 *
 * @apiSuccess [Object]  one_health_msg  Schedule Appointment List
 *
 * @apiError InvalidFormat   Not found id, data to update or invalid status
 * @apiSuccessExample
 * 

{
  "result": "true",
  "one_health_msg": {
    "list": [
      {
        "_id": "5ddb5063eb274b3059ee39f3",
        "seq": 2037,
        "code": "SA002037",
        "source": {
          "name": "Ung Bướu",
          "address": "1 Quang Trung"
        },
        "appoint_date": "2019-11-25T17:00:00.000Z",
        "profile": {
          "_id": "5ddb4153eb274b3059ee3663",
          "seq": 4560,
          "code": "PRO76004560",
          "user": "593122cd9462971dbc56c129",
          "birthday": "1992-01-24T03:00:00.000Z",
          "relationship": "owner",
          "sex": "male",
          "__v": 0,
          "drkhoa": {
            "identify_id": "",
            "name": "Phạm Phú",
            "patient_code": "381672",
            "modified_time": "2019-12-19T18:10:29.002Z",
            "sex": "",
            "identity_num": "",
            "birthday": "",
            "phone": "0904531347"
          },
          "nhi_dong": {
            "patient_code": "381673",
            "modified_time": "2019-11-24T10:20:18.116Z",
            "sex": "",
            "identity_num": "",
            "birthday": "",
            "phone": ""
          },
          "ung_buou": {
            "patient_code": "701421.1914000037",
            "modified_time": "2019-12-12T03:17:19.869Z",
            "sex": "",
            "identity_num": "",
            "birthday": "",
            "phone": ""
          },
          "phone": "0904531347",
          "name": "Phạm Phú",
          "deleted": false,
          "modified_time": "2019-12-16T09:28:30.733Z",
          "created_time": "2019-11-25T02:49:55.013Z",
          "his_profile": {
            "name": "Phạm Phú",
            "patient_code": "381672",
            "modified_time": "2019-12-16T03:42:08.224Z",
            "sex": "",
            "identity_num": "",
            "birthday": "",
            "phone": "0904531347"
          },
          "location": {
            "province": {
              "code": 74,
              "en_name": "Bình Dương",
              "vi_name": "Bình Dương",
              "province_id": 711,
              "_id": "5df74e3ea16458652a46c8ca"
            },
            "district": {
              "en_name": "Thị xã Thủ Dầu Một",
              "vi_name": "Thành Phố Thủ Dầu Một",
              "province_id": 711,
              "district_id": 71101,
              "_id": "5df74e3ea16458652a46c8c9"
            },
            "ward": {
              "en_name": "Phường Phú Cường",
              "vi_name": "Phường Phú Cường",
              "auto_suggest_code": "BDTDPC",
              "district_id": 71101,
              "ward_id": 7110101,
              "_id": "5df74e3ea16458652a46c8c8"
            },
            "address": "1"
          },
          "phones": [
            "0904531347"
          ],
          "names": [
            "Phạm Phú"
          ],
          "last_name": "Phạm",
          "first_name": "Phú",
          "active": true
        },
        "exam_area": "5c0e338d466aec42e71561cf",
        "user": {
          "_id": "593122cd9462971dbc56c129",
          "username": "0904531347"
        },
        "sex": "male",
        "__v": 0,
        "room_num": "",
        "cancel_by_his": false,
        "deleted": false,
        "status": "paid",
        "update": [
          
        ],
        "modified_time": "2019-11-25T03:54:12.832Z",
        "created_time": "2019-11-25T03:54:11.858Z",
        "time": "",
        "use_block_time": false,
        "use_insurance": false,
        "exam_type": "27",
        "reason": "",
        "patient_code": "701421.1914000037",
        "num_code_sign_up": "",
        "num_expire": "",
        "num_insurance": "",
        "location": {
          "address": "1",
          "ward": {
            "ward_id": 7110101,
            "district_id": 71101,
            "auto_suggest_code": "BDTDPC",
            "vi_name": "Phường Phú Cường",
            "en_name": "Phường Phú Cường",
            "ub_id": "7110101",
            "nd_id": null,
            "bvhd_id": 7110101,
            "bvhd_district_id": 71101,
            "ub_district_id": 71101,
            "disabled": 0
          },
          "district": {
            "district_id": 71101,
            "province_id": 711,
            "vi_name": "Thành Phố Thủ Dầu Một",
            "en_name": "Thị xã Thủ Dầu Một",
            "ub_id": "71101",
            "ub_province_id": 711,
            "nd_id": null,
            "bvhd_id": 71101,
            "bvhd_province_id": 711,
            "disabled": 0
          },
          "province": {
            "province_id": 711,
            "vi_name": "Bình Dương",
            "en_name": "Bình Dương",
            "code": "74",
            "ub_id": 711,
            "nd_id": null,
            "bvhd_id": 711,
            "disabled": 0
          }
        },
        "phone": "0904531347",
        "name": "Phạm Phú"
      },
      {
        "_id": "5ddb41d0eb274b3059ee36c5",
        "seq": 2036,
        "code": "SA002036",
        "source": {
          "name": "Nhi Đồng",
          "address": "3 Quang Trung"
        },
        "appoint_date": "2019-11-25T08:30:00.000Z",
        "profile": {
          "_id": "5dc53ab9983bd84c78034b21",
          "seq": 4512,
          "code": "PRO89004512",
          "user": "593122cd9462971dbc56c129",
          "relationship": "brother",
          "sex": "male",
          "birthday": "1990-04-08T17:00:00.000Z",
          "num_insurance": "",
          "identity_num": "",
          "gurdian_name": "",
          "__v": 0,
          "drkhoa": {
            "patient_code": "381467",
            "modified_time": "2019-11-08T09:52:01.665Z",
            "sex": "",
            "identity_num": "",
            "birthday": "",
            "phone": ""
          },
          "nhi_dong": {
            "modified_time": "2019-11-08T09:48:05.754Z",
            "sex": "",
            "identity_num": "",
            "birthday": "",
            "phone": ""
          },
          "ung_buou": {
            "patient_code": "701421.1917001024",
            "modified_time": "2019-12-19T18:10:29.002Z",
            "sex": "",
            "identity_num": "",
            "birthday": "",
            "phone": ""
          },
          "phone": "0904531347",
          "name": "Tran van hùng",
          "deleted": false,
          "modified_time": "2019-11-22T02:20:40.792Z",
          "created_time": "2019-11-08T09:51:53.486Z",
          "his_profile": {
            "patient_code": "381468",
            "modified_time": "2019-11-08T09:52:55.729Z",
            "sex": "",
            "identity_num": "",
            "birthday": "",
            "phone": ""
          },
          "location": {
            "province": {
              "disabled": 0,
              "bvhd_id": 701,
              "nd_id": "701",
              "ub_id": 701,
              "code": "79",
              "en_name": "Ho Chi Minh City",
              "vi_name": "Thành phố Hồ Chí Minh",
              "province_id": 701
            },
            "district": {
              "disabled": 0,
              "bvhd_province_id": 701,
              "bvhd_id": 70101,
              "nd_id": "70101",
              "ub_province_id": null,
              "ub_id": "70101",
              "en_name": "Quận 1",
              "vi_name": "Quận 1",
              "province_id": 701,
              "district_id": 70101
            },
            "ward": {
              "disabled": 0,
              "ub_district_id": 70101,
              "bvhd_district_id": 70101,
              "bvhd_id": 7010119,
              "nd_id": null,
              "ub_id": "7010119",
              "en_name": "Phường Cầu Kho",
              "vi_name": "Phường Cầu Kho",
              "auto_suggest_code": "HC01CK",
              "district_id": 70101,
              "ward_id": 7010119
            },
            "address": "2"
          },
          "phones": [
            "0904531347"
          ],
          "names": [
            
          ],
          "last_name": "Tran van",
          "first_name": "hùng",
          "active": true
        },
        "exam_area": "5c35aa7f466aec42e793acd8",
        "user": {
          "_id": "593122cd9462971dbc56c129",
          "username": "0904531347"
        },
        "sex": "male",
        "__v": 0,
        "clinic": null,
        "his_service_code": "KH-NTH",
        "his_service_id": "10590",
        "hong_duc_meta": {
          "success": true,
          "error": {
            "code": 200,
            "message": "Success"
          },
          "data": {
            "patient_id": 44049174,
            "patient_code": "381468",
            "exam_time": "2019-11-25T08:30:00.000Z"
          }
        },
        "num_order": 0,
        "suggest_time": "2019-11-25T08:30:00.000Z",
        "room_num": "",
        "cancel_by_his": false,
        "deleted": false,
        "status": "expire",
        "update": [
          {
            "date": "2019-11-25T02:52:01.336Z",
            "_id": "5ddb41d1eb274b3059ee36d5",
            "update_by": null
          },
          {
            "_id": "5dde3419add3ec3f3e37198d",
            "action": "change_status",
            "date": "2019-11-27T08:30:17.066Z",
            "update_by": null
          }
        ],
        "modified_time": "2019-11-27T08:30:17.067Z",
        "created_time": "2019-11-25T02:52:00.360Z",
        "time": "15:30",
        "use_block_time": false,
        "use_insurance": false,
        "exam_type": "dichvu",
        "reason": "",
        "patient_code": "381468",
        "num_code_sign_up": "",
        "num_expire": "",
        "num_insurance": "",
        "location": {
          "address": "2",
          "ward": {
            "ward_id": 7010119,
            "district_id": 70101,
            "auto_suggest_code": "HC01CK",
            "vi_name": "Phường Cầu Kho",
            "en_name": "Phường Cầu Kho",
            "ub_id": "7010119",
            "nd_id": null,
            "bvhd_id": 7010119,
            "bvhd_district_id": 70101,
            "ub_district_id": 70101,
            "disabled": 0
          },
          "district": {
            "district_id": 70101,
            "province_id": 701,
            "vi_name": "Quận 1",
            "en_name": "Quận 1",
            "ub_id": "70101",
            "ub_province_id": null,
            "nd_id": "70101",
            "bvhd_id": 70101,
            "bvhd_province_id": 701,
            "disabled": 0
          },
          "province": {
            "province_id": 701,
            "vi_name": "Thành phố Hồ Chí Minh",
            "en_name": "Ho Chi Minh City",
            "code": "79",
            "ub_id": 701,
            "nd_id": "701",
            "bvhd_id": 701,
            "disabled": 0
          }
        },
        "phone": "0904531347",
        "name": "Tran van hùng"
      },
      {
        "_id": "5ddb418deb274b3059ee3681",
        "seq": 2035,
        "code": "SA002035",
        "source": {
          "name": "Ung Bướu",
          "address": "1 Quang Trung"
        },
        "appoint_date": "2019-11-26T17:00:00.000Z",
        "profile": {
          "_id": "5dc53ab9983bd84c78034b21",
          "seq": 4512,
          "code": "PRO89004512",
          "user": "593122cd9462971dbc56c129",
          "relationship": "brother",
          "sex": "male",
          "birthday": "1990-04-08T17:00:00.000Z",
          "num_insurance": "",
          "identity_num": "",
          "gurdian_name": "",
          "__v": 0,
          "drkhoa": {
            "patient_code": "381467",
            "modified_time": "2019-11-08T09:52:01.665Z",
            "sex": "",
            "identity_num": "",
            "birthday": "",
            "phone": ""
          },
          "nhi_dong": {
            "modified_time": "2019-11-08T09:48:05.754Z",
            "sex": "",
            "identity_num": "",
            "birthday": "",
            "phone": ""
          },
          "ung_buou": {
            "patient_code": "701421.1917001024",
            "modified_time": "2019-12-19T18:10:29.002Z",
            "sex": "",
            "identity_num": "",
            "birthday": "",
            "phone": ""
          },
          "phone": "0904531347",
          "name": "Tran van hùng",
          "deleted": false,
          "modified_time": "2019-11-22T02:20:40.792Z",
          "created_time": "2019-11-08T09:51:53.486Z",
          "his_profile": {
            "patient_code": "381468",
            "modified_time": "2019-11-08T09:52:55.729Z",
            "sex": "",
            "identity_num": "",
            "birthday": "",
            "phone": ""
          },
          "location": {
            "province": {
              "disabled": 0,
              "bvhd_id": 701,
              "nd_id": "701",
              "ub_id": 701,
              "code": "79",
              "en_name": "Ho Chi Minh City",
              "vi_name": "Thành phố Hồ Chí Minh",
              "province_id": 701
            },
            "district": {
              "disabled": 0,
              "bvhd_province_id": 701,
              "bvhd_id": 70101,
              "nd_id": "70101",
              "ub_province_id": null,
              "ub_id": "70101",
              "en_name": "Quận 1",
              "vi_name": "Quận 1",
              "province_id": 701,
              "district_id": 70101
            },
            "ward": {
              "disabled": 0,
              "ub_district_id": 70101,
              "bvhd_district_id": 70101,
              "bvhd_id": 7010119,
              "nd_id": null,
              "ub_id": "7010119",
              "en_name": "Phường Cầu Kho",
              "vi_name": "Phường Cầu Kho",
              "auto_suggest_code": "HC01CK",
              "district_id": 70101,
              "ward_id": 7010119
            },
            "address": "2"
          },
          "phones": [
            "0904531347"
          ],
          "names": [
            
          ],
          "last_name": "Tran van",
          "first_name": "hùng",
          "active": true
        },
        "exam_area": "5c0e338d466aec42e71561cf",
        "user": {
          "_id": "593122cd9462971dbc56c129",
          "username": "0904531347"
        },
        "sex": "male",
        "__v": 0,
        "room_num": "",
        "cancel_by_his": false,
        "deleted": false,
        "status": "paid",
        "update": [
          
        ],
        "modified_time": "2019-11-25T02:50:54.082Z",
        "created_time": "2019-11-25T02:50:53.522Z",
        "time": "",
        "use_block_time": false,
        "use_insurance": false,
        "exam_type": "27",
        "reason": "Tai kham",
        "patient_code": "701421.1917001024",
        "num_code_sign_up": "",
        "num_expire": "",
        "num_insurance": "",
        "location": {
          "address": "2",
          "ward": {
            "ward_id": 7010119,
            "district_id": 70101,
            "auto_suggest_code": "HC01CK",
            "vi_name": "Phường Cầu Kho",
            "en_name": "Phường Cầu Kho",
            "ub_id": "7010119",
            "nd_id": null,
            "bvhd_id": 7010119,
            "bvhd_district_id": 70101,
            "ub_district_id": 70101,
            "disabled": 0
          },
          "district": {
            "district_id": 70101,
            "province_id": 701,
            "vi_name": "Quận 1",
            "en_name": "Quận 1",
            "ub_id": "70101",
            "ub_province_id": null,
            "nd_id": "70101",
            "bvhd_id": 70101,
            "bvhd_province_id": 701,
            "disabled": 0
          },
          "province": {
            "province_id": 701,
            "vi_name": "Thành phố Hồ Chí Minh",
            "en_name": "Ho Chi Minh City",
            "code": "79",
            "ub_id": 701,
            "nd_id": "701",
            "bvhd_id": 701,
            "disabled": 0
          }
        },
        "phone": "0904531347",
        "name": "Tran van hùng"
      }
    ],
    "count": 440,
    "stat": {
      "refund": 33,
      "draft": 0,
      "registed": 0,
      "done": 25,
      "fail": 118,
      "expire": 244
    }
  },
  "status": 200
}
 */

/**
 * @api {get} /other_hos/schedule_appointments/code/:code Get Appointment Detail By Code
 * @apiVersion 0.1.0
 * @apiName GetScheduleAppointmentByCode
 * @apiGroup ScheduleAppointment
 * @apiPermission none
 *
 * @apiDescription Get info Schedule Appointment list
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *        "oh_token": OH Token
 *     }
 *
 *
 * @apiSuccess {Object}  one_health_msg  Schedule Appointment Detail
 *
 * @apiError InvalidFormat   Not found id, data to update or invalid status
 */

/**
 * @api {get}/droh-api/other_hos/schedule_appointments/:id Get Appointment Detail By ID
 * @apiVersion 0.1.0
 * @apiName GetScheduleAppointmentByID
 * @apiGroup ScheduleAppointment
 * @apiPermission none
 *
 * @apiDescription Get info Schedule Appointment list
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *        "oh_token": OH Token
 *     }
 *
 *
 * @apiSuccess {Object}  one_health_msg  Schedule Appointment Detail
 *
 * @apiError InvalidFormat   Not found id, data to update or invalid status
 * @apiSuccessExample
 * 
  "result": "true",
  "one_health_msg": {
    "_id": "5ddb5063eb274b3059ee39f3",
    "seq": 2037,
    "code": "SA002037",
    "source": {
      "name": "Ung Bướu",
      "key": "ung_buou",
      "guide": "https://dev-mobile.droh.co/droh-api/hos_resource/ung_buou/guide_appointment_hospital.html",
      "address": "1 Quang Trung",
      "allow_cancel": true,
      "msg_cancel": "Hủy lịch khám trong khoảng 30 phút sẽ được hoàn 100% (tối đa 3 lần).Sau 30 phút sẽ đươc hoàn 70% tổng giá trị thanh toán.Sau 24 giờ không thể hủy lịch khám.",
      "note": "Bạn vụi lòng đến trước 20 phút để chuẩn bị giấy tờ gói đăt khám của bản sẽ phải thanh toán 200,000đ tiền khám tại bệnh viện. vui lòng mang theo đầy đủ giấy tờ CMND và thẻ bảo hiểm y tế nếu có."
    },
    "appoint_date": "2019-11-25T17:00:00.000Z",
    "profile": {
      "_id": "5ddb4153eb274b3059ee3663",
      "seq": 4560,
      "code": "PRO76004560",
      "user": "593122cd9462971dbc56c129",
      "birthday": "1992-01-24T03:00:00.000Z",
      "relationship": "owner",
      "sex": "male",
      "__v": 0,
      "drkhoa": {
        "identify_id": "",
        "name": "Phạm Phú",
        "patient_code": "381672",
        "modified_time": "2019-12-19T18:10:29.002Z",
        "sex": "",
        "identity_num": "",
        "birthday": "",
        "phone": "0904531347"
      },
      "nhi_dong": {
        "patient_code": "381673",
        "modified_time": "2019-11-24T10:20:18.116Z",
        "sex": "",
        "identity_num": "",
        "birthday": "",
        "phone": ""
      },
      "ung_buou": {
        "patient_code": "701421.1914000037",
        "modified_time": "2019-12-12T03:17:19.869Z",
        "sex": "",
        "identity_num": "",
        "birthday": "",
        "phone": ""
      },
      "phone": "0904531347",
      "name": "Phạm Phú",
      "deleted": false,
      "modified_time": "2019-12-16T09:28:30.733Z",
      "created_time": "2019-11-25T02:49:55.013Z",
      "his_profile": {
        "name": "Phạm Phú",
        "patient_code": "381672",
        "modified_time": "2019-12-16T03:42:08.224Z",
        "sex": "",
        "identity_num": "",
        "birthday": "",
        "phone": "0904531347"
      },
      "location": {
        "province": {
          "code": 74,
          "en_name": "Bình Dương",
          "vi_name": "Bình Dương",
          "province_id": 711,
          "_id": "5df74e3ea16458652a46c8ca"
        },
        "district": {
          "en_name": "Thị xã Thủ Dầu Một",
          "vi_name": "Thành Phố Thủ Dầu Một",
          "province_id": 711,
          "district_id": 71101,
          "_id": "5df74e3ea16458652a46c8c9"
        },
        "ward": {
          "en_name": "Phường Phú Cường",
          "vi_name": "Phường Phú Cường",
          "auto_suggest_code": "BDTDPC",
          "district_id": 71101,
          "ward_id": 7110101,
          "_id": "5df74e3ea16458652a46c8c8"
        },
        "address": "1"
      },
      "phones": [
        "0904531347"
      ],
      "names": [
        "Phạm Phú"
      ],
      "last_name": "Phạm",
      "first_name": "Phú",
      "active": true
    },
    "exam_area": {
      "_id": "5c0e338d466aec42e71561cf",
      "seq": 6,
      "code": "EA00006",
      "name": "Khám tuyến giáp (Đầu, cổ)",
      "speciality": "tam_soat",
      "drkhoa": "",
      "hong_duc": "",
      "nhi_dong": "",
      "ung_buou": "19950",
      "view_for": [
        "ung_buou"
      ],
      "view_type": "private",
      "update": [
        
      ],
      "modified_time": "2019-12-20T02:56:10.985Z",
      "created_time": "2018-10-21T17:00:00.000Z",
      "deleted": false,
      "active": true
    },
    "user": {
      "_id": "593122cd9462971dbc56c129",
      "username": "0904531347"
    },
    "sex": "male",
    "__v": 0,
    "room_num": "",
    "cancel_by_his": false,
    "deleted": false,
    "status": "paid",
    "update": [
      
    ],
    "modified_time": "2019-11-25T03:54:12.832Z",
    "created_time": "2019-11-25T03:54:11.858Z",
    "time": "",
    "use_block_time": false,
    "use_insurance": false,
    "exam_type": {
      "name": "Dịch vụ",
      "type": "27",
      "view_for": [
        "ung_buou"
      ]
    },
    "reason": "",
    "patient_code": "701421.1914000037",
    "num_code_sign_up": "",
    "num_expire": "",
    "num_insurance": "",
    "location": {
      "address": "1",
      "ward": {
        "ward_id": 7110101,
        "district_id": 71101,
        "auto_suggest_code": "BDTDPC",
        "vi_name": "Phường Phú Cường",
        "en_name": "Phường Phú Cường",
        "ub_id": "7110101",
        "nd_id": null,
        "bvhd_id": 7110101,
        "bvhd_district_id": 71101,
        "ub_district_id": 71101,
        "disabled": 0
      },
      "district": {
        "district_id": 71101,
        "province_id": 711,
        "vi_name": "Thành Phố Thủ Dầu Một",
        "en_name": "Thị xã Thủ Dầu Một",
        "ub_id": "71101",
        "ub_province_id": 711,
        "nd_id": null,
        "bvhd_id": 71101,
        "bvhd_province_id": 711,
        "disabled": 0
      },
      "province": {
        "province_id": 711,
        "vi_name": "Bình Dương",
        "en_name": "Bình Dương",
        "code": "74",
        "ub_id": 711,
        "nd_id": null,
        "bvhd_id": 711,
        "disabled": 0
      }
    },
    "phone": "0904531347",
    "name": "Phạm Phú",
    "profile_birthday": "1992-01-24T03:00:00.000Z",
    "invoice": {
      "_id": "5ddb5063eb274b3059ee39f4",
      "seq": 28695,
      "code": "INV55028695",
      "creator": "593122cd9462971dbc56c129",
      "user": "593122cd9462971dbc56c129",
      "cashType": "out",
      "invoiceType": "schedule_appointment",
      "schedule_appointment_id": "5ddb5063eb274b3059ee39f3",
      "__v": 0,
      "is_active": true,
      "thu_ho": false,
      "his_meta": {
        "ticket": {
          "ticket_items": [
            
          ]
        }
      },
      "lixiRefund": false,
      "virtual": false,
      "sub_invs": [
        
      ],
      "inv_items": [
        
      ],
      "amount_paid": 3000,
      "amount_unpay": 0,
      "currency": "vnd",
      "amount_tax": 0,
      "paymentSystem": "droh",
      "plusPoint": true,
      "modified_time": "2019-11-25T03:54:12.667Z",
      "created_time": "2019-11-25T03:54:11.921Z",
      "payment": "prepay",
      "isRefund": false,
      "deleted": 0,
      "discountCredit": 0,
      "discountMoney": 0,
      "totalMoney": 3000,
      "originMoney": 3000,
      "totalCredit": 3000,
      "originCredit": 3000,
      "checkPromotion": false,
      "useCreditPayment": true,
      "status": "paid"
    }
  },
  "status": 200
}
 */

/**
 * @api {post} /droh-api/other_hos/schedule_appointments Create New Appointment
 * @apiVersion 0.1.0
 * @apiName CreateScheduleAppointment
 * @apiGroup ScheduleAppointment
 * @apiPermission none
 *
 * @apiDescription Create new Schedule Appointment
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": OH Token,
 *        "source": ""
 *     }
 *
 *
 * @apiParam {String} source Hospital's alias
 * @apiParam {String} profile Patient' profile id
 * @apiParam {String} reason Reason
 *
 * @apiSuccess {Object}  one_health_msg  New Schedule Appointment information
 *
 * @apiError InvalidFormat   Not found id, data to update or invalid status
 */

/**
 * @api {put} /droh-api/other_hos/schedule_appointments/:id Update Appointment
 * @apiVersion 0.1.0
 * @apiName UpdateScheduleAppointment
 * @apiGroup ScheduleAppointment
 * @apiPermission none
 *
 * @apiDescription Update info for Schedule Appointment
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "Enter hospital's token",
 *        "source": ""
 *     }
 *
 *
 * @apiParam {String} id Users unique ID
 * @apiParam {String} speciality_id speciality's ID
 * @apiParam {String} clinic clinic
 * @apiParam {Number} num_order Order number
 * @apiParam {String} doctor_id doctor's id
 * @apiParam {String} status enum ["draft", "registed", "done", "fail"]
 *
 * @apiSuccess {Object}  one_health_msg  Schedule Appointment information
 *
 * @apiError InvalidFormat   Not found id, data to update or invalid status
 */

/**
 * @api {put} /other_hos/schedule_appointments/code/:code Update Appointment By Code
 * @apiVersion 0.1.0
 * @apiName UpdateScheduleAppointmentByCode
 * @apiGroup ScheduleAppointment
 * @apiPermission none
 *
 * @apiDescription Update info for Schedule Appointment
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "hos_token": "Enter hospital's token",
 *       "source": "Enter hospital's source. Ex: ung_buou"
 *     }
 *
 * @apiParam {String} hos_token Use algorithm HS256(more detail: https://jwt.io/). Ex: hos_token = sign(secret, data), secret(Ex:"950ab59bcfeccbb8a8aa5cdde68e2a3c"), data = {username: "ungbuou", password: "123456"}
 * @apiParam {String} code Schedule Code.
 * @apiParam {Object} one_health_msg Data request.
 * @apiParam {String} one_health_msg.speciality_id speciality's ID
 * @apiParam {String} one_health_msg.clinic clinic
 * @apiParam {Number} one_health_msg.num_order Order number
 * @apiParam {String} one_health_msg.doctor_id doctor's id
 * @apiParam {String} one_health_msg.status enum ["draft", "registed", "done", "fail"]
 *
 * @apiSuccess {Object}  one_health_msg  Schedule Appointment information
 * @apiSuccessExample {json} Success-Response:
 *     HTTP/1.1 200 OK
 *     {
 *       "result": "true",
    "one_health_msg": {
        "location": {
            "address": "12356",
            "district": {
                "en_name": "Quận Gò Vấp",
                "vi_name": "Quận Gò Vấp",
                "province_id": 701,
                "district_id": 70125,
            },
            "ward": {
                "en_name": "Phường 3",
                "vi_name": "Phường 3",
                "auto_suggest_code": "HCGV3",
                "district_id": 70125,
                "ward_id": 7012503,
            },
            "province": {
                "code": 79,
                "en_name": "Ho Chi Minh City",
                "vi_name": "Thành phố Hồ Chí Minh",
                "province_id": 701,
            }
        },
        "name": "asd asd",
        "phone": "",
        "num_insurance": "",
        "reason": "tiêu chảy",
        "use_insurrance": false,
        "status": "registed",
        "deleted": false,
        "_id": "5c049a5b2d3e60d420f8230b",
        "source": "nhi_dong",
        "profile": "5b84c755a89591001ccf055c",
        "user": "58d1ed1d63796820d0f35055",
        "sex": "female",
        "code": "SA000056",
        "clinic": "P11",
        "num_order": 1
    },
    "status": 200
 *     }
 *
 * @apiError InvalidFormat   Not found id, data to update or invalid status
 */
