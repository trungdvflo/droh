const Helper = require('../../helper/helper');
const ErrUtil = require('../../error_code');
const DiceSettingModel = require('../model/dice_setting');
const DiceSettingDayModel = require('../model/dice_setting_day');
const DiceConst = require('../dice.const')
const moment = require('moment');
const Config = require('../../config/config.json');
const path = require('path')

module.exports = {
    GetSetting : async (req,res,next) =>{
        try{
            server = Config.image.url;
            var setting = await DiceSettingModel.aggregate([
                {
                    $match : {}
                },
                {
                    $limit : 1 
                },
                {
                   $lookup : {
                        from: 'dice_setting_day',
                        localField: 'day',
                        foreignField: '_id',
                        as: 'day'
                   }
                }
            ])

            if (!setting)   
                return Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi'))

            setting = (setting.length > 0) ? setting[0] : {}

            setting = JSON.parse(JSON.stringify(setting))
            for (let k in  setting.six_face){
                setting.six_face[k].url = path.join(server,setting.six_face[k].url) 
            }

            Helper.successHandler(res,true,200,setting);
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi'));
        }
    },
    CreateOrUpdate : async function(req,res,next){
        try{
            var data = (req.body && req.body.one_health_msg) ? req.body.one_health_msg : {}
            // data = {
            //     "total_gift" : 100,
            //     "rate_per_gamer" : 30,
            //     "time_start" : '01/01/1991', // DD/MM/YYYY
            //     "time_end" :  '01/01/1991',
            //     "six_face" : {
            //         "face_one" : {
            //             "is_primary" : false,
            //             "url" : "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693"
            //         },
            //         "face_two" : {
            //             "is_primary" : false,
            //             "url" : "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693"
            //         },
            //         "face_three" : {
            //             "is_primary" : false,
            //             "url" : "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693"
            //         },
            //         "face_four" : {
            //             "is_primary" : false,
            //             "url" : "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693"
            //         },
            //         "face_five" : {
            //             "is_primary" : false,
            //             "url" : "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693"
            //         },
            //         "face_six" : {
            //             "is_primary" : true,
            //             "url" : "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693"
            //         }
            //     },
            //     "day" : [ 
            //         ObjectId("5de89eba355f6cb585ea1839")
            //     ]
            // }

            // Check exist setting 
            let exist = await DiceSettingModel.find().limit(1);
            data.time_start = new Date(moment( data.time_start,'DD/MM/YYYY')) 
            data.time_end = new Date(moment( data.time_end,'DD/MM/YYYY')) 
            if (data.six_face){
                for(let k in data.six_face){
                    data.six_face[k].url = `${DiceConst.IMAGE_URL}${k}.png?${(new Date).getTime()}`
                }
            }
            let result = false;
            if (!exist || exist.length == 0){
                // Create 
             
                result = await DiceSettingModel.create(data)
            }else{
                let days = await  DiceSettingDayModel.find({
                    setting : exist[0]._id,
                    active : true
                })

                data.day = days;

                result = await DiceSettingModel.update({
                    _id : exist[0]._id
                },{
                    $set : data
                })
            }

         
            Helper.successHandler(res,true,200,result)

        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,200,{},ErrUtil.GetERR('ProblemData','vi'))
        }
    },

}