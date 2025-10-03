/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var LogDebug = require('../helper/log_debug');
var CustomError = require('../helper/custom_error');
try{
    var HomebaseModel = require('../schema')['locus_homebase']
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : HomebaseModel,
    GetCurrent: async () => {
        try{
            let homebase = await HomebaseModel
                            .findOne({
                                status: "ENABLE", 
                                default: true,
                                "locus_meta.id": {$ne: null}
                            })
        
            if(!homebase){
                throw new CustomError("ProblemData","vi", "Chưa cài đặt homebase");
            }
            return homebase;
        }catch(ex){
            LogDebug.error(ex);
            throw new CustomError(ex);
        }
    }
}