/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("HealthServiceDetailController",function ($scope,$http,commonService,$window,$location,$cookies,$timeout,imageService,ConfigService,HealthService,GroupHealthService,ProvinceService,DistrictService,$routeParams,$mdDialog) {
    $scope.user = $cookies.get("user");
    $scope.id = $routeParams.id;
    $scope.myHtml = "<h2>Nhập mô tả dịch vụ!</h2>";
    $scope.addNewBanner = false;
    $scope.addNewService = false;
    $scope.serviceType = 1;
    $scope.areas = [];
    $scope.clickSubmit = false;
    $scope.froalaOptions = {
        height: 300,
        htmlAllowedAttrs : ['accept', 'accept-charset', 'accesskey', 'action',
            'align', 'alt', 'async', 'autocomplete', 'autofocus', 'autoplay',
            'autosave', 'background', 'bgcolor', 'border', 'charset', 'cellpadding',
            'cellspacing', 'checked', 'cite', 'class', 'color', 'cols', 'colspan',
            'content', 'contenteditable', 'contextmenu', 'controls', 'coords',
            'data', 'data-.*', 'datetime', 'default', 'defer', 'dir', 'dirname',
            'disabled', 'download', 'draggable', 'dropzone', 'enctype', 'for', 'form',
            'formaction', 'headers', 'height', 'hidden', 'high', 'href', 'hreflang',
            'http-equiv', 'icon', 'id', 'ismap', 'itemprop', 'keytype', 'kind', 'label',
            'lang', 'language', 'list', 'loop', 'low', 'max', 'maxlength', 'media', 'method',
            'min', 'multiple', 'name', 'novalidate', 'open', 'optimum', 'pattern', 'ping',
            'placeholder', 'poster', 'preload', 'pubdate', 'radiogroup', 'readonly', 'rel',
            'required', 'reversed', 'rows', 'rowspan', 'sandbox', 'scope', 'scoped', 'scrolling',
            'seamless', 'selected', 'shape', 'size', 'sizes', 'span', 'src', 'srcdoc', 'srclang',
            'srcset', 'start', 'step', 'summary', 'spellcheck', 'style', 'tabindex', 'target', 'title',
            'type', 'translate', 'usemap', 'value', 'valign', 'width', 'wrap']
    }
    var options = {}
    // inside your app controller
    $scope.banner_img = [];
    $scope.service_img = [];

    $scope.conf = {
        thumbnails 	: 	true,
        inline		: 	false,
        bubbles		: 	true,
        imgBubbles 	: 	true,
        bgClose		: 	false
    };

    // gallery methods
    $scope.methodBanner = {};
    $scope.methods = {};

// so you will bind openGallery method to a button on page
// to open this gallery like ng-click="openGallery();"
    $scope.openGallery = function(){
        $scope.methodBanner.open();
    };

// Similar to above function
    $scope.closeGallery = function(){
        $scope.methodBanner.close();
    };

    $scope.nextImg = function(){
        $scope.methodBanner.next();
    };

    $scope.prevImg = function(){
        $scope.methodBanner.prev();
    };




    $scope.AddImageBanner = function (event) {
        $timeout(function() {
            angular.element('#imgBanner').trigger('click');
        }, 50);
    }

    $scope.AddImageService= function (event) {
        $timeout(function() {
            angular.element('#imgService').trigger('click');
        }, 50);
    }

    var imgBannerChange=function(evt) {
        if (evt.currentTarget.files[0]){
            $scope.addNewBanner = true;
            var file=evt.currentTarget.files[0];
            console.log(file);
            var reader = new FileReader();
            $scope.banner_img = [];
            reader.onload = function (evt) {
                try{
                    $scope.$apply(function($scope){
                        var id = Math.floor(Math.random() * 9999999999) + 1;
                        var imgBase64 ={
                            id : id,
                            url : evt.target.result,
                            deletable : true
                        }
                        $scope.banner_img.push(imgBase64)
                        console.log($scope.banner_img);
                    });
                }catch (ex){

                }

            };
            reader.readAsDataURL(file);
        }
    };
    angular.element(document.querySelector('#imgBanner')).on('change',imgBannerChange);

    var imgServiceChange=function(evt) {
        if (evt.currentTarget.files[0]){
            $scope.addNewService = true;
            var file=evt.currentTarget.files[0];
            console.log(file);
            var reader = new FileReader();
            $scope.service_img = []
            reader.onload = function (evt) {
                try{
                    $scope.$apply(function($scope){
                        var id = Math.floor(Math.random() * 9999999999) + 1;
                        var imgBase64 ={
                            id : id,
                            url : evt.target.result,
                            deletable : true
                        }
                        $scope.service_img.push(imgBase64)
                        console.log($scope.service_img);
                    });
                }catch (ex){

                }

            };
            reader.readAsDataURL(file);
        }
    };
    angular.element(document.querySelector('#imgService')).on('change',imgServiceChange);

    var Init = function () {
        GroupHealthService.GetList(function (err,result) {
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

            $scope.listGroupService = result.data.one_health_msg;
            // Load Health Service
            HealthService.FindByID($scope.id,function (err,result) {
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

                if (result.data.one_health_msg){
                    $scope.healthService = result.data.one_health_msg[0];
                    $scope.groupServiceSelected =  $scope.healthService.group._id;
                    $scope.serviceType =  $scope.healthService.type;
                    $scope.statusSelected =  $scope.healthService.status;
                    $scope.content = $scope.healthService.html;
                    var bannerImg = {
                        url : $scope.healthService.banner.url,
                        id : $scope.healthService.banner._id,
                        deletable : true
                    }
                    $scope.banner_img = [bannerImg];
                    var serviceImg = {
                        url : $scope.healthService.service_img.url,
                        id : $scope.healthService.service_img._id,
                        deletable : true
                    }
                    $scope.service_img = [serviceImg];
                }

            })
        })


    }

    Init();

    $scope.Preview = function () {
        var divRevertContent = angular.element('#divRevertContent');
        var url  = "/createPreviewHtml";

        var data = {
            content : divRevertContent.html()
        }
        
        commonService.sendDataWithPermission('manage_service.health_service.detail', data, url, 'POST', function(){
            $timeout(function() {
                // Check if popup blocker is enabled by verifying the height of the new poup
                $window.open("/previewHtml","_blank")
            }, 1000);
        });
    }

    $scope.LeaveEditor = function () {
        /*    var divRevertContent = angular.element('#divRevertContent');
         divRevertContent.html("")
         var divBindHml = angular.element('<div id="divContent" ta-bind="text" ng-model="content" ta-readonly="disabled"></div>');
         divRevertContent.append(divBindHml);
         $compile(divBindHml)($scope);*/
    }

});
