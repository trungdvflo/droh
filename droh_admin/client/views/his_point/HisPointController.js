
var LIST_POINT_TYPE = "/api/pointAccount/types"
var GET_HIS_POINT = "/api/pointAccount/history"
angular.module("myApp").controller("HisPointController", function ($scope, $http, $location, $routeParams, $cookies, $mdDialog, commonService, $localStorage) {
    $scope.root = $localStorage.isRoot;
    $scope.limit = commonService.perpage;
    $scope.listSearchType = [
        {
            key : "Số điện thoại",
            value : 'phone',
            selected : true
        },
        {
            key : 'Mã HĐ',
            value : 'other_inv_code'
        }
    ]
    $scope.current_page = 1;
    $scope.typeSearchText = 'phone';

    // $scope.hisPointAcc = {
    //     data: [
    //         {
    //             "_id": "5bb468ac854f751da63ffe37",
    //             "user": "593122cd9462971dbc56c129",
    //             "pointAccount": "5ad56f9f21dab41af136a318",
    //             "content": "Chiết khấu từ thanh toán",
    //             "deposit": 1,
    //             "type": "royal_tea",
    //             "createdBy": {
    //                 "_id": "5a28bb7b1e92c2246474a4a0",
    //                 "username": "sysadmin",
    //                 "status": 2,
    //                 "first_name": "pham",
    //                 "last_name": "phu",
    //                 "group": "5a28bb441e92c2246474a49e",
    //                 "type": 1,
    //                 "created_time": "2017-12-07T03:54:35.589Z",
    //                 "modified_time": "2018-08-27T06:36:32.972Z",
    //                 "deleted": 0,
    //                 "priority": 1,
    //                 "email": "",
    //                 "username2": "sysadmin"
    //             },
    //             "amount": 20000,
    //             "note": "12312",
    //             "other_inv_code": "123",
    //             "created_time": "2018-10-03T06:58:52.140Z"
    //         },
    //         {
    //             "_id": "5bb421b88e3b28638e89759d",
    //             "user": "593122cd9462971dbc56c129",
    //             "pointAccount": "5ad56f9f21dab41af136a318",
    //             "content": "Chiết khấu từ thanh toán",
    //             "deposit": 1,
    //             "type": "royal_tea",
    //             "createdBy": {
    //                 "_id": "5b189a058786f07288c4640f",
    //                 "username": "huong",
    //                 "status": 2,
    //                 "type": 1,
    //                 "created_time": "2018-06-07T02:35:49.537Z",
    //                 "modified_time": "2018-09-24T06:51:01.573Z",
    //                 "priority": 1,
    //                 "email": "",
    //                 "last_name": "huong",
    //                 "first_name": "ngoc",
    //                 "group": "5a28bb441e92c2246474a49e",
    //                 "username2": "huong"
    //             },
    //             "created_time": "2018-10-03T01:56:08.356Z"
    //         },
    //         {
    //             "_id": "5bb32e0ec388f40d23c515d4",
    //             "user": "593122cd9462971dbc56c129",
    //             "pointAccount": "5ad56f9f21dab41af136a318",
    //             "content": "Chiết khấu từ thanh toán",
    //             "deposit": 5,
    //             "type": "royal_tea",
    //             "createdBy": {
    //                 "_id": "5a28bb7b1e92c2246474a4a0",
    //                 "username": "sysadmin",
    //                 "status": 2,
    //                 "first_name": "pham",
    //                 "last_name": "phu",
    //                 "group": "5a28bb441e92c2246474a49e",
    //                 "type": 1,
    //                 "created_time": "2017-12-07T03:54:35.589Z",
    //                 "modified_time": "2018-08-27T06:36:32.972Z",
    //                 "deleted": 0,
    //                 "priority": 1,
    //                 "email": "",
    //                 "username2": "sysadmin"
    //             },
    //             "amount": 100000,
    //             "note": "heloo",
    //             "other_inv_code": "HD000123",
    //             "created_time": "2018-10-02T08:36:30.205Z"
    //         }
    //     ]
    // }
    $scope.init = function () {
        
        $http({
            url :commonService.PREFIX_SERVER_URL  + LIST_POINT_TYPE,
            method: 'GET'
        }).then(success => {
            if (success.data.result && success.data.result == 'true'){
                var listStatus = [];
                success.data.one_health_msg.forEach(item => {
                    listStatus.push({ key : item.value , value : item.key })
                });
                $scope.listStatus = listStatus;
            }
        })

 
        $scope.Search(null,$scope.current_page)
    }

    $scope.showRefundContent = function (type) {
        var text;
        switch (type) {
            case 'prescription': {
                text = 'Toa thuốc';
                break;
            }
            case 'paraclinical': {
                text = 'Cận lâm sàng';
                break;
            }
            case 'service': {
                text = 'đăng kí dịch vụ';
                break;
            }
            case 'call_his': {
                text = 'Gọi điện cho bác sĩ';
                break;
            }
            case 'chat': {
                text = 'Chat với bác sĩ';
                break;
            }
            case 'appointment': {
                text = 'Đặt khám tại nhà';
                break;
            }
            case 'refund_prescription': {
                text = 'Toa thuốc';
                break;
            }
            case 'refund_appointment': {
                text = 'Đặt khám tại nhà';
                break;
            }
            case 'refund_paraclinical': {
                text = 'Cận lâm sàng';
                break;
            }
            case 'refund_service': {
                text = 'Đăng kí dịch vụ';
                break;
            }
            case 'napas': {
                text = 'Nạp tiền vào tài khoản';
                break;
            }
            case 'one_pay': {
                text = 'Nạp tiền vào tài khoản';
                break;
            }
            case 'top-up': {
                text = 'Nạp tiền vào tài khoản';
                break;
            }
            case 'oh_card': {
                text = 'Nạp tiền vào tài khoản';
                break;
            }
            case 'promotion':{
                text = 'khuyến mãi';
                break;
            }

            case 'gym' :{
                text = 'Dịch vụ Dr.fitness';
                break;
            }

            case 'royal_tea' :{
                text = 'Dịch vụ trà sữa';
                break;
            }

            case 'drugStore' : {
                text  = 'Nhà thuốc';
                break;
            }
            default: {
                text = '';
                break
            }

        };
        return text
    };

    $scope.Search = function (evt, page) {

        var fromDate = angular.element("#headerFromDate").val();
        var toDate = angular.element("#headerToDate").val();
        var  params = {
            count : true,
            limit : $scope.limit,
            page : page,
            report : true
        }

        //alert($scope.status)

        if ($scope.status && $scope.status != ""){
            params.type = $scope.status;
        }

        
        if ($scope.typeSearchText == 'phone' && $scope.search_value && $scope.search_value.trim() != "" ){
            params.phone = $scope.search_value;
        }

        if (fromDate && fromDate.trim() != "")
            params.from = (new Date(moment(fromDate,'MM/DD/YYYY'))).toISOString();

        if (toDate && toDate.trim() != "")
            params.to = (new Date(moment(toDate,'MM/DD/YYYY'))).toISOString();        
        

         
        if ($scope.typeSearchText == 'other_inv_code' && $scope.search_value && $scope.search_value.trim() != "" ){
            params.other_inv_code = $scope.search_value;
        }
        $http({
            method: 'GET',
            url: commonService.PREFIX_SERVER_URL + GET_HIS_POINT,
            params : params
        }).then(function (success) {
            console.log('data point ', success)
            if (success.data && success.data.one_health_msg) {
                CallPage(success.data.one_health_msg.count,$scope.limit);
                $scope.hisPointAcc = success.data.one_health_msg;
                $scope.pointBalance = $scope.hisPointAcc.balance;
            }
        })
    }



    $scope.ChangeSearch = function(text){
        if (text)
        $scope.search_value  = text;
        //alert($scope.search_value)
    }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }
})