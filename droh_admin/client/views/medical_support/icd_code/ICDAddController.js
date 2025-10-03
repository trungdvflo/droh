/**
 * Created by Admin on 5/29/2017.
 */
angular.module("myApp").controller("ICDAddController",function ($scope,$http,$location,$routeParams,ICDService,$cookies,$mdDialog) {
    $scope.icd = {}
    var Init = function () {}

    Init();
    
    $scope.Add = function (evt,icd) {
        evt.preventDefault()
        if($scope.mainForm.$valid){
            if (!icd.status){
                icd.status = 1;
            }
            ICDService.Create(icd,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    if(err){
                        console.log(err);
                    }


                    if( result.data.error){
                        $mdDialog.show ($mdDialog.alert()
                            .clickOutsideToClose(true)
                            .title('Thông báo')
                            .textContent(result.data.error.description)
                            .ariaLabel('Cảnh báo')
                            .ok('Đóng'));
                    }else{
                        $mdDialog.show ($mdDialog.alert()
                            .clickOutsideToClose(true)
                            .title('Thông báo')
                            .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                            .ariaLabel('Cảnh báo')
                            .ok('Đóng'));
                    }
                    return;
                }

                $location.path("/icd");
            })
        }
    }
})