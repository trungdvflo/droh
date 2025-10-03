/**
 * Created by Admin on 5/29/2017.
 */
angular.module("myApp").controller("NewsController",function ($scope,$http,$location,$routeParams,NewService,SpecialityService,$cookies,$mdDialog) {
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.isSearch = false;
    $scope.pages  = []

    var options = {
        page : 1
    }
    var Init = function () {
        $scope.isSearch = false;
        NewService.GetList(function (err,result) {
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

            $scope.news = result.data.one_health_msg;
        },options)

        /*NewService.GetPageCountByOption({},function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi dữ liệu.')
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
        })*/
    }

    Init();

    $scope.ShowDetail = function (newItem) {
        $location.path("/news-detail/"+ newItem._id);
    }

    $scope.Edit = function (newItem) {
        $location.path("/news-edit/"+ newItem._id);
    }

    $scope.Delete = function (newItem) {
        var confirm = $mdDialog.confirm()
            .title('Xác nhận xóa chuyên khoa')
            .textContent('Bạn có chắc rằng muốn xóa chuyen khoa '+ speciality.name)
            .ariaLabel('Xác nhận')
            .ok('Đồng ý')
            .cancel('Không');
        $mdDialog.show(confirm).then(function() {
            console.log("chuyên khoa bạn xóa có mã là " + speciality._id)
            SpecialityService.UpdateByID( speciality._id,{ status : -9},function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi trong quá trình xóa chuyên khoa.')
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
    
    $scope.Find = function (evt) {
        evt.preventDefault();
        $scope.isSearch = true;
        var search = {
            name :$scope.search_speciality
        }

        Init();
    }
    
    $scope.ChangeSearch = function () {
       /*if (!$scope.search_speciality || $scope.search_speciality.trim() == ""){
           Init()
       }*/
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        if ($scope.isSearch){
            var options = {
                page :   $scope.current_page
            }

            var search_option = {
                name : $scope.search_speciality
            }

        }else{
            var options = {
                "page"  :   $scope.current_page
            }
        }

        Init();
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