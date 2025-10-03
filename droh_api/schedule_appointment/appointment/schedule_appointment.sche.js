var MSSQLHelper = require("../../helper/mssql_connect");
var scheduleAppointmentModel = require("./schedule_appointment.model");
var profileModel = require("../../models/profile");
var apptRoomModel = require('../room/room.model');
var Helper = require("../../helper/helper");
var moment = require("moment");
var cron = require('node-cron')

async function AutoUpdateStatusAndProfile(){
    try{
        console.log('DEBUG AutoUpdateStatusAndProfile')
        var today = moment().format('YYYY-MM-DD');
        var lastday = moment().add(-1,'days').format('YYYY-MM-DD');
        var condition = {
            source : 'nhi_dong',
            status : { $eq : 'registed' }
        }

        var appts = await scheduleAppointmentModel.aggregate([ 
            {
                $match : condition
            },
            {
               $lookup : {
                from: 'profiles',
                localField: 'profile',
                foreignField: '_id',
                as: 'profile'
               } 
            },
            {
                $unwind : { path : '$profile' ,  preserveNullAndEmptyArrays: true  }
            },
            {
                $project : {
                    code : 1,
                    status : 1 ,
                    modified_time : 1,
                    'profile.nhi_dong' : 1,
                    'profile._id' : 1 
                }
            }
        ]);
        
        if (appts && appts.length > 0){
            var strCode = "";
            var symbol = "";
            for (var i=0;i< appts.length;i++){
                strCode += symbol + "'" + appts[i].code + "'";
                symbol = ","; 
            }
            
            let strSQL = `SELECT 
            TrangThai, 
            MaDatKham,
            MaHS,
            ThoiGianCapNhat 
            FROM tabDatKham WHERE 
            MaDatKham In (${strCode}) AND
            TrangThai = 'done' AND 
            ThoiGianCapNhat BETWEEN '${lastday}' AND '${today}'`;
            console.log(strSQL)
            var result = await MSSQLHelper.Query(strSQL)
            if (result && result.recordsets){
               result = result.recordset;
            //    console.log('DEBUG update schedule ', result);
               result.forEach(async item =>{
                    // console.log('DEBUG update item  ', item );
                   let apptUpdate = appts.filter(appt => { return item.MaDatKham == appt.code })
                //    console.log('DEBUG update  apptUpdatem  ',  apptUpdate );
                   if (apptUpdate && apptUpdate.length > 0){
                       let update = await scheduleAppointmentModel.update({ code : item.MaDatKham },{ $set : {  status : 'done' } })
                    //    console.log('DEBUG update schedule ',update);
                       if ( !apptUpdate[0].profile.nhi_dong || ! apptUpdate[0].profile.nhi_dong.patient_code || !apptUpdate[0].profile.nhi_dong.patient_code == ''){
                           let profileUpdate = await profileModel.Model.update({ _id : apptUpdate[0].profile },{
                               $set : {
                                   nhi_dong : {
                                       patient_code : item.MaHS
                                   }
                               }
                            })

                            // console.log('DEBUG update profile ',profileUpdate)
                       }
                   }

                  
               })
            }
        }
    }catch(ex){
        console.error(ex);
        return false;
    }
} 

// async function AutoUpdateRoom(){
//     try{
//         var today = moment().format('YYYY-MM-DD');
//         var after7day = moment().add(7,'days').format('YYYY-MM-DD');
//         // Get list between today and after7day
//         let strSQL = `select * from tabPhong where ThoiGianCapNhat between '${today}' and '${after7day}'`;
//         let result = await MSSQLHelper.Query(strSQL);
//         if (result && result.recordset && result.recordset.length > 0){
//             let item = resul.recordset[i];
//             for (var i =0; i < result.recordset.length;i++){
//                 var exist = await apptRoomModel.findOne({  'nhi_dong.num' :  item['Phong']});
//                 if (!exist){
//                     // Create 
//                     let arrCa = item.Ca.split(',');
//                     let shift = [];
//                     arrCa.forEach(ca =>{
//                         shift.push(ca);
//                     })
//                     apptRoomModel.create({
//                         name : item['Phong'],
//                         shift : shift,
//                         modified_time : new Date(),
//                         nhi_dong : {
//                             num : item['Phong']
//                         },
//                         view_type : 'private',
//                         view_for : [ 'nhi_dong']
//                     })
//                 }else{
//                     // Update
//                     if (!exist.active)
//                         apptRoomModel.update({ 
//                             _id : exist._id  
//                         },{ $set : { 
//                             active : true,shift : shift },
//                             modified_time : new Date()
//                         })
//                 }
//             }
//         }
//     }catch(ex){
//         console.error(ex);
//         return false;
//     }
// }


cron.schedule('* 1 * * *',function(){
    console.log ('Running Auto update status schedule running at 01:00 AM');
    AutoUpdateStatusAndProfile().then(suc =>{}).catch(ex =>{ console.error(ex)  })
})

// cron.schedule('* 30 1 6 * *',function(){
//     console.log ('Running Auto update status schedule running at SunDay 01:30 AM');
//     AutoUpdateRoom().then(suc =>{}).catch(ex => { console.error(ex) })
// })