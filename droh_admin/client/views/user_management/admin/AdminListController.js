/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("AdminListController",function ($scope,$cookies,$http,$location,$routeParams,UserService,$mdDialog) {
    $scope.limit = 25;
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.isSearch = false;
    $scope.pages  = []
    var options = {
        "page"  : 1
    }

    var condition = {
        type : 1,
        status : { $ne : -9 }
    }
    var Init = function () {
        condition = {
            type : 1,
            status : { $ne : -9 }
        }
        $scope.current_page = 1;
        options = {
            "page"  : 1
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

        UserService.GetAllAdmin(function (err, result) {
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

            $scope.admins = result.data.one_health_msg;
        },options)
    }

    Init();

    $scope.Search = function () {
        $scope.isSearch = true;
        if( $scope.search_value.trim() == ""){
            Init();
        }else{
            var options = {
                page : 1
            }
            var regex = new RegExp($scope.search_value )
            condition = {
                type : 1,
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
                type : 1
            }

            UserService.SearchOption(search_option,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi tải dữ liệu người quản trị.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                $scope.admins = result.data.one_health_msg;

            },options)
        }
    }

    $scope.ShowDetail = function (admin) {
        $location.path("/admin-detail/"+ admin._id);
    }

    $scope.EditUser = function (admin) {
        $location.path("/admin-edit/"+ admin._id);
    }

    $scope.DeleteUser = function (admin) {
        var confirm = $mdDialog.confirm()
            .title('Xác nhận xóa nhân viên')
            .textContent('Bạn có chắc rằng muốn xóa người quản trị '+ admin.first_name + ' ' + admin.last_name )
            .ariaLabel('Xác nhận')
            .ok('Đồng ý')
            .cancel('Không');
        $mdDialog.show(confirm).then(function() {
            console.log("admin bạn xóa có mã là " + admin._id)
            UserService.DeleteByID( admin._id,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi trong xóa admin.')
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
        $location.path("/admin-add")
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        if ($scope.isSearch){
            var options = {
                page :   $scope.current_page
            }

            var search_option = {
                text_search : $scope.search_value,
                type : 1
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

                $scope.admins = result.data.one_health_msg;

            },options)
        }else{
            var options = {
                "page"  :   $scope.current_page
            }

            UserService.GetAllAdmin(function (err, result) {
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

                $scope.admins = result.data.one_health_msg;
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
