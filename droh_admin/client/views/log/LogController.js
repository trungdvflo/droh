
var LIST = "/log";
angular.module("myApp").controller("LogController", function ($scope,commonService, $http, $filter, $location, $cookies, TopupService, ConfigService, $routeParams, $mdDialog) {
    var format = "DD/MM/YYYY HH:mm"
    /* --------------------------------- PAGING --------------------------------- */
    $scope.current_page = 1;
    $scope.limits = 25;
    /* --------------------------------- PAGING --------------------------------- */
    $scope.current_user = commonService.getCurrentUserId() || {};
    $scope.hours = [];
    $scope.mins = [];
    $scope.init = function () {
        for (var i =0;i < 25;i++){
            if (i < 10){
                $scope.hours.push({ key : "0"+i , name :"0"+i   })
            }else{
                $scope.hours.push({ key : i.toString() , name :i.toString()  })
            }
        }

        for (var i =0;i < 61;i++){
            if (i < 10){
                $scope.mins.push({ key : "0"+i , name :"0"+i   })
            }else{
                $scope.mins.push({ key : i.toString() , name :i.toString()  })
            }
        }
        $scope.fromHour = "00"
        $scope.fromMin = "00"
        $scope.toHour = "23"
        $scope.toMin = "59"
        $scope.logType = '';
        $scope.logLevel = '';
        $scope.Search(null, 1);
    }
   
    $scope.levels = [
        {
            name : 'Tất cả',
            key : ''
        },
        {
            name : 'info',
            key : 'info'
        },
        {
            name : 'debug',
            key : 'debug'
        },
        {
            name : 'error',
            key : 'error'
        }
    ]

    $scope.types = [
        {
            name : 'Tất cả',
            key : ''
        },
        {
            name : 'DROH-API',
            key : 'droh-api'
        }
    ]

    $scope.Submit = function (evt) {
      
        evt.preventDefault();
        $scope.Search(null, 1);
    }

    $scope.Search = function (evt, page, exportType = "") {
        var params = {}
        var dateFrom = angular.element("#dateFrom").val();
        var dateTo = angular.element("#dateTo").val();
        if (dateFrom && dateFrom != ""){
            dateFrom += " "+ $scope.fromHour + ":" +  $scope.fromMin;
           
            params.from = new Date(moment(dateFrom, format)).toISOString()
        }
         
        if (dateTo && dateTo != ""){
            dateTo += " "+ $scope.toHour + ":" +  $scope.toMin;
            params.to = new Date(moment(dateTo, format)).toISOString()
        }
        
        if (!params.from) {
            params.from = new Date(moment().format('MM/DD/YYYY'))
        }

        if (!params.to) {
            var toDate = moment(moment().format('MM/DD/YYYY'), 'MM/DD/YYYY').add(1439, 'minutes')
            params.to = new Date(toDate)
        }

        if ($scope.logLevel && $scope.logLevel != ''){
            params.level = $scope.logLevel
        }

        if ($scope.logType && $scope.logType){
            params.type = $scope.logType
        }

        if ($scope.logKeyword){
            params.keyword = $scope.logKeyword
        }

        if ($scope.logFuc){
            params.function = $scope.logFuc
        }

        if ($scope.logFile){
            params.file = $scope.logFile
        }

        if($scope.logRequestID){
            params.requestid = $scope.logRequestID
        }


        $scope.current_page = page;
        params.page = page || 1;
        params.limit = $scope.limits;

        //consol
        //console.error('param ==',params)
        if (exportType) {

        }
        console.log("params =", params)

        $http({
            url: LIST,
            method: "GET",
            params: params
        }).then(success => {
            var data = commonService.Success(success);
            CallPage(data.count, $scope.limits);
            //console.log("data == ", JSON.stringify(data));
            $scope.list = data.list;
        })
    }

    $scope.ShowDetail = function(item){
        try{
            var mdModal = $mdDialog.show({
                templateUrl: 'client/views/log/popup_detail.html',
                locals: {
                    item: item
                },
                controller: function (scope, locals) {
                    scope.item = locals.item;
                
                    scope.close = function(){
                        $mdDialog.hide();
                    }
                }
            })
        }catch(ex){
            console.error(ex);
        }
    }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
    }
})