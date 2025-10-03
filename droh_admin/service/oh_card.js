/**
 * Created by Admin on 7/11/2017.
 */
var Error = require('../helper/error');
var Helper = require('../helper/helper');
var OHCardHelper = require('../helper/oh_card');
var logger = require('../helper/logger');
var PushNotification = require('../helper/push_notification')
// Model
var OHCardModel = require('../models/oh_card');
var logModel = {
    funcName : "",
    fileName : "oh_card",
    type : "service"
}
var logObj = "";
var crypto = require('crypto');
var key = "541524a5265dbd0cdc86e463d1cc0a5a5191007473ef173b6cef0268c1e9e5b8";
/**/
var OhCardService = {
    CreateOHCardByLot : function (lot_number,quantity,money,callback) {
        logModel.funcName = "CreateOHCardByLot";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CreateOHCardByLot!!!",logObj);
        try{
            OHCardModel.CreateByLot(lot_number,quantity,money,function (err,result) {
                if(err){
                    callback(err);
                    return;
                }

                /*
                 * Get List New OH Card.
                 */
                 OHCardModel.FindByHashNumber(lot_number,function (err,result) {
                     if(err){
                         callback(err);
                         return;
                     }

                     if(result.length == 0){
                         callback("Create oh card fail!");
                         logger.error("Create oh card fail! lot number: " + lot_number,logObj);
                         return;
                     }

                     for(var i =0;i < result.length;i++){
                         var pin = result[i].pin;
                         var serial = result[i].serial;
                         var hash = crypto.createHmac('sha256', key)
                             .update(pin)
                             .update(serial)
                             .digest('hex');
                         if (!result[i].hashed || !result[i].hashed == 0){
                             OHCardModel.UpdateByOption({ _id : result[i]._id },{
                                 hashed : 1,
                                 hash : hash
                             },function (err,result) {
                                 if(err){
                                     callback(err)
                                     return;
                                 }

                                 callback(null,result);
                             })
                         }
                     }
                 })

            })
        }catch (ex){
            Helper.ConsoleLog(ex);
            callback(ex,null);
            logger.error(ex,logObj);
        }
    },
    CreateHMACFromPin : function (pin,serial) {
        try{
            var hash = crypto.createHmac('sha256', key)
                .update(pin)
                .update(serial)
                .digest('hex');

            return hash;
        }catch (ex){
            return false;
        }
    }
}

// AutoUpdateHashIf fail
setInterval(async function(){
    if (global.isMaster){
        UpdateHash().then(suc => { console.log(suc) })
    }
    
},15*60*1000)

async function UpdateHash(){
    try{
        var cards = await OHCardModel.Model.find({ status : 1 , hashed : 0 },{ pin : 1 , serial : 1 })
        console.log("will gen hash for ", cards ? cards.length : 0);
        cards.forEach(async (item) => {
            let hash =  crypto.createHmac('sha256', key)
                .update(item.pin)
                .update(item.serial)
                .digest('hex');

            let update = await OHCardModel.Model.update({ _id : item._id },{ $set : { hash : hash , hashed : 1  } });
            console.log("cron oh card ",update)
        })

        return true;
        
    }catch(ex){
        console.error(ex);
        return false;
    }
}

module.exports = OhCardService;
