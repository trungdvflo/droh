var cron = require('node-cron');
var scheduleDonateModel = require('./schedule_donate/schedule_donate.model');
var scheduleDonateService = require('./schedule_donate/schedule_donate.service')
// Every month 
cron.schedule('5 1 1 * *', async () => {
    console.log('running a task every montth');
    await SchduleDonate('month')
});
// Every year (1/1);
cron.schedule('10 1 1 1 *', async () => {
    console.log('running a task every year');
    await SchduleDonate('year')
});
// Every quater;
cron.schedule('10 1 1 3,6,9,12 *', async () => {
    console.log('running a task every quater');
    await SchduleDonate('quater')
});



var SchduleDonate = async (type)=>{
    var condition = { type : type };
    var schedules = await scheduleDonateModel.find(condition);
    for (var i=0;i < schedules.length;i++){
        var schedule = schedules[i];
        var schduleResult = await scheduleDonateService.DonateByScheduleId(schedule._id)
        console.log("scheduleResult ==",schduleResult)
    }
  
    
}

module.exports.SchduleDonate = SchduleDonate