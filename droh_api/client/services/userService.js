/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").factory ('UserService',function ($http) {
    var Login = function (username,password,callback) {
        var data = {
            one_health_msg : {
                username :username,
                password : password
            }
        }



        $http({
            method : "POST",
            url : "users/login?webAdmin=true",
            data : data
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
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

            $http({
                method : "POST",
                url : "users/find-speciality",
                data : data
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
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

            var url = "users/find-option?"
            var splitSymbol = ""

            if (options){
                if(options.page){
                   url += splitSymbol + "page=" + options.page;
                    splitSymbol = "&"
                }
            }

            $http({
                method : "POST",
                url : url,
                data : data
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
        }catch (ex){
            callback(ex);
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

            $http({
                method : "POST",
                url : url,
                data : data
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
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

            $http({
                method : "POST",
                url : url,
                data : data
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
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
            $http({
                method : "GET",
                url : url
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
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
        $http({
            method : "PUT",
            url : "users/staff/access-doctor/" +staffId,
            data : data

        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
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

        if (options.page){
            url += andSymbol+"page="+options.page
            andSymbol = "&"
        }

        $http({
            method : "GET",
            url : url
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });

    }

    var UpdateByID = function (id,user,callback) {
        try{
            var data = {
                one_health_msg : {
                    user : user
                }
            }
            $http({
                method : "PUT",
                url : "users/" +id,
                data : data

            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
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
        }

        if (user){
            user.type = type
        }

        var data = {
            one_health_msg:{
                user : user
            }
        }
        $http({
            method : "POST",
            url : url,
            data : data
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    var SearchOption = function (search,callback,options) {
        try{
            var url = "users/find-option?"
            var split_symbol = ""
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

            $http({
                url : url,
                method : "POST",
                data : data
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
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

            $http({
                method : "POST",
                url : url,
                data : data
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });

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

            $http({
                url : url,
                method : "GET"
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });

        }catch (ex){
            callback(ex);
        }
    }

    return {
        Login : Login,
        FindDoctorBySpeciality : FindDoctorBySpeciality,
        GetAllDoctor : GetAllDoctor,
        GetAllPatient : GetALLPatient,
        GetAllAdmin : GetAllAdmin,
        FindUserByID : FindUserByID,
        AccessDoctor : AccessDoctor,
        GetByOption : GetByOption,
        UpdateByID : UpdateByID,
        Create : Create,
        SearchOption :SearchOption,
        GetPageByOption : GetPageByOption,
        StatUser : StatUser
    }
})