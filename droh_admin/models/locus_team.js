/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var LogDebug = require('../helper/log_debug');
var CustomError = require('../helper/custom_error');
try{
    var TeamModel = require('../schema')['locus_team']
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : TeamModel,
    GetCurrent: async () => {
        try{
            let team = await TeamModel
                            .findOne({
                                status: "ACTIVE", 
                                default: true,
                                "locus_meta.teamId": {$ne: null}
                            })
                            .sort({create_time: -1}
                            );
            if(!team){
                throw new CustomError("ProblemData","vi", "Chưa cài đặt team");
            }
            return team;
        }catch(ex){
            LogDebug.error(ex);
            throw new CustomError(ex);
        }
    }
}
