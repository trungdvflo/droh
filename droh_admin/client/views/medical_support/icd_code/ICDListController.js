/**
 * Created by Admin on 5/30/2017.
 */
/**
 * Created by Admin on 5/29/2017.
 */
angular.module("myApp").controller("ICDListController",function ($scope,$http,$location,$routeParams,ICDService,$cookies,$mdDialog) {
    $scope.search_speciality =  "";
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.isSearch = false;
    $scope.pages  = []

    var options = {
        page : 1,
     //   show_all : 0
    }

    var Init = function () {
        $scope.isSearch = false;
        ICDService.GetAll(function (err,result) {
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

            $scope.icdList = result.data.one_health_msg;
        },options)

        /*PrescriptionService.GetPageCount({},function (err,result) {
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

    $scope.ShowDetail = function (icd) {
        $location.path("/icd/"+ icd._id);
    }

    $scope.Edit = function (icd) {
        $location.path("/icd/"+ icd._id + "/edit");
    }

    $scope.Add = function () {
        $location.path("/icd/add");
    }

    $scope.Delete = function (icd) {
        var confirm = $mdDialog.confirm()
            .title('Xác nhận xóa ICD code')
            .textContent('Bạn có chắc rằng muốn xóa ICD code '+ icd.code )
            .ariaLabel('Xác nhận')
            .ok('Đồng ý')
            .cancel('Không');
        $mdDialog.show(confirm).then(function() {
            console.log("admin bạn xóa có mã là " + icd._id)
            ICDService.DeleteByID( icd._id,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    if(result.data.error){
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
                            .textContent('Xảy ra lổi trong quá trình thay đổi dữ liệu, xin hãy thử lại.')
                            .ariaLabel('Cảnh báo')
                            .ok('Đóng'));
                    }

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