const Helper = require('../../helper/helper');
const ErrUtil = require('../../error_code');
const DiceSettingModel = require('../model/dice_setting');
const DiceSettingDayModel = require('../model/dice_setting_day');
const moment = require('moment');

module.exports = {
    List: async (req, res, next) => {
        try {
            let params = req.params;
            let conditon = { active: true }

            var list = await DiceSettingDayModel.find(conditon);
            var count = await DiceSettingDayModel.count(conditon);
            Helper.successHandler(res, true, 200, {
                list: list,
                count: count
            })
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
        }
    },
    Create: async (req, res, next) => {
        try {
            var data = req.body.one_health_msg;
            // data = {
            //     "date": "2019-12-08",
            //     "level": {
            //         "CHUOT_KIM_CUONG": 10,
            //         "CHUOT_VANG": 5,
            //         "CHUOT_BAC": 10,
            //         "CHUOT_DONG": 15,
            //         "CHUOT_XAM": 60
            //     },
            //     "hour": [
            //         {
            //             "time": 0,
            //             "rate": 0,
            //         },
            //     ],
            //     "total_gift": 100,
            //     "active": true
            // }
            if (!data.date || !data.level || !data.hour || !data.total_gift)
                return Helper.successHandler(res, true, 500, {}, ErrUtil.GetERR('InvalidFormat', 'vi'))

            let setting = await DiceSettingModel.findOne({})
            data.setting = setting._id
            data.date = moment(data.date, 'DD/MM/YYYY').format('YYYY-MM-DD')
            let created = await DiceSettingDayModel.create(data)
            if (created) {
                await DiceSettingDayModel.update({
                    $addToSet: {
                        day: created._id
                    }
                })
            }



            Helper.successHandler(res, true, 200, created)
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
        }
    },
    Update: async (req, res, next) => {
        try {
            var params = req.params;
            var data = req.body.one_health_msg;
            // data = {
            //     "date": "2019-12-08",
            //     "level": {
            //         "CHUOT_KIM_CUONG": 10,
            //         "CHUOT_VANG": 5,
            //         "CHUOT_BAC": 10,
            //         "CHUOT_DONG": 15,
            //         "CHUOT_XAM": 60
            //     },
            //     "hour": [
            //         {
            //             "time": 0,
            //             "rate": 0,
            //         },
            //     ],
            //     "total_gift": 100,
            //     "active": true
            // }
            if (!params.id)
                return Helper.successHandler(res, true, 500, {}, ErrUtil.GetERR('InvalidFormat', 'vi'))

            let setting = await DiceSettingModel.findOne({})
            data.setting = setting._id
            if (data.date)
                data.date = moment(data.date, 'DD/MM/YYYY').format('YYYY-MM-DD')
            let update = await DiceSettingDayModel.update({ _id: params.id }, { $set: data })
            Helper.successHandler(res, true, 200, update)
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
        }
    }
}