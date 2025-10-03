/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
try{
    var VehicleModel = require('../schema')['locus_vehicle']
}catch(ex){
    console.log(ex);
}

var Vehicle = {
    Model : VehicleModel,
    GetCurrent: async () => {
        try{
            let vehicle = await VehicleModel
                            .findOne({
                                default: true,
                                "locus_meta.id": {$ne: null}
                            })
                            .sort({create_time: -1}
                            );
            if(!vehicle){
                throw new CustomError("ProblemData","vi", "Chưa cài đặt phương tiện");
            }
            return vehicle;
        }catch(ex){
            LogDebug.error(ex);
            throw new CustomError(ex);
        }
    }
}

module.exports = Vehicle