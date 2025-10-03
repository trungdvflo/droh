const fs = require('fs');
const Helper = require('../../helper/helper');
const ErrUtil = require('../../error_code');
const DiceConst = require('../dice.const')

module.exports = {
    CreateImageDice: async function(req,res,next){
        try{
            var body = req.body;
            var data = body.one_health_msg;

            data.data =  data.data.replace("data:image/png;base64,","");
            data.data =  data.data.replace("data:image/jpeg;base64,","");
            var bitmap = new Buffer(data.data,'base64');
            let pathImage = `${DiceConst.IMAGE_PATH}/${data.type}.png`
            fs.writeFileSync(pathImage, bitmap);
            // Update Setting
            
            Helper.successHandler(res,true,200,{});
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi'));
        }
    }
}