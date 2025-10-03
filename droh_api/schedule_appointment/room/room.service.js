var baseService = require('../../helper/base_service.js');
var ApptRoomModel = require('./room.model');
var Helper = require('../../helper/helper');
module.exports = {
    List : async (query)=>{
        try{
            var opts = Helper.DefaultListOption(query);
            console.log("query ",query);
            var condition = { 
                deleted  : { $ne : true },
                active : true,
            }

            if (query.source){
                condition['view_for'] = query.source;
            }

            if (query.exam_area){
                condition['exam_area'] = query.exam_area;
            }
               
            console.log('condition == ',condition)
            let result = await baseService.List(opts.limit, opts.skip, opts.sort, ApptRoomModel, condition);
            return result;
        }catch(ex){
            console.error(ex);
        }
        return false;  
    },
    Count : async function(query){
        try{
            var condition = { 
                deleted  : { $ne : true },
                active : true,
            }
            var count = await ApptRoomModel.count(condition);
            return count;
        }catch(ex){
            console.error(ex);
            return false
        }
    }
}