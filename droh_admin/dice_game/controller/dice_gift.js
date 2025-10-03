const DiceGiftModel = require('./../model/dice_gift');
const DicePromotion = require('./../model/promotion_new');
const DiceTurnHistory = require('./../model/dice_turn_history');

const LogDebug = require('./../../helper/log_debug');
const CustomError    = require('../../helper/custom_error');
const Helper = require('./../../helper/helper');
const ImageModel = require('./../../models/image');
const DiceGiftService = require('./../service/dice_gift');
const DiceTurnHisModel = require('./../model/dice_turn_history')
const Config = require('./../../config/config.json');
const DiceConst = require('../dice.const');
const ErrUtil = require('../../error_code');
var fs = require('fs');
var Controller = {
    List: async function (req, res, next) {
        try {
            let query = req.query || {};
            let result = { list: [], count: 0 };

            let condition = DiceGiftService.ListGiftSql(query);

            let list = await DiceGiftModel.aggregate(condition);
            let count = await DiceGiftModel.count();
            
            if (list && list.length !== 0) {
                result.list = list;
                result.count = count;
            }
            
            return Helper.successHandler(res, true, 200, result);
        } catch (ex) {
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },

    SearchPromotion: async function (req, res, next) {
        try {
            let query = req.query || {};
            let condition = {};
            if(!query.search || !query.gift_type){
                throw new CustomError("ProblemData", "vi", "Thiếu thông tin");
            }

            condition = {
                title:{'$regex' : query.search , '$options' : 'i'},
                options: "only one",
                created_time: {$gte: new Date("2019-12-01T17:00:00.000Z")},
                end: {$gte: new Date()},
                active: true
            }

            switch(query.gift_type){
                case "NORMAL":
                    condition.serviceType = "dice_game";
                    break;
                case "PROMOTION":
                    condition['$and'] = [{serviceType: {$ne: "dice_game"}}, {serviceType: {$ne: "urbox_tet2020"}}];
                    break;
                case "URBOX":
                    condition.serviceType = "urbox_tet2020";
                    break;
            }
            console.log("Promotion condition ====", condition);

            let list = await DicePromotion.aggregate([
                { $match: condition},
                { $lookup: { from: "dice_gift", localField: "_id", foreignField: "promotion", as: "gifts" } },
                { $project: {_id:1, title:1, targetType:1, end: 1, active :1, "gifts": 1}}
            ]);

            //let list = await DicePromotion.find(condition).select({_id:1, title:1, targetType:1, end: 1, active :1});
    
            return Helper.successHandler(res, true, 200, list);
        } catch (ex) {
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },

    Create: async function (req, res, next) {
        try {
            let data = req.body.one_health_msg;
            if(!data || !data.name || !data.type || !data.level || !data.promotion){
                throw new CustomError("InvalidFormat", "vi");
            }

            let gift_has_promotion = await DiceGiftModel.findOne({promotion: data.promotion});
            if(gift_has_promotion){
                throw new CustomError("ProblemData", "vi", "Khuyến mãi đã liên kết với Quà - " + gift_has_promotion.name);
            }
            
            let create = {
                name: data.name,
                description: data.description ? data.description : data.name,
                type: data.type,
                active: data.active,
                level: data.level,
                promotion: data.promotion
            }
            let result = await DiceGiftModel.create(create);
    
            return Helper.successHandler(res, true, 200, result);
        } catch (ex) {
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },

    Detail: async function (req, res, next) {
        try {
            let params = req.params;
            if(!params.id){
                throw new CustomError("InvalidFormat", "vi");
            }
            let gift = await DiceGiftModel.findById(params.id);
            let promotion = await DicePromotion.findById(gift.promotion);
            let image = await ImageModel.Model.findById(gift.image);
            if(image){
                image.url = Config.image.url + image.url;
            }
            
            return Helper.successHandler(res, true, 200, {gift, promotion, image});
        } catch (ex) {
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },

    GetUserByGift: async function (req, res, next) {
        try {
            let params = req.params;
            if(!params.gift_id){
                throw new CustomError("InvalidFormat", "vi");
            }
            let aggregate = DiceGiftService.GetUserByGift({ gift_id: params.gift_id, type : "PLAYED" });

            let result = await DiceTurnHistory.aggregate(aggregate);

            return Helper.successHandler(res, true, 200, result);
        } catch (ex) {
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },

    Edit: async function (req, res, next) {
        try {
            let params = req.params;
            let data = req.body;
            if(!params.id){
                throw new CustomError("InvalidFormat", "vi");
            }
            let gift = await DiceGiftModel.findById(params.id);

            if(data.name) gift.name               = data.name;
            if(data.description) gift.description = data.description;
            if(data.type) gift.type               = data.type;
            if(data.level) gift.level             = data.level;
            if(data.promotion) gift.promotion     = data.promotion;
            gift.active = data.active;

            let edit = await DiceGiftModel.updateOne({_id : gift._id}, gift);
            return Helper.successHandler(res, true, 200, edit);
        } catch (ex) {
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
    CreateImage: async function(req,res,next){
        try{
            var params = req.params;
            if (!params.id || !req.body.one_health_msg)
                return Helper.successHandler(res,false,422,{},{ name : 'InvalidFormat' , status : 422, message : "Request invalid format"});

            var body = req.body;
            var data = body.one_health_msg;

            data.data =  data.data.replace("data:image/png;base64,","");
            data.data =  data.data.replace("data:image/jpeg;base64,","");
            var bitmap = new Buffer(data.data,'base64');
            let filename = "gift_"+(new Date).getTime() + ".png";

            if (!fs.existsSync(DiceConst.IMAGE_PATH)) { fs.mkdirSync(DiceConst.IMAGE_PATH);}
            let pathImage = `${DiceConst.IMAGE_PATH}/${filename}`;
            fs.writeFileSync(pathImage, bitmap);

            var urlViewImg = `${DiceConst.IMAGE_URL}/${filename}`;
            fs.writeFileSync(pathImage, bitmap);
            var image = await ImageModel.Model.create({ url : urlViewImg , physical_path : pathImage , image_type : 'gift_tet2020'});
            var update = await DiceGiftModel.update({_id : params.id},{ $set : { 'image' : image._id } });
            Helper.successHandler(res,true,200,update);
        }catch(ex){
            console.log(ex);
            Helper.successHandler(res,false,500,{},{name : 'ProblemData' , status : 500, message : 'Problem with data'})
        }
    },
    ReportDay: async function(req,res,next){
        try{
            let params = req.params || {};
            let records = await DiceTurnHisModel.aggregate([
                {
                    $match: { type: 'PLAYED', 'gift.gift': { $ne: null } }
                },
                {
                    $project: {
                        stat_date: "$created_time",
                        turn_amount: "$turn_amount",
                        created_time: { $add: ["$created_time", 7 * 60 * 60000] }
                    }
                },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d %H", date: "$created_time" } },
                        stat_date: { $last: "$stat_date" },
                        total: { $sum: "$turn_amount" }
                    }
                },
                {
                    $project: {
                        _id: { $dateToString: { format: "%Y-%m-%d %H", date: "$created_time" } },
                        date: "$_id",
                        stat_date: "$stat_date",
                        total: "$total"
                    }
                },
                {
                    $sort: { date: -1 }
                }
            ])

            Helper.successHandler(res,true,200,records)
        }catch(ex){
            Helper.successHandler(req,false,500,{},ErrUtil.GetERR('ProblemData'))
        }
    }
}

module.exports = Controller;