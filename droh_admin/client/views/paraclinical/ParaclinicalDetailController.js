/**
 * Created by Admin on 6/30/2017.
 */
angular.module("myApp").controller("ParaclinicalDetailController",function ($scope,$http,$location,$routeParams,ParaclinicalService,$cookies,$mdDialog) {
    $scope.id = $routeParams.id;
    $scope.conf = {
        thumbnails 	: 	true,
        inline		: 	false,
        bubbles		: 	true,
        imgBubbles 	: 	true,
        bgClose		: 	false
    };

    // inside your app controller
    $scope.images = [];

    // gallery methods
    $scope.methods = {};

    $scope.openGallery = function(){
        $scope.methods.open();
    };

// Similar to above function
    $scope.closeGallery = function(){
        $scope.methods.close();
    };

    $scope.nextImg = function(){
        $scope.methods.next();
    };

    $scope.prevImg = function(){
        $scope.methods.prev();
    };

    var Init = function () {
       ParaclinicalService.GetDetail($scope.id,function (err,result) {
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

            if (result.data.one_health_msg && result.data.one_health_msg.length > 0){
                $scope.paraclinical = result.data.one_health_msg[0];
            }

        })
    }

    Init();

    $scope.ReportView = function (service) {
        var reportURL = "";
        if (service.pac_result && service.pac_result.risData && service.pac_result.risData.reportUrl){
            reportURL =  service.pac_result.risData.reportUrl.url_mobile
        }else if (service.pac_result && service.pac_result.labData && service.pac_result.labData.reportUrl){
            reportURL =  service.pac_result.labData.reportUrl.url_mobile
        }
        // test set sv chính
        //reportURL = "https://mobile.onehealth.vn:3000/" + reportURL;
        if(reportURL != ""){
            reportURL = "/" + reportURL;
            ParaclinicalService.GetReport(reportURL,function (err,result) {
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

                if (result.data.one_health_msg && result.data.one_health_msg.url ){
                    var url = result.data.one_health_msg.url;
                    window.open(url, '_blank');
                }

            })
        }
    }

    $scope.ImageView = function (service) {

        for (var i =0;i < service.pac_result.risData.images.length;i++){
            var imageUrl = service.pac_result.risData.images[i].url_mobile;
            if(imageUrl != ""){
                imageUrl = "/" + imageUrl;
                ParaclinicalService.GetImage(imageUrl,function (err,result) {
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

                    if (result.data.one_health_msg && result.data.one_health_msg.url ){
                        var url = result.data.one_health_msg.url;
                        $scope.images.push({
                            id : (new Date()).getTime(),
                            url : url
                        })
                    }

                })
            }
        }
        // test set sv chính
        //reportURL = "https://mobile.onehealth.vn:3000/" + reportURL;

    }
})
