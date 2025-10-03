/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").factory ('UserService',function (commonService) {
    var Login = function (username,password,callback) {
        var data = {
            one_health_msg : {
                username :username,
                password : password
            }
        }
        var url = "users/login?webAdmin=true";
        commonService.sendDataWithPermission('user_management.list', data, url, 'POST', callback);
    }

    var FindDoctorBySpeciality = function (speciality,callback) {
        try{
            var data = {
                one_health_msg : {
                    speciality:{
                        id : speciality
                    }
                }
            }
            var url = "users/find-speciality";
            commonService.sendDataWithPermission('user_management.doctor.list', data, url, 'POST', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var GetAllDoctor = function (callback,options) {
        try{
            var data = {
                one_health_msg :{
                    searchOption : {
                        type : 2,
                    }
                }
            }

            if(options){
                if (options.status){
                    data.one_health_msg.searchOption.status  = options.status;
                }
            }

            var url = "users/find-option?"
            var splitSymbol = ""

            if (options){
                if(options.page){
                   url += splitSymbol + "page=" + options.page;
                    splitSymbol = "&"
                }
            }
            
            commonService.sendDataWithPermission('user_management.doctor.list', data, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var GetList =function (callback,options) {
        try{
            var url = "/users?";
            var symbol = ""
            if(options){
                if(options.page){
                    url += symbol + "page=" + options.page;
                    symbol = "&";
                }

                if(options.type){
                    url += symbol + "type=" + options.type;
                    symbol = "&";
                }

                if(options.user_type){
                    url += symbol + "user_type=" + options.user_type;
                    symbol = "&";
                }

                if(options.status){
                    url += symbol + "status=" + options.status;
                    symbol = "&";
                }

                if(options.search){
                    url += symbol + "search=" + options.search;
                    symbol = "&";
                }

                if(options.from){
                    url += symbol + "from=" + options.from;
                    symbol = "&";
                }


                if(options.to){
                    url += symbol + "to=" + options.to;
                    symbol = "&";
                }

                if(options.schedule){

                    if (options.schedule.status){
                        url += symbol + "schedule_status=" + options.schedule.status;
                        symbol = "&";
                    }

                }
            }

            commonService.sendDataWithPermission('user_management.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex)
        }
    }

    var GetALLPatient = function (callback,options) {
        try{
            var data = {
                one_health_msg :{
                    searchOption : {
                        type : 3,
                    }
                }

            }

            var url = "users/find-option?"
            var splitSymbol = ""

            if (options){
                if(options.page){
                    url += splitSymbol + "page=" + options.page;
                    splitSymbol = "&"
                }
            }
            
            commonService.sendDataWithPermission('user_management.patient.list', data, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var GetAllAdmin = function (callback,options) {
        try{
            var data = {
                one_health_msg :{
                    searchOption : {
                        type : 1,
                    }
                }

            }

            var url = "users/find-option?"
            var splitSymbol = ""

            if (options){
                if(options.page){
                    url += splitSymbol + "page=" + options.page;
                    splitSymbol = "&"
                }
            }

            commonService.sendDataWithPermission('user_management.admin.list', data, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var FindUserByID = function (id,callback,queryUrl) {
        try{
            var url = "users/" +id
            if(queryUrl){
                url += "?" + queryUrl
            }
            commonService.sendDataWithPermission('user_management.detail', {}, url, 'GET', callback);
            
        }catch (ex){
            callback(ex);
        }
    }

    var GetListViewBenhAn = function (id,callback,queryUrl) {
        try{
            var url = "users/benh-an-dt?user=" +id
            commonService.sendDataWithPermission('user_management.list-benh-an-dien-tu', {}, url, 'GET', callback);
            
        }catch (ex){
            callback(ex);
        }
    }

    var AccessDoctor = function (staffId,doctorId,status,callback) {
        var data = {
            one_health_msg : {
                doctor : {
                    id : doctorId,
                    status : status
                }
            }
        }
        var url = "users/staff/access-doctor/" +staffId;
        commonService.sendDataWithPermission('user_management.doctor.update', data, url, 'PUT', callback);
    }

    var GetByOption = function (options,callback) {
        if (!options){
            callback("Param invalid");
            return;
        }

        var url = "users?";
        var andSymbol = ""
        if(options.user_type){
            url += andSymbol+"user_type="+options.user_type
            andSymbol = "&"
        }

        if(options.staff_type){
            url += andSymbol+"staff_type="+options.staff_type
            andSymbol = "&"
        }

        if (options.page){
            url += andSymbol+"page="+options.page
            andSymbol = "&"
        }
        commonService.sendDataWithPermission('user_management.list', {}, url, 'GET', callback);
    }

    var UpdateByID = function (id,user,callback) {
        try{
            var data = {
                one_health_msg : {
                    user : user
                }
            }
            var url = "users/" +id;
            commonService.sendDataWithPermission('user_management.update', data, url, 'PUT', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var RegLocusShipper = function (id,callback) {
        try{
            var data = {
                one_health_msg : {
                }
            }
            var url = "users/shipper/reg-locus/" +id;
            commonService.sendDataWithPermission('user_management.update', data, url, 'PUT', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var Create = function (user,type,callback) {
        var url = "";
        switch (type){
            case 1:
                url = "users/"
                break;
            case 2:
                url = "users/"
                break;
            case 3:
                url = "users/"
                break;
            case 4:
                url = "users/staff"
                break;
            case "SHIPPER":
                url = "users/shipper"
                break;
        }

        if (user){
            user.type = type
        }

        var data = {
            one_health_msg:{
                user : user
            }
        }

        commonService.sendDataWithPermission('user_management.add', data, url, 'POST', callback);
    }

    var SearchOption = function (search,callback,options) {
        try{
            var url = "users/find-option?"
            var split_symbol = "";
            
            if (options){
                if (options.page){
                    url += split_symbol + "page=" + options.page
                    split_symbol = "&"
                }
            }
            
            var data = {
                one_health_msg : {
                    searchOption : search
                }
            }

            commonService.sendDataWithPermission('user_management.list', data, url, 'POST', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var GetPageByOption = function (search,callback) {
        try{
            var url = "/users/page-count";
            var data = {
                one_health_msg : {
                    search : search
                }
            }
            commonService.sendDataWithPermission('user_management.list', data, url, 'POST', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var GetPage = function (callback,options) {
        try{
            var url = "/users/page?";
            var symbol = ""
            if(options){

                if(options.type){
                    url += symbol + "type=" + options.type;
                    symbol = "&";
                }

                if(options.user_type){
                    url += symbol + "user_type=" + options.user_type;
                    symbol = "&";
                }

                if(options.status){
                    url += symbol + "status=" + options.status;
                    symbol = "&";
                }

                if(options.search){
                    url += symbol + "search=" + options.search;
                    symbol = "&";
                }

                if(options.from){
                    url += symbol + "from=" + options.from;
                    symbol = "&";
                }


                if(options.to){
                    url += symbol + "to=" + options.to;
                    symbol = "&";
                }

                if(options.schedule){
                    if (options.schedule.status){
                        url += symbol + "schedule_status=" + options.schedule.status;
                        symbol = "&";
                    }
                }
            }

            commonService.sendDataWithPermission('user_management.list', {}, url, 'GET', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var StatUser= function (options,callback) {
        try{
            var url = "/users/stat?"
            var splitSymbol = ""
            if(options){
                if(options.type){
                    url += splitSymbol + "type=" + options.type;
                    splitSymbol = "&"
                }

                if(options.day){
                    url += splitSymbol + "day=" + options.day;
                    splitSymbol = "&"
                }

                if(options.month){
                    url += splitSymbol + "month=" + options.month;
                    splitSymbol = "&"
                }

                if(options.year){
                    url += splitSymbol + "year=" + options.year;
                    splitSymbol = "&"
                }
            }

            commonService.sendDataWithPermission('user_management.list', {}, url, 'GET', callback);

        }catch (ex){
            callback(ex);
        }
    }

    var DeleteByID = function (id,callback) {
        try{
            var data = {
                one_health_msg : {
                    user : {
                        deleted : 1
                    }
                }
            }
            var url = "users/" +id;
            commonService.sendDataWithPermission('user_management.remove', data, url, 'PUT', callback);
        }catch (ex){
            callback(ex);
        }
    }

    /*
     * User report
     */


    var ReportUserByDateRange = function (callback,options) {
        try{
            var url = "/users/report"
            var strParam = commonService.genParamsURL(options);
            url += strParam;
			commonService.sendDataWithPermission('users.reports', {}, url, 'GET', callback);
			
        }catch (ex){
            callback(ex);
        }
    }

    var ReportUserList  = function (callback,options) {
        try{
            var url = "/users/report/list"
            /*var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }
            
            if(searchvalue){
                url += symbolSplit + "searchvalue=" + searchvalue;
                symbolSplit = "&";
            }
            if(options){
                if(options.page){
                    url += symbolSplit + "page=" + options.page;
                    symbolSplit = "&";
                }

                if(options.role){
                    url += symbolSplit + "role=" + options.role;
                    symbolSplit = "&";
                }
            }*/

            var strParam = commonService.genParamsURL(options);
            url += strParam;

            commonService.sendDataWithPermission('users.report.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var CountUserListByDateRange = function (callback,options) {
        try{
            var url = "/users/report/list/paging"
            /*var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }
            
            if(searchvalue){
                url += symbolSplit + "searchvalue=" + searchvalue;
                symbolSplit = "&";
            }
            
            if(options){
                if(options.role){
                    url += symbolSplit + "role=" + options.role;
                    symbolSplit = "&";
                }
            }*/

            var strParam = commonService.genParamsURL(options);
            url += strParam;

            commonService.sendDataWithPermission('users.report.list.paging', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var ExportExcelUserransactionByDateRange = function (callback,options) {
        try{
            var url = "/users/report/list/excel"
            /*var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }

            if(searchvalue){
                url += symbolSplit + "searchvalue=" + searchvalue;
                symbolSplit = "&";
            }
            
            if(options){
                if(options.role){
                    url += symbolSplit + "role=" + options.role;
                    symbolSplit = "&";
                }
            }*/

            var strParam = commonService.genParamsURL(options);
            url += strParam;

            commonService.sendDataWithPermission('users.report.list.excel', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var CountUser = function (callback,options) {
        try{
            var url = "/users/count"
            var symbol = "";
            var param = "";
            if(options){
                if(options.type){
                    param += symbol + "type=" + options.type;
                    symbol = "&";
                }

                if(options.status){
                    param  += symbol + "status=" + options.status;
                    symbol = "&";
                }

                if(options.from){
                    param  += symbol + "from=" + options.from;
                }

                if(options.to){
                    param  += symbol + "to" + options.to;
                }
            }
            commonService.sendData(param, url, "GET", callback);
			
        }catch (ex){
            callback(ex);
        }
    }
    
    var countPatient = function (callback,options) {
        var url = "users/count-patient?";
        var symbol = ""
        if(options){

            if(options.search){
                url += symbol + "search=" + options.search;
                symbol = "&";
            }

            if(options.from){
                url += symbol + "from=" + options.from;
                symbol = "&";
            }


            if(options.to){
                url += symbol + "to=" + options.to;
                symbol = "&";
            }

        }
        
        commonService.sendDataWithPermission('users.count_virtual', {}, url, 'GET', callback);
    }

    var countDoctor = function (data, callback) {
        commonService.sendDataWithPermission('users.count_virtual', data, 'users/count-doctor', 'GET', callback);
    }
    
    return {
        Login : Login,
        FindDoctorBySpeciality : FindDoctorBySpeciality,
        GetAllDoctor : GetAllDoctor,
        GetList : GetList,
        GetAllPatient : GetALLPatient,
        GetAllAdmin : GetAllAdmin,
        FindUserByID : FindUserByID,
        AccessDoctor : AccessDoctor,
        GetByOption : GetByOption,
        UpdateByID : UpdateByID,
        DeleteByID : DeleteByID,
        Create : Create,
        SearchOption :SearchOption,
        GetPageByOption : GetPageByOption,
        GetPage :GetPage,
        StatUser : StatUser,
        ReportUserByDateRange : ReportUserByDateRange,
        ReportUserList : ReportUserList,
        CountUserListByDateRange : CountUserListByDateRange,
        ExportExcelUserransactionByDateRange : ExportExcelUserransactionByDateRange,
        CountUser : CountUser,
        countPatient: countPatient,
        countDoctor: countDoctor,
        RegLocusShipper:RegLocusShipper,
        GetListViewBenhAn
    }
})