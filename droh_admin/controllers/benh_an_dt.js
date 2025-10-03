'use strict'
const Helper         = require('../helper/helper');
const Config         = require('../config/config.json')
const moment         = require('moment');
const formatCurrency = require("format-currency");
const Constant       = require('../constant');
const ErrUtil        = require('../error_code');
const limit          = Config.paging_option.limit || 25;
const LogDebug       = require('../helper/log_debug');
const CustomError    = require('../helper/custom_error');
const request        = require("request");
const cosntApp       = require("../constant");
const Validator      = require('../helper/validator');
//Model
const UserModel      = require("../models/user");
const FirebaseToken  = require("../models/firebase_token");
const ViewBAModel    = require('../models/view_benh_an_dt');
const PushNoty       = require('../helper/push_notification');

let BenhAnDtController = {
	GetList: async (req, res) => {
		try{
            let query = req.query || {};
            if (!query.user) {
                throw new CustomError('ProblemData', 'vi', 'Invalid Format');
            }
            let condition = {user: query.user};
            if(query.source){
                condition.source = query.source;
            }

            let list  = await ViewBAModel.Model.find(condition);
			return Helper.successHandler(res, true, 200, list);
		}catch(ex){
			LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
		}
	},
    UpdateByID: async (req, res) => {
        try{
            //Get ID from param
            Helper.ConsoleLog("updateByID - BenhAnDtController", req.headers, req.body);
            var id   = req.params.id;
            var data = req.body.one_health_msg;
            var user = req.user;

            if (!Validator.isMongoID(id)) {
                Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid"));
                return;
            }

            var item = await ViewBAModel.Model.findById(id);

            let update = {};
            if (data.hasOwnProperty("is_view")) {
                update.is_view = data.is_view;
            }
            let is_approved_update = {user: user._id, date_update: new Date(), status: data.is_approved.status};

            if(data.is_approved){
                update['is_approved.status'] = data.is_approved.status;
                if(item.is_approved && item.is_approved.update.length > 0){
                    update["$push"] = {"is_approved.update": is_approved_update}
                }else{
                    update["is_approved.update"] = is_approved_update;
                }
            }

            let result  = await ViewBAModel.Model.updateOne({_id: id}, update);

            //Send Notify
            if(item 
                && item.is_approved 
                && item.is_approved.status == "REQUEST" 
                && data.is_approved.status == "APPROVE"){
                let noti_data = {
                    title: 'Bệnh án điện tử',
                    body: 'Yêu cầu xem bệnh án của bệnh nhân: ' + item.name + ' đã được duyệt.',
                    type: 1,
                }
                let customer = await FirebaseToken.Model.findOne({user:item.user});
                PushNoty.SendNotificationWithPromise(noti_data, customer.token).then();
            }

            return Helper.successHandler(res, true, 200, result);
        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
    GetListRequest: async (req, res) => {
        try{
            let query = req.query || {};
            let options = Helper.DefaultListOption(query);

            let condition = {};
            if(query.source){
                condition.source = query.source;
            }

            if(query.from && query.to){
                condition['$and'] = [
                    {created_time: {$gte: new Date(query.from)}}, 
                    {created_time: {$lt: new Date(query.to)}}
                ];
            }

            if(query.status){
                condition['is_approved.status'] = query.status;
            }

            if(query.username){
                let user = await UserModel.Model.findOne({username: query.username});
                if(!user){
                    throw new CustomError('ProblemData', 'vi', 'Không tồn tại tài khoản này');
                }
                condition.user = user._id;
            }

            let result = { list: [], count: 0 };

            let sql = [
                {$match: condition},
                {$lookup: { from: 'users', localField: 'user', foreignField: '_id', as: 'user'}},
                {$unwind: { path: '$user', preserveNullAndEmptyArrays: true }},
                {$sort: {"created_time": -1}},
                {$skip: options.offset},
                {$limit: options.limit},
                {$project: {
                    patient_code: 1,
                    source:1,
                    name:1,
                    birthday:1,
                    sex:1,
                    phone:1,
                    his_profile:1,
                    is_view:1,
                    is_approved:1,
                    created_time:1,
                    "user.username":1,
                    "user.first_name":1,
                    "user.last_name":1,
                    "user.sex":1,
                    "user.birthday":1
                }}
            ];

            let list  = await ViewBAModel.Model.aggregate(sql);

            let count = await ViewBAModel.Model.count(condition);

            if (list && list.length !== 0) {
                result.list = list;
                result.count = count;
            }

            return Helper.successHandler(res, true, 200, result);
        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
}

module.exports = BenhAnDtController;