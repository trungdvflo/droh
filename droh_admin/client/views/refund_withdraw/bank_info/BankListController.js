/**
 * Created by Admin on 5/9/2017.
 */
const FIND_BANKS_URL = '/acct-withdraw/get-by-phone';
const UPDATE_ACCT_WITHDRAW_URL = '/acct-withdraw/:id';
angular.module("myApp").controller("BankListController", function (
    $scope, 
    $http, 
    $location, 
    $cookies, 
    ConfigService, 
    commonService, 
    HealthService, 
    $routeParams, 
    $mdDialog) {
    $scope.init = function(){
        $scope.list = [];
        $scope.phone = '';
    }
    $scope.reset = function(){
        $scope.list = [];
        $scope.user = false;
        $scope.acct_withdraw = false;
        $scope.error_msg = '';
    }

    $scope.editTodo = function(item){
        item.editing=true;
        console.log('item ***', item);
    };
        
    $scope.doneEditing = function (elem) {
        //Customer Success
        if (! angular.element(elem.srcElement).hasClass('editable')) {
            angular.forEach($scope.list, function (key, value) {
               key.editing = false;
            });
        }
    };

    $scope.Delete = function(item){
        if(!confirm("Bạn có muốn xoá dòng này!")) return false;
        $scope.list = $scope.list.filter(el => el._id != item._id);
    }

    $scope.Save = function(evt){
        evt.preventDefault();
        if(!$scope.acct_withdraw._id) return false;
        $http({
            method: "PUT",
            data: {
                bank_list: $scope.list
            },
            url: UPDATE_ACCT_WITHDRAW_URL.replace(":id", $scope.acct_withdraw._id)
        }).then(function (result) {
            if (result.data && result.data.result == "true") {
                return alert("Cập nhật thành cồng");
            }else{
                $scope.error_msg = 'Đã có lỗi xảy ra. -' + result.data.error.message;
            }
        })
    }

    $scope.Search = function(){
        if(!$scope.phone || $scope.phone == ''){
            $scope.error_msg = 'Số điện thoại chưa hợp lệ';
            return false;
        }

        $scope.reset();

        $http({
            method: "GET",
            params: {
                phone: $scope.phone
            },
            url: FIND_BANKS_URL
        }).then(function (result) {
            if (result.data && result.data.result == "true") {
                $scope.user = result.data.one_health_msg.user;
                $scope.acct_withdraw = result.data.one_health_msg.acct_withdraw;
                $scope.list = $scope.acct_withdraw && $scope.acct_withdraw.bank_list ? $scope.acct_withdraw.bank_list : []

            }else{
                $scope.error_msg = 'Đã có lỗi xảy ra hoặc không tìm thấy số điện thoại này.'
            }
        })
    }
    
});
