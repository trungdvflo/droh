/**
 * Created by Admin on 5/30/2017.
 */
/**
 * Created by Admin on 5/29/2017.
 */
angular.module("myApp").controller("PrescriptionListController",function ($scope,$http,$location,$routeParams,PrescriptionService,$cookies,$mdDialog) {
    $scope.search_speciality =  "";
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.isSearch = false;
    $scope.pages  = []

    var options = {
        page : 1
    }
    var Init = function () {
        $scope.isSearch = false;
        PrescriptionService.GetAll(function (err,result) {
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

            $scope.prescriptions = result.data.one_health_msg;
        },options)

        PrescriptionService.GetPageCount({},function (err,result) {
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
        })
    }

    Init();

    $scope.ShowDetail = function (prescription) {
        $location.path("/prescription-detail/"+ prescription._id);
    }

    /*$scope.Find = function (evt) {
        evt.preventDefault();
        $scope.isSearch = true;
        var search = {
            name :$scope.search_value
        }

        PrescriptionService.Search(search,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Tìm kiếm call history xuất hiện lỗi.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.call_histories = result.data.one_health_msg;

        })


        PrescriptionService.GetPageCount(search,function (err,result) {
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
    }

    $scope.ChangeSearch = function () {
        if (!$scope.search_value || $scope.search_value.trim() == ""){
            Init()
        }
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        if ($scope.isSearch){
            var options = {
                page :   $scope.current_page
            }

            var search_option = {
                name :$scope.search_value
            }

            PrescriptionService.Search(search_option,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi tải dữ liệu chuyên khoa.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                $scope.call_histories = result.data.one_health_msg;

            },options)
        }else{
            var options = {
                "page"  :   $scope.current_page
            }

            PrescriptionService.GetAll(function (err, result) {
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

                $scope.call_histories = result.data.one_health_msg;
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
    */
})