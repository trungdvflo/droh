/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").factory('QuestionService',function (commonService,$sessionStorage) {
    var GetAll = function (callback,options) {
        console.log("Get All")
        try{
            var url = "/question-answer";
            var strParams = commonService.genParamsURL(options);
            url += strParams
            commonService.sendDataWithPermission('question_answer.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var FindByID = function (id,callback) {
        try{
            var url = "/question-answer/" + id;
            commonService.sendDataWithPermission('question_answer.detail', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var DistributorQuestion = function (questionID,speciality,doctor,answer,staff,status,reason,private,callback) {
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

        if (reason && reason != ""){
            data.one_health_msg.question.reason = reason
        }

        data.one_health_msg.question.private = private ? true : false;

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
        
        var url = "/question-answer/distributor/" + questionID;
        commonService.sendDataWithPermission('question_answer.update', data, url, 'PUT', callback);
    }

    var GetPageCountByOptions = function (condition,callback,options) {
        var url = "/question-answer/page-count";
        if (options){
            if (options.status){
                condition.status = options.status;
            }

            if (options.from){
                condition.from = options.from;
            }

            if(options.to){
                condition.to = options.to;
            }

            if (options.search){
                condition.text = options.search;
            }

            if (options.doctor) {
                condition.doctor = options.doctor;
            }
        }

        var data = {
            one_health_msg  : {
                search : condition
            }
        }
        commonService.sendDataWithPermission('question_answer.list', data, url, 'POST', callback);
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
        
        commonService.sendDataWithPermission('question_answer.list', data, url, 'POST', callback);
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
            commonService.sendDataWithPermission('question_answer.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }
    
    var DeleteByID = function (id,callback) {
        try{
            var url = "/question-answer/"+ id;
            commonService.sendDataWithPermission('question_answer.remove', {}, url, 'DELETE', callback);
        }catch (ex){

        }
    }

    var Create  =function (question,callback) {
        try{
            var url = "/question-answer/webAdmin";
            var data = {
                one_health_msg : question
            }
            commonService.sendDataWithPermission('question_answer.add', data, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }

    }

    var StatReportQuestion = function(callback,options){
        try{
            var url = "/question-answer/stat-report";
            var strParams = commonService.genParamsURL(options);
            url += strParams;
            commonService.sendDataWithPermission('question_answer.add',{}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }

    }

    var ExportExcel = function(options){
        try{
            var url = "/question-answer/export-excel";
            var strParams = commonService.genParamsURL(options);
            if (strParams > ""){
                strParams += "&oh_token="+$sessionStorage.token;
            }
            url += strParams;
            return url
            //commonService.RequestFile({}, url, 'GET', callback);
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
        StatQuestion : StatQuestion,
        DeleteByID : DeleteByID,
        Create : Create,
        StatReportQuestion : StatReportQuestion,
        ExportExcel : ExportExcel
    }
})