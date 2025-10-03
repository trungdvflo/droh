/**
 * Created by Admin on 5/31/2017.
 */
angular.module("myApp").factory('CompanyInfoService', function (commonService) {
    var GetCompany = function (callback) {
        try {
            var url = "/company";
            commonService.sendDataWithPermission('manage_system.company_info', {}, url, 'GET', callback);
        } catch (ex) {
            callback(ex);
            console.log(ex);
        }
    }

    var UpdateCompany = function (update, callback) {
        try {
            var url = "/company";
            var data = {
                one_health_msg: {
                    company_info: update
                }
            }
            commonService.sendDataWithPermission('manage_system.company_info.update', data, url, 'PUT', callback);

        } catch (ex) {
            callback(ex);
            console.log(ex);
        }
    }

    return  {
        GetCompany: GetCompany,
        UpdateCompany: UpdateCompany
    }
})