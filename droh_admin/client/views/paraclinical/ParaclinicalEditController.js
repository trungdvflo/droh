/**
 * Created by Admin on 6/30/2017.
 */
var UPDATE_PARACLINICAL = "/paraclinical/v1/:id"
angular.module("myApp").controller("ParaclinicalEditControler", function ($scope, $http, $location, $routeParams, ParaclinicalService, $cookies, $mdDialog, $rootScope) {
    $scope.id = $routeParams.id;
    $scope.conf = {
        thumbnails: true,
        inline: false,
        bubbles: true,
        imgBubbles: true,
        bgClose: false
    };
    $scope.test = {}

    // inside your app controller
    $scope.images = [];

    // gallery methods
    $scope.methods = {};

    $scope.openGallery = function () {
        $scope.methods.open();
    };

    // Similar to above function
    $scope.closeGallery = function () {
        $scope.methods.close();
    };

    $scope.nextImg = function () {
        $scope.methods.next();
    };

    $scope.prevImg = function () {
        $scope.methods.prev();
    };

    var Init = function () {
        ParaclinicalService.GetDetail($scope.id, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg && result.data.one_health_msg.length > 0) {
                $scope.paraclinical = result.data.one_health_msg[0];
                if ($scope.paraclinical.conclusion)
                    $scope.conclusion = $scope.paraclinical.conclusion;
                if($scope.paraclinical.description)
                    $scope.description = $scope.paraclinical.description;
            }

        })
    }

    Init();

    $scope.ReportView = function (service) {
        var reportURL = "";
        if (service.pac_result && service.pac_result.risData && service.pac_result.risData.reportUrl) {
            reportURL = service.pac_result.risData.reportUrl.url_mobile
        } else if (service.pac_result && service.pac_result.labData && service.pac_result.labData.reportUrl) {
            reportURL = service.pac_result.labData.reportUrl.url_mobile
        }
        // test set sv chính
        //reportURL = "https://mobile.onehealth.vn:3000/" + reportURL;
        if (reportURL != "") {
            reportURL = "/" + reportURL;
            ParaclinicalService.GetReport(reportURL, function (err, result) {
                if (err || !result.data || !result.data.result || result.data.result == "false") {
                    $mdDialog.show($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if (err) {
                        console.log(err);
                    }
                    return;
                }

                if (result.data.one_health_msg && result.data.one_health_msg.url) {
                    var url = result.data.one_health_msg.url;
                    window.open(url, '_blank');
                }

            })
        }
    }

    $scope.ImageView = function (service) {
        if ($scope.images.length = service.pac_result.risData.images.length)
            $scope.images = []
        for (var i = 0; i < service.pac_result.risData.images.length; i++) {
            var imageUrl = service.pac_result.risData.images[i].url_mobile;
            if (imageUrl != "") {
                imageUrl = "/" + imageUrl;
                ParaclinicalService.GetImage(imageUrl, function (err, result) {
                    if (err || !result.data || !result.data.result || result.data.result == "false") {
                        $mdDialog.show($mdDialog.alert()
                            .clickOutsideToClose(true)
                            .title('Thông báo')
                            .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                            .ariaLabel('Cảnh báo')
                            .ok('Đóng'));
                        if (err) {
                            console.log(err);
                        }
                        return;
                    }

                    if (result.data.one_health_msg && result.data.one_health_msg.url) {
                        var url = result.data.one_health_msg.url;

                        function PushImage(url) {
                            url = url;
                            $scope.images.push({
                                id: (new Date()).getTime() + Math.floor((Math.random() * 10000) + 1),
                                url: url + "&" + (new Date()).getTime()
                            })

                            console.log($scope.images)
                        }
                        //setTimeout(PushImage,200,url)

                        PushImage(url);

                    }

                })
            }
        }
        // test set sv chính
        //reportURL = "https://mobile.onehealth.vn:3000/" + reportURL;

    }

    $scope.Warning = function (sendPatient) {
        if (sendPatient) {
            $scope.sendPatient = sendPatient;
            alert("Kết quả sẽ được gữi đến bệnh nhân sau khi save.")
        }
    }

    $scope.Save = function (paraclinical) {
        var dataUpdate = {
            one_health_msg: {}
        }
        var url = UPDATE_PARACLINICAL.replace(":id", paraclinical._id)

        if ($scope.conclusion)
            dataUpdate.one_health_msg.conclusion = $scope.conclusion;
        if ($scope.description)
            dataUpdate.one_health_msg.description = $scope.description;
        if ($scope.sendPatient || (paraclinical.send_patient && paraclinical.resend_edit_data)) {
            $scope.sendPatient = true;
            dataUpdate.one_health_msg.send_patient =  $scope.sendPatient,
            $http({
                url: url,
                method: 'PUT',
                data: dataUpdate
            }).then(success => {
                Init()
                $scope.mesSuccess = "Cập nhât thành công";
            })
        } else {
            $http({
                url: url,
                method: 'PUT',
                data: dataUpdate
            }).then(success => {
                Init()
                $scope.mesSuccess = "Cập nhât thành công";
            })
        }
    }

    $scope.addConclusion = function () {
        var mdModel = $mdDialog.show({
            templateUrl: '/client/views/paraclinical/popup_add_conclusion.html',
            locals: {
                conclusion: $scope.conclusion,
                description: $scope.description
            },
            controller: function ($rootScope, $scope, locals, $http) {
                $rootScope.conclusion = $scope.conclusionDetail = locals.conclusion;
                $rootScope.description = $scope.descriptionDetail = locals.description;
                $scope.close = function (e) {
                    $mdDialog.hide()
                };

                $scope.saveConclusion = function () {
                    $rootScope.description = $scope.descriptionDetail
                    $rootScope.conclusion = $scope.conclusionDetail
                    $scope.close();
                }
            }
        })

        mdModel.finally(function () {
            $scope.description = $rootScope.description;
            $scope.conclusion = $rootScope.conclusion;
            $rootScope.description = null;
            $rootScope.conclusion = null;

        })
    }
})
