let cron = require('node-cron');
let EventService = require('./event.service');

cron.schedule("18 * * * *",async function(){
    // try{
    //     console.log("Schedule access Event ")
    //     var  access = await EventService.AccessEvent();
    // }catch(ex){
    //     console.error(ex);
    // }
})