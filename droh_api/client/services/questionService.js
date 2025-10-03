/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").factory('QuestionService',function ($http) {
    var GetAll = function (callback,options) {
        console.log("Get All")
        try{
            var url = "/question-answer?";
            var splitSymbol = "";
            if(options){
                if(options.page){
                    url += splitSymbol + "page=" + options.page;
                }
            }
            $http({
                method : "GET",
                url : url,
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

    var FindByID = function (id,callback) {
        try{
            $http({
                method : "GET",
                url : "/question-answer/" + id,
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

    var DistributorQuestion = function (questionID,speciality,doctor,answer,staff,status,callback) {
        var data = {
            "one_health_msg": {
                "question": {
                    "distributor": {
                        "id": staff
                    },
                    "status": status
                }
            }
        }

        if (doctor){
            data.one_health_msg.question.replier = {
                id : doctor
            }
        }

        if (speciality){
            data.one_health_msg.question.speciality = {
                id: speciality
            }
        }

        if (answer){
            data.one_health_msg.question.answer = answer
        }

        console.log(data);
        $http({
            method : "PUT",
            url : "/question-answer/distributor/" + questionID,
            data : data
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    var GetPageCountByOptions = function (condition,callback) {
        var url = "/question-answer/page-count";
        var data = {
            one_health_msg  : {
                search : condition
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

    var FindByOption = function (condition,callback,options) {
        var url = "/question-answer/find?";
        var splitSymbol = ""
        var data = {
            one_health_msg  : {
                search_option : condition
            }
        }

        if(options){
            if(options.page){
                url += splitSymbol + "page=" + options.page;
                splitSymbol="&"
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

    var StatQuestion = function (options,callback) {
        try{
            var url = "/question-answer/stat?"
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
    return  {
        GetAll : GetAll,
        FindByID : FindByID,
        DistributorQuestion : DistributorQuestion,
        GetPageCountByOptions :  GetPageCountByOptions,
        FindByOption : FindByOption,
        StatQuestion : StatQuestion
    }
})