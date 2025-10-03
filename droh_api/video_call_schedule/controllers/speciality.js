const Helper = require('../../helper/helper');
const SpecialityModel = require('../../models/speciality');
const Config = require('../../config/config.json');
const ErrUtil = require('../../error_code')
const path = require('path')

module.exports = {
    LIST : async function(req,res,next){
        try{
            let query = req.query || {};
            query = Helper.DefaultListOption(query);
            let cond = { 
                status : 1,
                code : {
                    $nin : [
                        '019',
                        '018',
                        '1505351994129',
                        '016',
                        '011',
                        '009',
                        '022',
                        '013',
                        '010'
                    ]
                }   
            }
            let list = await SpecialityModel.Model.find(cond).sort(query.sort).skip(query.skip).limit(query.limit);
            let count = await SpecialityModel.Model.count(cond);

            list = JSON.parse(JSON.stringify(list));
            list = list.map(i =>{
                i.url = ""
                if (i.route_img)
                    i.url = path.join(Config.image.url,i.route_img)

                return i
            })

            Helper.successHandler(res,true,200,{ list : list , count : count})
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi',ex))
        }
    }
}