let Helper = require('../helper/helper');
let ErrUtil = require('../error_code');
let Const = require('./health_declaration.const')
module.exports = {
    List : async (req,res,next)=>{
        try{
            Helper.successHandler(res,true,200,{ list : Const.Sources } )
        }catch(ex){
            console.error(ex);
        }        
    }
}