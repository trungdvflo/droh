const DiceTurnHistory = require('../model/dice_turn_history');
const UserModel = require('./../../models/user');
const LogDebug = require('../../helper/log_debug');
const Helper = require('../../helper/helper');
const CustomError    = require('../../helper/custom_error');
const DiceTurnHistoryrService = require('../service/dice_history');
const mongoose = require('mongoose');

var AccountingController = {
    ListHistory: async function (req, res, next) {
        try {
            let query = req.query || {};
            let result = { list: [], count: 0 };
            
            if (query.username) {
                let user = await UserModel.Model.findOne({ username : query.username });

                if (!user) { return Helper.successHandler(res, true, 200, result); }

                query.user = user._id;
            }

            let conditionDiceHistoryService = DiceTurnHistoryrService.GetHistoryList(query);

            let list = await DiceTurnHistory.aggregate(conditionDiceHistoryService);
            
            let conditionDiceHistoryCount = DiceTurnHistoryrService.GetHistoryCount(query);

            let count = await DiceTurnHistory.count(conditionDiceHistoryCount);
            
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
    UpdateTurn: async function (req, res, next) {
        try {
            let data = req.body.one_health_msg;

            if (!data.turn_ammount || !data.typeUpdateTurn || !data.user || ["NEW", "RESET"].indexOf(data.typeUpdateTurn) === -1 || !mongoose.Types.ObjectId.isValid(data.user) ) {
                throw new CustomError("InvalidFormat", "vi");
            }

            let DiceTurnHistoryNew = new DiceTurnHistory({ type: data.typeUpdateTurn, turn_amount: data.turn_ammount, user  : data.user });

            let check = await DiceTurnHistoryNew.save();
            
            if (check) {
                return Helper.successHandler(res, true, 200, check);
            }

            Helper.successHandler(res, false, 400);
        } catch (error) {
            LogDebug.error(error);
            Helper.exceptionHandler(res, false, 400, error);
        }

    }
}

module.exports = AccountingController;