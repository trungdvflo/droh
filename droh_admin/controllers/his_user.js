var Helper = require('../helper/helper');
var ErrUtil = require('../error_code');
var HisUser = require('../models/his_user');

module.exports = {
    // CheckHisUser: async function (req, res, next) {
    //     try {
    //         let query = req.query;
    //         let opts = Helper.DefaultListOption(query);
    //         let cond = { active: true };

    //         let data = await HisUser.Model.count({ his_user : query.his_user });

    //         if (data) { Helper.successHandler(res, true, 200, data ); }
    //     } catch (ex) {
    //         console.error(ex);
    //         Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
    //     }
    // },
    List: async function (req, res, next) {
        try {

            let query = req.query;
            let opts = Helper.DefaultListOption(query);
            let cond = { active: true };

            if (query.showAll) { opts = {}; }

            if (query.his_user) { cond["his_user"] = query.his_user; }

            let data = await HisUser.Model.find(cond).lean(true).sort(opts.sort).skip(opts.offset).limit(opts.limit);

            if (data) { Helper.successHandler(res, true, 200, data ); }
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
        }
    },
    Create: async function (req, res, next) {
        try {
            let data = req.body.one_health_msg;

            if (!data && !data.his_user ){ return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'en')) };

            let created = await HisUser.Model.create(data);
            
            if (!created){ return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'))};

            return Helper.successHandler(res, true, 200, created);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
        }
    },
    Remove: async function (req, res, next) {
        try {
            var hisUserId = req.params._id;
            // list Id of order
            if (!hisUserId){ return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'en')) };

            let removed = await HisUser.Model.findOneAndUpdate({ _id : hisUserId }, { active : false });
            
            if (!removed){ return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'))};

            return Helper.successHandler(res, true, 200, removed);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));
        }
    }
}
