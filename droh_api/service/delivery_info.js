/**
 * Created by Admin on 6/27/2017.
 */
var UserModel = require('../models/user');
var DeliveryInfoModel = require('../models/delivery_info');
var PrescriptionModel = require('../models/prescription');
var ProvinceModel = require('../models/province');
var DistrictModel = require('../models/district');
var WardModel = require('../models/ward');
var DeliveryModel = require('../models/delivery_info');
var Error = require('../helper/error');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var randomstring = require('randomstring');
var PushNotification = require('../helper/push_notification')
var logModel = {
    funcName : "",
    fileName : "delivery_info",
    type : "service"
}
var logObj = "";
var DeliveryInfoService = {
    Create : function (data,callback) {
        logModel.funcName = "Create";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call Create!!!",logObj);
        try{
            /* Example
            var data = {
                first_name : "123",
                last_name : "123",
                address : "123",
                mobile : "123",
                prescription : {
                    id : "123"
                },
                province :{
                    id : "123"
                },
                district : {
                    id : "123"
                },
                ward : {
                    id : "123"
                }
            }*/
            // Province
            console.log("data ", data);
            ProvinceModel.FindOneByID(data.province.id,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                if(result.length ==0){
                    callback(null,null,Error.GetError("PRO001","province is not existed"))
                    return;
                }

                var province = result[0];
                DistrictModel.FindOneByID(data.district.id,function (err,result) {
                    if(err){
                        callback(err);
                        return;
                    }

                    if(result.length ==0){
                        callback(null,null,Error.GetError("D001","district is not existed"))
                        return;
                    }

                    var district = result[0];

                    WardModel.FindOneByID(data.ward.id,function (err,result) {
                        if(err){
                            callback(err);
                            return;
                        }

                        if(result.length ==0){
                            callback(null,null,Error.GetError("W001","ward is not existed"))
                            return;
                        }

                        var ward = result[0];
                        // Create
                        var delivery_info = {
                            created_user: data.create_user.id,
                            first_name : data.first_name,
                            last_name : data.last_name,
                            address : data.address,
                            mobile : data.mobile,
                            prescription : data.prescription.id,
                            province : province,
                            district : district,
                            ward : ward
                        }

                        console.log(delivery_info)

                        DeliveryModel.Create(delivery_info,function (err,result) {
                            if(err){
                                callback(err);
                                return;
                            }

                            console.log("Create Delivery Info Success")
                            console.log("result",result);
                            callback(null,result);
                        })
                    })
                })
            })
        }catch (ex){
            callback(ex);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    }
}

module.exports = DeliveryInfoService;