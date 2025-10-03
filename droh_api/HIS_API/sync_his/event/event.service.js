let Helper = require('../../../helper/helper');
let eventModel = require('./event.model');
let userService = require('../user/user.service');
module.exports = {
    AccessEvent : async function(type){
        try{
            var records = await eventModel.find({
                type : type,
                status : 'wait_access'
            })

            if (records.length == 0)
                return {
                    result : true 
                }

            records.forEach(async item =>{
                console.log("item ",item)
                if (item.type == 'his_create_user'){
                    var create = await userService.CreateUserFromHis(null,null,item.meta.patient_code);
                    if (create.result){
                        await eventModel.update({_id : item._id},{ 
                            $set : {
                                status : 'done'
                            }
                        });
                        await eventModel.create({
                            type : 'check_para',
                            meta : item.meta
                        })
                    }
                }
            })
        }catch(ex){
            console.error(ex);

        }
    }
}