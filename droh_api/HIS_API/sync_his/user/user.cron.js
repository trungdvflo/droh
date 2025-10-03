const cron = require('node-cron');
const UserService = require('./user.service');
const moment = require('moment');

cron.schedule("*/15 * * * *",async function(){
    try{
        console.log("---- HIS_API >> User >> CreateUserFromHis ---")
        let today  = moment(new Date()).format("YYYY-MM-DD");
		let preday = moment(new Date()).subtract(1, 'days').format("YYYY-MM-DD");
		//let patient_code = 459641;
		let patient_code = false;
        var  access = await UserService.CreateUserFromHis(today, today, patient_code);
        console.log("---- END HIS_API >> User >> CreateUserFromHis ---")
    }catch(ex){
        console.error(ex);
    }
})