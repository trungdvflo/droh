/**
 * Created by Admin on 5/30/2017.
 */
/**
 * Created by Admin on 5/29/2017.
 */
angular.module("myApp").controller("SpecialityAddController",function ($scope,$http,$location,$routeParams,SpecialityService,$cookies,$mdDialog) {
    $scope.Save = function (evt,speciality) {
        evt.preventDefault();
        SpecialityService.Create(speciality,function (err,result) {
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

            $location.path('/specialities-list');
        }) 
    }
})