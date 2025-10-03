/**
 * Created by Admin on 7/5/2017.
 */
angular.module("myApp").factory ('TopupService',function (commonService) {
    var Topup = function (access_by,phone,money,note,cash_in_source,meta,callback) {
        try{
            var url = "/topup/web"
            var data = {
                one_health_msg : {
                    access_by : access_by,
                    phone : phone,
                    money : money,
                    note  : note,
                    cash_in_source : cash_in_source,
                    meta : meta 
                }
            }
            commonService.sendDataWithPermission('topup.web', data, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var CreateOHCardByLot = function (quantity,money,callback) {
        try{
            var url = "/oh-card/lotNumber"
            var data = {
                one_health_msg: {
                    quantity: quantity,
                    money: money
                }
            }
            commonService.sendDataWithPermission('ohcard.lotnumber', data, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var FindByLotNumber = function (lot_number,callback) {
        try{
            var url = "/oh-card/lotNumber/" + lot_number;
            commonService.sendDataWithPermission('ohcard.lotnumber', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    return {
        Topup : Topup,
        CreateOHCardByLot : CreateOHCardByLot,
        FindByLotNumber : FindByLotNumber
    }
})