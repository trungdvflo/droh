const cron = require('node-cron');
const moment = require('moment');
const InvoiceService = require('./invoice.service');

//Create new 
cron.schedule("* * * * *",async function(){
    try{
        console.log("---- HIS_API >> Invoice >> SyncNgoaiTru ---")
        let today  = moment(new Date()).format("YYYY-MM-DD");
		let preday = moment(new Date()).subtract(1, 'days').format("YYYY-MM-DD");
		let result = await InvoiceService.SyncNgoaitru(today, today);
		console.log(result);
        console.log("---- END HIS_API >> Invoice >> SyncNgoaiTru ---")
    }catch(ex){
        console.error(ex);
    }
})
