/**
 * @apiVersion 0.1.0
 */

 /**
 * @api {post} /other_hos/paraclinical Create Paraclinical
 * @apiVersion 0.1.0
 * @apiName CreateParaclinical
 * @apiGroup Paraclinical
 * @apiPermission none
 *
 * @apiDescription Create paraclincail from many sources (hospitals).
 * @apiHeader {String} source Enum hospital (hong_duc,ung_buou,nh_dong,..).
 * @apiHeader {String} hos_token Token to verify.
 * @apiHeaderExample {json} Header-Example:
 *     {
 *        "source": "ung_buou",
 *        "hos_token" : "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbiI6IjU4ZDFlZDFkNjM3OTY4MjBkMGYzNTA1NSIsImlhdCI6MTUzNTM1NzM5NX0.mpn1JLzMfojO-KwQFq0DtxWCmGHWO7Do8pzpaUqnid0"
 *     }
 * @apiParam {Object} one_health_msg Format data send in body.
 * @apiParam {Object} one_health_msg.patient Infomation user.
 * @apiParam {String} one_health_msg.patient.patient_code Patient code in hospital.
 * @apiParam {String} one_health_msg.patient.phone Phone of patient.
 * @apiParam {String} one_health_msg.patient.sex Patient's sex (male,female).
 * @apiParam {String} one_health_msg.patient.birthday Patient's birtday (male,female).
 * @apiParam {String} one_health_msg.patient.province Province ID.
 * @apiParam {String} one_health_msg.patient.district District ID.
 * @apiParam {String} one_health_msg.patient.ward Ward ID.
 * @apiParam {String} one_health_msg.patient.address Patient's address.
 * @apiParam {Object} one_health_msg.service Infomation Service.
 * @apiParam {Number} one_health_msg.service.service_id ID of Service.
 * @apiParam {String} one_health_msg.service.vi_name Name of Service.
 * @apiParam {String} one_health_msg.status Status of paraclinical ('draft','wait_regis','done').
 * @apiParamExample {json} Request-Example:
{
          "one_health_msg" : {
            "patient" : {
              "patient_code": "812381",
              "phone" : "0981514264",
              "name" : "Khang Tran",
              "sex": "male",
              "birthday" : "2018-06-21 04:05:24.175Z",
              "province" : "701",
              "district" : "70101",
              "ward" : "7010105",
              "address" : "1 Quang Trung"
            },
            "service" : {
              "service_id" : 32311,
              "code" : "12321",
              "vi_name" : "AFP"
            },
            "status" : "done"
            }
          }
        }
 * @apiSuccess [Object]  one_health_msg  Schedule Appointment List
 *
 * @apiSuccessExample {json} Success-Response:
 *     HTTP/1.1 200 OK
 * {
    "result": "true",
    "one_health_msg": {
        "profile": {
            "name": "Khang Tran",
            "birthday": "21/06/2018",
            "sex": "male",
            "province": "Thành phố Hồ Chí Minh",
            "district": "Quận 1",
            "ward": "Phường Bến Nghé",
            "address": "1 Quang Trung",
            "patient_code": "812381"
        },
        "status": "done",
        "service": {
            "service_id": 32311,
            "code": "12321",
            "vi_name": "AFP"
        },
        "code": "CLS005462"
    },
    "status": 200
}
 * @apiError InvalidFormat   Not found id, data to update or invalid status
 */