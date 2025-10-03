const request = require('request');
const Helper = require('../helper/helper');
const Config = require("../config/config.json");
const ErrUtil = require('../error_code');

function VideoCallScheduleController() {
    this.List = function (req, res, next) {
        try {
            let query = req.query || {};
            const LIST_SCHEDULE_EXAM = "/video-call-schedule/exam/admin";
            const token = req.headers.oh_token;
            
            let url = `${Config.droh_api}${LIST_SCHEDULE_EXAM}`;
            let header = { oh_token: token, 'content-type': 'application/json' };
            request({ url: url, method: 'GET', headers: header, qs: query }, function (err, response, body) {
                if (err) { throw new Error(err); }
                return Helper.successHandler(res, true, 200, JSON.parse(body));
            });
        }catch(error){
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR(error, 'vi'));
        }
    }

    this.CancelBooking = function (req, res, next) {
        try {
            let bodyData = req.body.one_health_msg || {};
            const CANCEL_BOOKING = `/video-call-schedule/exam/bookingId`;
            const token = req.headers.oh_token;
            
            if (!bodyData || !bodyData.bookingId) {
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("MissingData", 'en'));
            }
            let body = { one_health_msg: { "note": bodyData.note, "status": "cancel", updateByAdmin: true } };
            let url = `${Config.droh_api}${CANCEL_BOOKING.replace('bookingId', bodyData.bookingId)}`;
            let header = { oh_token: token, 'content-type': 'application/json' };
            request({ url: url, method: 'PUT', headers: header, body: JSON.stringify(body) }, function (err, response, body) {
                if (err) { throw new Error(err); }
                if (body) {
                    let result = JSON.parse(body)
                    if (result.result == false) {
                        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("ProblemData", 'vi', `${result.error && result.error.message ? result.error.message : `Lỗi kết nối server. Vui lòng thử lại.`}`));
                    }    
                    return Helper.successHandler(res, true, 200, result);
                }
            });
        }catch(error){
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("ProblemData", 'vi', error));
        }
    }
}

module.exports = new VideoCallScheduleController();