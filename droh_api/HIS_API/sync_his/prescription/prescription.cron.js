const cron = require('node-cron');
const moment = require('moment');
const PrescriptionService = require('./prescription.service');

//Create new 
cron.schedule("* * * * *",async function(){
    try{
        console.log("---- HIS_API >> Prescription >> SyncPrescriptionsFromHis ---")
        let today  = moment(new Date()).format("YYYY-MM-DD");
		let preday = moment(new Date()).subtract(1, 'days').format("YYYY-MM-DD");
		let result = await PrescriptionService.SyncPrescriptionsFromHis(today, today);
        console.log("---- END HIS_API >> Prescription >> SyncPrescriptionsFromHis ---")
    }catch(ex){
        console.error(ex);
    }
})
