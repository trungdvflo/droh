/**
 * Created by Admin on 5/22/2017.
 */
angular.module("myApp").factory ('ScheduleService',function ($http, commonService) {
    var GetList = function (callback,options) {
        try{
            var url  = "/schedules?"
            var symbol = ""
            if(options){
                if(options.user){
                    url +=symbol + "user=" + options.user
                    symbol = "&"
                }
            }
            commonService.sendDataWithPermission('manage_appointment.schedule.list',{}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var FindByID = function (id,callback,options) {
        try{
            var url  = "/schedules/" + id
            commonService.sendDataWithPermission('manage_appointment.schedule.detail',{}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var UpdateStatusAndAmount = function (staffId,scheduleID,status,amount,callback) {
        try{
            var url = "/schedules/staff/" + staffId + "/updateStatus"
            var data = {
                one_health_msg : {
                    status : status,
                    amount : amount,
                    schedule : scheduleID
                }
            }
            commonService.sendDataWithPermission('manage_appointment.schedule.update',data, url, 'PUT', callback);
        }catch (ex){
            callback(ex);
        }
    }


    return {
        GetList : GetList,
        FindByID : FindByID,
        UpdateStatusAndAmount : UpdateStatusAndAmount
    }
})