angular.module("myApp").controller("PromotionCodeListController",function ($scope,$location,PromotionCodeService,$mdDialog, $storageService, commonService) {
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.pages  = []
    var options = {
        page : 1
    }
    var Init = function () {
        PromotionCodeService.GetList(function (err,result) {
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

            $scope.promotion_codes = result.data.one_health_msg;
        },options)
        PromotionCodeService.GetPageCount(function (err,result) {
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

            if (result.data.one_health_msg.pages){
                $scope.total_page =  result.data.one_health_msg.pages
                var pages  = [];
                for (var i = 1; i <= result.data.one_health_msg.pages;i++ ){
                    pages.push(i);
                }

                $scope.pages = pages
            }
        },options)
    }

    Init();

    $scope.ShowDetail = function (promotion_code) {
        $location.path("/promotionCode/"+ promotion_code._id);
    }
    
    $scope.Edit = function (promotion_code) {
        $storageService.setSessionStorage('ohapp_promotion_code', promotion_code);
        $location.path("/promotionCode-edit/"+ promotion_code._id);
    }
    
    $scope.remove = function (promotion_code, $event) {
        var confirm = $mdDialog.confirm()
            .title('Thông báo')
            .textContent('Bạn muốn xóa "'+ promotion_code.code + '" ?')
            .ariaLabel('')
            .targetEvent($event)
            .ok('Xóa')
            .cancel('Hủy');
        $mdDialog.show(confirm).then(function() {
            commonService.sendRequestWithPermission('manage_promotion.remove', {}, 'promotions/'+promotion_code._id, 'DELETE', function(result){
                var items = $scope.promotion_codes;
                items = items.filter(function (obj) {
                    return (obj._id != promotion_code._id)
                });
                $scope.promotion_codes = items;
            });
        }, function() {});    
    }

    $scope.Export = function(){
        var url = PromotionCodeService.ExportExcel(options);
        window.open(url,"_blank");
    }
    
    $scope.Find = function (evt) {
        evt.preventDefault()
        if ($scope.search_value != ""){
            options.search = $scope.search_value;
            Init();
        }
    }

    $scope.StatucChange = function () {
        if ($scope.status != ""){
            options.status = $scope.status;
            Init();
        }
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        options.page = page;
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
