const Helper = require('../helper/helper');
const ErrUtil = require('../error_code');
const SMSModel = require('../models/sms');
const userModel = require('../models/user');
const accountModel = require('../models/account');
const moment = require('moment');
const cosntApp = require('../constant');
const request = require('request');
const Config = require("../config/config.json");

module.exports = {
    Report: async function (req, res, next) {
        try {
            var query = req.query || {};
            var match = {}

            if (!query.from || !query.to){
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', 'Ngày bắt đầu và kết thúc bắt buộc.'))
            }

            if (query.from) {
                if (match["$and"]) {
                    match["$and"].push({
                        'created_time': {
                            $gte: new Date(query.from)
                        }
                    })
                } else {
                    match["$and"] = [{
                        'created_time': {
                            $gte: new Date(query.from)
                        }
                    }]
                }
            }

            if (query.to) {
                if (match["$and"]) {
                    match["$and"].push({
                        'created_time': {
                            $lte: new Date(query.to)
                        }
                    })
                } else {
                    {
                        match["$and"] = [{
                            'created_time': {
                                $lte: new Date(query.to)
                            }
                        }]
                    }
                }
            }

            if (query.status) {
                match['status'] = query.status
            }

            if (query.provider) {
                if (query.provider == 'minh_tu')
                    query.provider = null;
                match['provider'] = query.provider
            }

            var result = await SMSModel.Model.aggregate([
                {
                    $match: match
                },
                {
                    $group: {
                        _id: "$provider",
                        provider: { $last: "$provider" },
                        unsent: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$status", "unsent"] },
                                    1,
                                    0
                                ]
                            }
                        },
                        sent: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$status", "sent"] },
                                    1,
                                    0
                                ]
                            }
                        },
                        not_sent: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$status", "not_sent"] },
                                    1,
                                    0
                                ]
                            }
                        },
                        fail: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$status", "fail"] },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                }
            ])

            var resp = {
                from: query.from,
                to: query.to,
                list: []
            }

            if (result && result.length > 0) {
                for (i = 0; i < result.length; i++) {
                    var providerStat = result[i];
                    for (var k in providerStat) {
                        if (k != 'provider') {
                            switch (k) {
                                case "sent":
                                    if (query.status) {
                                        if (query.status == k)
                                            resp.list.push({ provider: providerStat.provider || 'minh_tu', status: k, amount: providerStat[k] })
                                    } else {
                                        resp.list.push({ provider: providerStat.provider || 'minh_tu', status: k, amount: providerStat[k] })
                                    }
                                    break;
                                case "unsent":
                                    if (query.status) {
                                        if (query.status == k)
                                            resp.list.push({ provider: providerStat.provider || 'minh_tu', status: k, amount: providerStat[k] })
                                    } else {
                                        resp.list.push({ provider: providerStat.provider || 'minh_tu', status: k, amount: providerStat[k]})
                                    }
                                    break;
                                case "not_sent":
                                    if (query.status) {
                                        if (query.status == k) resp.list.push({ provider: providerStat.provider || 'minh_tu', status: k, amount: providerStat[k] })
                                    } else {
                                        resp.list.push({ provider: providerStat.provider || 'minh_tu', status: k, amount: providerStat[k] })
                                    }
                                    break;
                                case "fail":
                                    if (query.status) {
                                        if (query.status == k) resp.list.push({ provider: providerStat.provider || 'minh_tu', status: k, amount: providerStat[k] })
                                    } else {
                                        resp.list.push({ provider: providerStat.provider || 'minh_tu', status: k, amount: providerStat[k] })
                                    }
                                    break;
                            }
                        }
                    }
                }

            }

            if (query.export == 'excel') {
                let dataExcel = {
                    data: {
                        list: resp.list,
                        total: 0,
                        from: moment(query.from).format("MM/DD/YYYY"),
                        to: moment(query.to).format("MM/DD/YYYY"),
                    },
    
                    template: query.template
                }

                // var bodyData = {
                //     template: "oh_sms_excel",
                //     data: sendDAta
                // };

                var filename = "bao_cao_" + moment().format('DD_MM_YYYY');
                res.setHeader("Content-Type", "application/vnd.ms-excel");
                res.setHeader("Content-disposition", `attachment; filename=${filename}.xls`);
                let route = "/ex/bytemplatedata";
                let url = cosntApp.SERVER_REPORT + route;
                // var route = "/excel?";
                
                return request({ url: url, method: "POST", body: dataExcel, json: true }).pipe(res);
            } else{
                Helper.successHandler(res, true, 200, resp);
            }
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', 'Có lỗi xãy ra vui lòng thử lại.'))
        }
    },
    SendSms: async function (req, res, next) {
        try {
            let body = req.body.one_health_msg;
            let token = req.headers.oh_token;

            let bodyData = { 
                one_health_msg: { 
                    key: body.key || "", 
                    phones: [],
                    key_replace: body.key_replace || []
                } 
            };
            
            if (!body.phone && isNaN(body.phone)) { throw new Error('Không đúng format số điện thoại. Vui lòng gửi lại'); }

            bodyData.one_health_msg.phones.push(body.phone);
            let user = await userModel.Model.findOne({
                username : body.phone 
            })

            if (user){
                let account = await accountModel.Model.findOne({ user : user._id})
                bodyData.one_health_msg.key_replace.push({
                    key : "BALANCE",
                    value : account.balance
                })
            }
                
            
            let url = `${Config.droh_api}/order-notify/send-sms-admin`;
            let header = { oh_token: token, 'content-type': 'application/json' };
            request({ url: url, method: 'POST', headers: header, body: bodyData, json: true }, function (err, response, body) {
                if (err) { throw new Error(err); }
                return Helper.successHandler(res, true, 200, body);
            });
        } catch (error) {
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR(error, 'vi'));
        }
    }
}