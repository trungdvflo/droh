const cron = require('node-cron');
const moment = require('moment');
const ParaclinicalService = require('./paraclinical.service');

//Create new 
cron.schedule("*/20 * * * *",async function(){
    try{
        console.log("---- HIS_API >> Paraclinical >> SyncParaclinicalsFromHis ---")
        let today  = moment(new Date()).format("YYYY-MM-DD");
		//let preday = moment(new Date()).subtract(1, 'days').format("YYYY-MM-DD");
        // let preday = "2014-01-01";
        //     today = "2015-10-01";
		//let patient_code = 87598;
        let patient_code = false;
		let result = await ParaclinicalService.SyncParaclinicalsFromHis(today, today, patient_code);
        console.log("---- END HIS_API >> Paraclinical >> SyncParaclinicalsFromHis ---")
    }catch(ex){
        console.error(ex);
    }
})

//Get Results paraclinical
cron.schedule("*/30 * * * *",async function(){
    try{
        console.log("---- HIS_API >> Paraclinical >> GetAndUpdateResultsByPacTicketItem ---")
        let today  = moment(new Date());
        let preday = moment(new Date()).subtract(10, 'days');
        //let patient_code = 257173;
        let patient_code = false;
        console.log("FROM: ", preday);
        console.log("TO: ", today);
        let result = await ParaclinicalService.GetAndUpdateResultsByPacTicketItem(patient_code, preday, today);
        console.log("---- END HIS_API >> Paraclinical >> GetAndUpdateResultsByPacTicketItem ---")
    }catch(ex){
        console.error(ex);
    }
})