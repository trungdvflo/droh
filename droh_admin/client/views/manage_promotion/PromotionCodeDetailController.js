/**
 * Created by Admin on 6/30/2017.
 */
angular.module("myApp").controller("PromotionCodeDetailController",function ($scope,$http,$location,$routeParams,PromotionCodeService,$cookies,$mdDialog) {
    $scope.id = $routeParams.id;
    $scope.search = {}
    var Init = function () {
        PromotionCodeService.GetOneByID($scope.id,function (err,result) {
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

                if (result.data.one_health_msg.length > 0){
                    $scope.promotion_code = result.data.one_health_msg[0];
                }

        })
    }

    Init();

    $scope.Export = function(evt){
        evt.preventDefault();
        var optionsExport = {
            id : $routeParams.id
        }
        var url = PromotionCodeService.ExportExcelByID(optionsExport);
        window.open(url,"_blank");
    }
})
