/**
 * Created by Admin on 5/30/2017.
 */
/**
 * Created by Admin on 5/29/2017.
 */
angular.module("myApp").controller("DoctorTitleAddController",function ($scope,$http,$location,$routeParams,DoctorTitleService,$cookies,$mdDialog) {
    $scope.Save = function (evt,doctor_title) {
        evt.preventDefault();
        DoctorTitleService.Create(doctor_title,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi trong quá trình thêm chức danh.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $location.path('/doctor-title-list');
        })
    }
})