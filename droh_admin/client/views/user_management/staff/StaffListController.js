/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("StaffListController",function ($scope,$http,$location,$routeParams,UserService,$mdDialog) {
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.isSearch = false;
    $scope.pages  = []
    var options = {
        "user_type" : "staff",
        "page"  : 1
    }

    var condition = {
        type : 4,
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

        UserService.GetByOption(options,function (err,result) {
            if (err){
                alert("have problem with data");
                return
            }

            if (!result || !result.data || !result.data.result || result.data.result == "false"){
                alert("Load data problem!");
                return;
            }

            $scope.staffs = result.data.one_health_msg;
        })
    }

    Init()


    $scope.ShowDetail = function (staff) {
        $location.path("/staff-detail/"+ staff._id);
    }
    $scope.EditStaff = function (staff) {
        $location.path("/staff-edit/"+ staff._id);
    }
    $scope.DeleteStaff = function (staff) {

        var confirm = $mdDialog.confirm()
            .title('Xác nhận xóa nhân viên')
            .textContent('Bạn có chắc rằng muốn xóa nhân viên '+ staff.first_name + ' ' + staff.last_name )
            .ariaLabel('Xác nhận')
            .ok('Đồng ý')
            .cancel('Không');
            $mdDialog.show(confirm).then(function() {
                console.log("nhân viên bạn xóa có mã là " + staff._id)
                UserService.UpdateByID( staff._id,{ status : -9},function (err,result) {
                    if(err || !result.data || !result.data.result || result.data.result == "false"){
                        $mdDialog.show ($mdDialog.alert()
                            .clickOutsideToClose(true)
                            .title('Thông báo')
                            .textContent('Xảy ra lỗi trong xóa nhân viên.')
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

    $scope.Search = function (evt) {
        $scope.isSearch = true;
        var options = {
            page : 1
        }

        condition = {
            type : 4,
            status : { $ne : -9 },
            text_search : $scope.search_value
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
            type : 4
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

            $scope.staffs = result.data.one_health_msg;

        },options)
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        if ($scope.isSearch){
            var options = {
                page :   $scope.current_page
            }

            var search_option = {
                text_search : $scope.search_value,
                type : 4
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

                $scope.staffs = result.data.one_health_msg;

            },options)
        }else{
            var options = {
                "user_type" : "staff",
                "page"  :   $scope.current_page
            }

            UserService.GetByOption(options,function (err,result) {
                if (err){
                    alert("have problem with data");
                    return
                }

                if (!result || !result.data || !result.data.result || result.data.result == "false"){
                    alert("Load data problem!");
                    return;
                }

                $scope.staffs = result.data.one_health_msg;
            })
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