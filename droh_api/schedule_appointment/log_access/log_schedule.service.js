const LogScheduleModel = require('./log_schedule.model');
const baseService = require('../../helper/base_service');
module.exports = {
    Create : async function(logSchedule){
        try{
            var createdLog = await LogScheduleModel.create(logSchedule);
            return createdLog;
        }catch(ex){
            console.error(ex);
            return false;
        }
    },
    List : async function(query){
        try{
            var opts = Helper.DefaultListOption(query);
            var result = await baseService.List(opts.limit, opts.skip, opts.sort, LogScheduleModel);
            return result;
        }catch(ex){
            console.error(ex);
            return false;
        }
    }
}