const DiceGamer = require('./../model/dice_gamer');
const DiceGift = require('./../model/dice_gift');
const DiceWish = require('./../model/dice_wishes');
const UserModel = require('./../../models/user');

const LogDebug = require('./../../helper/log_debug');
const Helper = require('./../../helper/helper');
const CustomError    = require('../../helper/custom_error');
const DiceGamerService = require('./../service/dice_game');
const mongoose = require('mongoose');

var AccountingController = {
    ListGamer: async function (req, res, next) {
        try {
            let query = req.query || {};
            let result = { list: [], count: 0 };

            if (query.username) {
                let user = await UserModel.Model.findOne({ username : query.username });

                if (!user) { return Helper.successHandler(res, true, 200, result); }

                query.user = user._id;
            }

            let conditionDiceGamer = DiceGamerService.GetGamerList(query);

            let list = await DiceGamer.aggregate(conditionDiceGamer);

            let count = await DiceGamer.count(conditionDiceGamer);

            if (list && list.length !== 0) {
                result.list = list;
                result.count = count;
            }

            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, true, 200, error);
        }
    },
    DetailGamerId: async function (req, res, next) {
        try {
            let result = { gamer: {} };
            let gamer_id = req.param("gamer_id");

            if (!gamer_id && mongoose.Types.ObjectId.isValid(gamer_id)) {
                throw new CustomError("InvalidFormat", "vi");
            }
            
            let gamer = await DiceGamer.findOne({ _id: gamer_id }).lean(true).sort({_id : -1});
            if (gamer && Object.keys(gamer).length !== 0) {
                let data = await Promise.all([
                    await getGifts(gamer.gifts),
                    await getWishes(gamer.wishes)
                ]);
                if (data) {
                    if (data[0] && data[0].length !== 0) {
                        for (let i = 0; i < data[0].length; i++) {
                            const gift_data = data[0][i];
                            gamer.gifts[i].gift = gift_data;
                        }
                    }

                    if (data[1] && data[1].length !== 0) {
                        for (let i = 0; i < data[1].length; i++) {
                            const wish_data = data[1][i];
                            gamer.wishes.splice(i, 0, wish_data);
                        }
                    }
                }

                result.gamer = gamer;
            }

            return Helper.successHandler(res, true, 200, result);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, true, 200, error);
        }
    },
    Banned : async function (req, res, next) {
        try {
            let data = req.body.one_health_msg;
            let gamer_id = req.param("gamer_id");
            
            if (gamer_id && !typeof(data.isBanned) === "boolean") {
                throw new CustomError("InvalidFormat", "vi");
            }

            let bannedGamer = await DiceGamer.findOneAndUpdate({ _id: gamer_id }, { $set: { banned: data.isBanned } }, { lean : true, new : true });

            if (!bannedGamer) {
                throw new CustomError("Banned gamer fail", "vi");
            }

            return Helper.successHandler(res, true, 200, bannedGamer);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, true, 200, error);
        }
    }
}

function getGifts(gifts = []) {
    return new Promise(async (relsove) => {
        try {
            let giftData = [];
            if (gifts.length !== 0) {
                for (let i = 0; i < gifts.length; i++) {
                    const item = gifts[i];
                    let giftId = item.gift;
                    let select = "code name amount created_time level type active";
                    let gift = await DiceGift.findOne({ _id: giftId }).lean(true).select(select);
                    if (gift) {
                        giftData.push(gift);
                    }
                }
            }
            relsove(giftData);
        } catch (error) {
            throw error;
        }
    })

}

function getWishes(wishes = []) {
    return new Promise(async (relsove) => {
        let wishesData = [];
        try {
            if (wishes.length !== 0) {
                for (let i = 0; i < wishes.length; i++) {
                    const item = wishes[i];
                    let wishId = item._id;
                    let wish = await DiceWish.findOne({ _id: wishId }).lean(true);
                    if (wish) {
                        wishesData.push(wish);
                    }
                }
            }
            relsove(wishesData);
        } catch (error) {
            throw error;
        }
    })
}

module.exports = AccountingController;