/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var Error = require('../helper/error');
var AccountModel = require('../models/account');
var PaymentHisModel = require('../models/payment_his');
const PointAccount = require('../models/point_account');
const InvoiceModel = require('../models/invoice');
const WithdrawModel = require('../models/account_withdraw');
const ProfileModel = require('../models/profile')
// Services
const InvoiceService = require('../service/invoice')
var Transaction = require('../helper/transaction');
var logger = require('../helper/logger');
var ErrUtil = require('../error_code');
var UserModel = require('../models/user');
var logController = {
    funcName : "",
    fileName : "account",
    type : "Controller"
}
var Validator = require('../helper/validator');
var logObj = "";
const mongoose = require('mongoose');
var AccountController =  {
    GetAll : function (req,res) {
        logController.funcName = "getAll";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call get all!!!",logObj);
        Helper.ConsoleLog("getAll - Account Controller", req.headers, req.body);
        try{
            AccountModel.GetAll(function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }
                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    CashIn : function (req,res) {
        logController.funcName = "CashIn";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CashIn!!!",logObj);
        Helper.ConsoleLog("CashIn - Account Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var cash_in = body.one_health_msg.cash_in;
            //Valid cash in
            var valid = Validator.ValidCashIn(cash_in);
            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }

            // B1 find account
            AccountModel.FindOneByUserID(cash_in.user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length == 0 ){
                    Helper.ResponseFormat(res,false,{},Error.GetError("A001","Account is not exsited"));
                    return;
                }



                var account = result[0];
                // Status Get by Api third party
                cash_in.status = 1;

                var cashInfo = {
                    cash :{
                      type :  cash_in.type
                    },
                    value : cash_in.value
                }

                Transaction.CashInOut(account.id,cashInfo,"in",cash_in.tran.id, cash_in.status,function (err,result) {
                    if (err){
                        Helper.ResponseFormat(res,false);
                        return;
                    }

                    Helper.ConsoleLog(result);
                    if (!result){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    Helper.ResponseFormat(res,true);
                });

            })


        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    CashOut : function (req,res) {
        logController.funcName = "CashOut";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CashOut!!!",logObj);
        Helper.ConsoleLog("CashOut - Account Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var cash_out = body.one_health_msg.cash_out;
            //Valid cash out
            var valid = Validator.ValidCashOut(cash_out);
            if (!valid.status){
                Helper.ResponseFormat(res,false,{},valid.error);
                return;
            }
            cash_out.tran_id  = "";
            // B1 find account
            AccountModel.FindOneByUserID(cash_out.user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length == 0 ){
                    Helper.ResponseFormat(res,false,{},Error.GetError("A001","Account is not exsited"));
                    return;
                }


                var account = result[0];

                Transaction.CashInOut(account.id,cash_out,"out",function (err,result) {
                    if (err){
                        Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                        return;
                    }

                    Helper.ResponseFormat(res,true,result);
                });

            })

        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindOneByID : function (req,res) {
        logController.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByID!!!",logObj);
        Helper.ConsoleLog("FindOneByID - Account Controller", req.headers, req.body);
        try{
            var id = req.param("id");
            if (!Validator.isMongoID((id))){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                return;
            }
            AccountModel.FindOneByID(cash_out.account.id,function (err,result) {
                if (err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            });

        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    FindOneByUser : function (req,res) {
        logController.funcName = "FindOneByUser";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call FindOneByUser!!!",logObj);
        Helper.ConsoleLog("FindOneByUser - Account Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var user = body.one_health_msg.user;
            // Valid
            if (!user || !user.id ){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                return;
            }

            if (!Validator.isMongoID(user.id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                return;
            }


            AccountModel.FindOneByUserID(user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("A004","account invalid"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    CheckBalanceByUser : function (req,res) {
        logController.funcName = "CheckBalanceByUser";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call CheckBalanceByUser!!!",logObj);
        Helper.ConsoleLog("CheckBalanceByUser - Account Controller", req.headers, req.body);
        try{
            var body = Helper.RequestFormatBody(req);
            var user = body.one_health_msg.user;
            var type = body.one_health_msg.type; // 1 : type video call, 2 chat
            // Valid
            if (!user || !user.id || !type ){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                return;
            }

            if (!Validator.isMongoID(user.id)){
                Helper.ResponseFormat(res,false,{},Error.GetError("004","ID invalid"));
                return;
            }


            AccountModel.FindOneByUserID(user.id,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("A004","account invalid"));
                    return;
                }

                var valueCheck = 6
                switch (type){
                    case 1 : // video call
                        valueCheck = cash_info.min_accept_video;
                        break;
                    case 2 :
                        valueCheck = cash_info.min_accept_chat;
                        break;
                }
                if (result[0].balance < valueCheck){
                    Helper.ResponseFormat(res,false,{},Error.GetError("A005","Account balance not enought to pay for service please cash in credit"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            logger.error(ex,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    GetAccountByUserID : function (req,res) {
        // logController.funcName = "GetAccountByUserID";
        // logObj = Helper.NewObjLogType(logController);
        // logger.info("call GetAccountByUserID!!!",logObj);
        try{
            var userId  = req.params.id;
            if(!userId){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                return;
            }

            return AccountModel.FindOneByUserID(userId,function (err,result) {
                if(err){
                    Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data"));
                    return;
                }

                if (result.length == 0){
                    Helper.ResponseFormat(res,false,{},Error.GetError("A004","account invalid"));
                    return;
                }

                Helper.ResponseFormat(res,true,result);
            })
        }catch (ex){
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            logger.error(ex,logObj);
            Helper.ConsoleLog(ex);
        }
    },
    GetByPhone : async function(req,res,next){
        try{
            var params = req.params || {};
            var query = req.query || {}
            if (!params.phone)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('InvalidFormat','vi','Bạn phải nhập số điện thoại.'));

            var cust = await UserModel.Model.findOne({ username : params.phone });
            if (!cust)
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('DataInvalid','vi','Số điện thoại không đúng.'));

            var acct = await AccountModel.Model.findOne({user : cust._id});
            if (!acct)
                return Helper.successHandler(res,true,500,{},ErrUtil.GetERR('ProblemData','vi','Có lỗi xãy ra vui lòng thử lại sau.'));
            var withdraw_acct = await WithdrawModel.Model.findOne({user : cust._id});
            if(!withdraw_acct){
                withdraw_acct = {
                    user: cust._id,
                    cash:0,
                    atm:0,
                    visa_master:0
                }
            }
   
            var invs_topup = []
            if (query.get_inv_topup){
                var aggregateArr = [
                    {  
                        $match : { user : mongoose.Types.ObjectId(cust._id) , invoiceType : "top-up" , status : 'paid'  }
                    },
                    { 
                        $lookup : { 
                            from: "users",
                            localField: "user",
                            foreignField: "_id",
                            as: "user"
                        } 
                    },
                    { 
                        $lookup : { 
                            from: "users",
                            localField: "creator",
                            foreignField: "_id",
                            as: "creator"
                        } 
                    },
                    { $unwind : { path : "$user" } },
                    { $unwind : { path : "$creator" } },
                    { $sort : { created_time : -1  } },
                    {
                        $project : {
                            _id : 1,
                            code : 1 ,
                            totalCredit :1,
                            'user.username' : 1,
                            'user.last_name' : 1,
                            'user.first_name' : 1,
                            'creator.username' : 1,
                            'creator.last_name' : 1,
                            'creator.first_name' : 1,
                            'debit_by' : 1,
                            'debit_inv_code' : 1,
                            created_time : 1
                        }
                    }
                ]
                // top 50 invoice top up newest.
                invs_topup = await InvoiceService.GetInvoiceAggregate(aggregateArr,50)
            }
            var resp = {
                user : {
                    username : cust.username,
                    first_name :  cust.first_name,
                    last_name : cust.last_name,
                    sex : cust.sex,
                    birthday : cust.birthday,
                    location : {
                        province : cust.province ? cust.province : null,
                        district : cust.district ? cust.district : null,
                        ward : cust.ward ? cust.ward : null,
                        address : cust.address ? cust.address : "",
                    }
                },
                invs_topup : invs_topup,
                balance : acct.balance,
                withdraw_account: withdraw_acct,
            }

            if (query.profile){
                let profiles = await ProfileModel.Model.find({ 
                    user : cust._id,
                    active : true, 
                    deleted : false
                })
                resp.profiles = profiles || []
            }
            
            Helper.successHandler(res,true,200 ,resp);
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi','Có lỗi xả ra vui lòng thử lại sau'))
        }
    },
    GetBalancePointByUser : async function (req,res) {
        logController.funcName = "GetAccountByUserID";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call GetAccountByUserID!!!",logObj);
        try{
            var userId  = req.params.id;
            let result = {
                balance : 0,
                point : 0
            };
            if(!userId){
                Helper.ResponseFormat(res,false,{},Error.GetError("001" , "Request invalid format"));
                return;
            }
            let data = await Promise.all([
                await AccountModel.Model.findOne({ user: mongoose.Types.ObjectId(userId) }).select('balance').lean(true),
                await PointAccount.Model.findOne({ user: mongoose.Types.ObjectId(userId) }).select('balance').lean(true)
            ])
            if (data && data.length !== 0) {
                result.balance = data[0] ? data[0].balance : 0;
                result.point = data[1] ? data[1].balance : 0;
            }
            
            Helper.ResponseFormat(res,true,result);
        }catch (ex){
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
            logger.error(ex,logObj);
            Helper.ConsoleLog(ex);
        }
    },
    GetAllBalance : async function (req,res,next) {
        try {
            let query = req.query || {};
            let result = { all_balance : 0 };
            let aggregateQuery = [
                {
                    $match: {
                        "created_time": { $gte: new Date(query.from), $lte: new Date(query.to) }
                    }
                },
                { "$lookup": { "from": "accounts", "localField": "_id", "foreignField": "user", "as": "account" } },
                { "$unwind": { "path": "$account", "preserveNullAndEmptyArrays": true } },
                { $group: { _id: 0, all_balance: { $sum: "$account.balance" } } }
            ];

            let data = await UserModel.Model.aggregate(aggregateQuery);
           
            if (data && data.length != 0 && data[0].all_balance) { result.all_balance = data[0].all_balance ; }
            
            return Helper.ResponseFormat(res,true,result);
        } catch (error) {
            logger.error(error,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    GetAllBalanceDailyMonth : async function (req,res,next) {
        try {
            let query = req.query || {};
            let list = [];
            let numOfTime = 0;
            let aggregateQuery = [
                {
                    $match: {
                        "$and": [
                            { "created_time": { "$gte": new Date(query.from) } },
                            { "created_time": { "$lte": new Date(query.to) } }
                        ],
                        status: "paid",
                        payment: query.payment
                    }
                },
                
            ];

            let _idCondition = {};
            
            if (query.type === "week") {
                _idCondition = { "$dayOfWeek": "$created_time" };
                numOfTime = 7;
            } else if (query.type === 'month' && query.to && typeof(query.to) === "string") {
                _idCondition = { "$dayOfMonth": "$created_time" };
                numOfTime = Number(query.to.substring(8,10));
            } else {
                _idCondition = { $substr: ['$created_time', 5, 2] };
                numOfTime = 12;
            }

            for (let i = 0; i < numOfTime; i++) { list.push("0"); }

            if (query.payment === "prepay") {
                aggregateQuery.push(
                {
                    $group: {
                        _id: _idCondition,
                        total_payment: {
                            $sum: { $cond: [{ $eq: [{ $ifNull: ["$invoiceRefund", "Emty"] }, "Emty"] }, { $floor: "$totalCredit" }, 0] }
                        },
                        total_refund: {
                            $sum: { $cond: [{ $ne: [{ $ifNull: ["$invoiceRefund", "Emty"] }, "Emty"] }, { $floor: "$totalCredit" }, 0] }
                        }
                    }
                },
                {
                    $project: {
                        _id: 1,
                        cash_basic: { $subtract: ["$total_payment", "$total_refund"] }
                    }
                });
            }else{
                aggregateQuery.push({  $group: { _id: _idCondition , cash_basic: { $sum: "$totalCredit" } }  })
            }
            
            let result = await InvoiceModel.Model.aggregate(aggregateQuery);
            
            if (result && result.length !== 0) {
                result.forEach(item => {
                    if (item._id) {
                        list[Number(item._id - 1)] = item.cash_basic;
                    }
                });
            }
            
            return Helper.successHandler(res, true, 200, { listBalanceMonth: list || [] });
        } catch (error) {
            logger.error(error,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    },
    GetWithdrawBalanceByPhone : async function (req,res,next) {
        try {
            let query = req.query || {};
            let {phone} = req.params;
            if(!phone)
                return Helper.ResponseFormat(res,false,{},Error.GetError("002","Invalid format"));

            let user = await UserModel.Model.findOne({username: phone});
            if(!user)
                return Helper.ResponseFormat(res,false,{},Error.GetError("002","Invalid user"));

            let withdrawAccount = await WithdrawModel.Model.findOne({user: user._id});
            if(!withdrawAccount){
                withdrawAccount = {
                    user: user._id,
                    atm: 0,
                    visa_master: 0,
                    cash: 0
                }
            }
            
            return Helper.successHandler(res, true, 200, withdrawAccount);
        } catch (error) {
            logger.error(error,logObj);
            Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
        }
    }
}

module.exports = AccountController;