/**
 * Created by Admin on 5/30/2017.
 */
/**
 * Created by Admin on 5/29/2017.
 */
angular.module("myApp").controller("EditNewController",function ($scope,$http,$location,$routeParams,NewService,$cookies,$mdDialog) {
    $scope.id = $routeParams.id;
    $scope.Init = function(){
        NewService.FindByID($scope.id,function(err,result){
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }
    
            if (result.data.one_health_msg && result.data.one_health_msg.length > 0){
                $scope.newItem = result.data.one_health_msg[0];
            }
        }) 
    }

    $scope.Save = function (evt,newItem) {
        evt.preventDefault();
        NewService.UpdateByID($scope.id,newItem,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi trong quá trình thêm chuyên khoa.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $location.path('/news');
        }) 
    }
})