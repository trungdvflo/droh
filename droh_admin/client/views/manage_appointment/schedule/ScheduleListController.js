/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("ScheduleListController",function ($scope,$http,$location,$cookies,ScheduleService,ConfigService,$routeParams,$mdDialog) {
    $scope.user = $cookies.get("user");
    var options = {}
    var Init = function () {
        ScheduleService.GetList(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.schedules = result.data.one_health_msg;
        },options)
    }

    Init();

    $scope.Edit = function (schedule) {
        $location.path("/schedules/"+ schedule._id)
    }
});
