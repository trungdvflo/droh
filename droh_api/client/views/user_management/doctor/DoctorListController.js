/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("DoctorListController",function ($scope,$http,$location,$routeParams,UserService,$mdDialog) {
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.isSearch = false;
    $scope.pages  = []
    var options = {
        "page"  : 1
    }

    var condition = {
        type : 2,
        status : { $ne : -9 }
    }
    var Init = function () {
        UserService.GetPageByOption(condition,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg.pages){
                $scope.total_page =  result.data.one_health_msg.pages
                var pages  = [];
                for (var i = 1; i <= result.data.one_health_msg.pages;i++ ){
                    pages.push(i);
                }
                $scope.pages = pages
                console.log(pages);
            }

        })

        UserService.GetAllDoctor(function (err, result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.doctors = result.data.one_health_msg;
        },options)
    }

    Init();

    $scope.Search = function () {
        $scope.isSearch = true;
        var options = {
            page : 1
        }

        condition = {
            type : 2,
            status : { $ne : -9 },
            text_seach : $scope.search_value
        }

        UserService.GetPageByOption(condition,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.total_page = 0;
            $scope.pages = [];
            if (result.data.one_health_msg.pages){
                $scope.total_page =  result.data.one_health_msg.pages
                var pages  = [];
                for (var i = 1; i <= result.data.one_health_msg.pages;i++ ){
                    pages.push(i);
                }
                $scope.pages = pages
                console.log(pages);
            }

        })

        var search_option = {
            text_search : $scope.search_value,
            type : 2
        }

        UserService.SearchOption(search_option,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu nhân viên.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.doctors = result.data.one_health_msg;

        },options)
    }

    $scope.ShowDetail = function (doctor) {
        $location.path("/doctor-detail/"+ doctor._id);
    }

    $scope.EditUser = function (doctor) {
        $location.path("/doctor-edit/"+ doctor._id);
    }

    $scope.DeleteUser = function (doctor) {
        var confirm = $mdDialog.confirm()
            .title('Xác nhận xóa nhân viên')
            .textContent('Bạn có chắc rằng muốn xóa bác sĩ '+ doctor.first_name + ' ' + doctor.last_name )
            .ariaLabel('Xác nhận')
            .ok('Đồng ý')
            .cancel('Không');
        $mdDialog.show(confirm).then(function() {
            console.log("nhân viên bạn xóa có mã là " + doctor._id)
            UserService.UpdateByID( doctor._id,{ status : -9},function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi trong xóa bác sĩ.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                Init();

            })
        },function() {
            console.log("bạn đã hủy bỏ")
        });
    }

    $scope.AddUser = function () {

    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        if ($scope.isSearch){
            var options = {
                page :   $scope.current_page
            }

            var search_option = {
                text_search : $scope.search_value,
                type : 2
            }

            UserService.SearchOption(search_option,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi tải dữ liệu nhân viên.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                $scope.doctors = result.data.one_health_msg;

            },options)
        }else{
            var options = {
                "user_type" : "staff",
                "page"  :   $scope.current_page
            }

            UserService.GetAllDoctor(function (err, result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi về dữ liệu.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                $scope.doctors = result.data.one_health_msg;
            },options)
        }
    }

    $scope.PreviousPage = function () {
        if (  $scope.current_page > 1){
            $scope.current_page --;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.NextPage = function () {
        if ( $scope.current_page < $scope.total_page){
            $scope.current_page ++;
            $scope.SetPage($scope.current_page)
        }
    }
})
