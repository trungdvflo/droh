var ScheduleConst = require('../schedule.const');
module.exports = {
    // @name@ LIST_DEFAULT
    // @params otps params
    // @params otps source
    LIST_DEFAULT : async function(otps){
        try{
            otps = otps || {}
            var times = [];
            ScheduleConst.time.forEach(item =>{
                if (otps.source == item.source)
                    times.push(item.key)
            })
        }catch(ex){
            console.error(ex);
        }
    }
}