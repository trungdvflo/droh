var logModel = require('./log.model');
var Helper = require('../helper/helper');
var ErrUtil = require('../error_code')

module.exports = {
    List: async function (req, res, next) {
        try {
            var query = req.query || {};
            query = Helper.DefaultListOption(query);
            let condition = {}
            if (query.type) {
                condition['meta.type'] = query.type.toUpperCase()
            }

            if (query.level) {
                condition['level'] = query.level
            }

            if (query.file) {
                condition['meta.file'] = { $regex :  query.file.toUpperCase() }
            }

            if (query.function) {
                condition['meta.function'] = query.function.toUpperCase()
            }


            if (query.keyword) {
                condition.message = { $regex: query.keyword }
            }

            if (query.requestid){
                condition['meta.id'] = query.requestid
            }

            if (query.from) {
                if (!condition['$and']) {
                    condition['$and'] = [];
                }

                condition['$and'].push({
                    timestamp: {
                        $gte: new Date(query.from)
                    }
                });
            }

            if (query.to) {
                if (!condition['$and']) {
                    condition['$and'] = [];
                }

                condition['$and'].push({
                    timestamp: {
                        $lte: new Date(query.to)
                    }
                });
            }

            let list = await logModel.find(condition).sort({
                timestamp: -1
            }).skip(query.offset).limit(query.limit);
            let count = await logModel.count(condition);

            Helper.successHandler(res, true, 200, {
                list: list,
                count: count
            })
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'))
        }
    }
}