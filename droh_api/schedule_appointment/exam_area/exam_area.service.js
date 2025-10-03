var baseService = require('../../helper/base_service.js');
var examAreaModel = require('./exam_area.model');
var ScheduleConst = require('../schedule.const');
var SourcesService = require('../source/source.service')
var Helper = require('../../helper/helper')
var SpecialityConst = require('../speciality/speciality.const')
module.exports = {
    List : async (query)=>{
        try{
            var opts = Helper.DefaultListOption(query);
            console.log("query ",query);
            var condition = { 
                deleted  : { $ne : true },
                active : true,
                view_type : 'public'
            }
          
            // Check source 
            if (query.source){
                var sources = await SourcesService.List();
                var source = sources.filter(item => item.key == query.source);
                if (query.speciality){
                    condition.speciality = query.speciality;
                }
                if(source && source.length > 0){
                    if (source[0].view_exam_area == 'private'){
                        condition.view_type = 'private',
                        condition.view_for = query.source;
                    }

                }
            }

            if (query.speciality){

            }

            if (query.show_web && !query.source){
                delete condition.view_type;
                delete condition.view_for;
            }
   
               
            console.log('condition == ',condition)
            let result = await baseService.List(opts.limit, opts.skip, opts.sort, examAreaModel, condition);
            if (query.source || query.source == 'ung_buou'){
                result = JSON.parse(JSON.stringify(result))
                result.list.forEach(item => {
                    item.enable_time = false;
                    item.enable_doctor = false;
                    item.enable_shift = false;
                    if (item.ung_buou && item.ung_buou == 'KNO4'){
                        item.enable_time = false;
                        item.enable_doctor = true;
                        item.enable_shift = true;
                    }
                })
            }
            
            return result;
        }catch(ex){
            console.error(ex);
        }
        return false;  
    }
}