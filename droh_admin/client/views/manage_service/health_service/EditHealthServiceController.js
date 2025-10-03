/**
 * Created by Admin on 5/9/2017.
 */
var FIND_SERVICE_CLS = "/services/v3/list";
var API_LIST_GROUP ='/api/user/groups';
var DISABLE_WARNING = "/healthService/disableWarning/:id"
angular.module("myApp").controller("EditHealthServiceController", function ($scope, $rootScope, $http, commonService, $window, $location, $cookies, $timeout, imageService, ConfigService, HealthService, GroupHealthService, ProvinceService, DistrictService, $routeParams, $mdDialog) {
    $scope.user = $cookies.get("user");
    $scope.id = $routeParams.id;
    $scope.myHtml = "<h2>Nhập mô tả dịch vụ!</h2>";
    $scope.addNewBanner = false;
    $scope.addNewService = false;
    $scope.serviceType = 1;
    $scope.areas = [];
    $scope.clickSubmit = false;
    $scope.listServiceSelected = [];
    $scope.servicesAutocomplete = [];
    $scope.serviceSelected = "";
    $rootScope.selectedPrice = 0
    $scope.paymentAllowSelect = 'all';
    $scope.listPaymentAllow = [
        {
            key : 'all',
            value : 'Trả trước và sau'
        },
        {
            key : 'prepay',
            value  : 'Chỉ trả trước'
        },
        {
            key : 'postpaid',
            value : 'Chỉ trả sau'
        }
    ]
    $scope.groups = [
        {
            _id : "",
            name: "Chọn nhóm người dùng",
        }
    ]
    $scope.listApply = [
        {
            key : 'all',
            value : 'Tất cả'
        },
        {
            key : 'male',
            value : 'Chỉ dành cho nam'
        },
        {
            key : 'female',
            value : 'Chỉ dành cho nữ'
        },
        {
            key : 'child',
            value : 'Chỉ dành cho trẻ em'
        }
    ]
    $scope.showTypes = [
        {
            key : 'Tất cả',
            value : 'all'
        },
        {
            key : "Số điện thoại",
            value : "phone_list"
        },
        {
            key : "Nhóm người dùng",
            value : "group_user"
        },
        {
            key : "Chỉ hiển thị trên web",
            value : "web"
        }
    ]
    $scope.phones = [];
    $scope.groupApplyOnly = 'all';
    $scope.froalaOptions = {
        height: 300,
        htmlAllowedAttrs: ['accept', 'accept-charset', 'accesskey', 'action',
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


    $scope.sources = [
        {
            label : "Hồng Đức",
            value : 'hong_duc'
        },
        {
            label : "DrKhoa",
            value : 'drkhoa'
        }
    ]


    $scope.listCategoryType = [
        {
            key : "normal",
            value : "Dịch vụ thường"
        },
        {
            key : 'examination',
            value : "Gói dịch vụ"
        },
        {
            key : 'out_hospital',
            value : "Ngoại viện"
        }
    ]
    var options = {}
    // inside your app controller
    $scope.banner_img = [];
    $scope.service_img = [];

    $scope.conf = {
        thumbnails: true,
        inline: false,
        bubbles: true,
        imgBubbles: true,
        bgClose: false
    };

    // gallery methods
    $scope.methodBanner = {};
    $scope.methods = {};

    // so you will bind openGallery method to a button on page
    // to open this gallery like ng-click="openGallery();"
    $scope.openGallery = function () {
        $scope.methodBanner.open();
    };

    /*
    $rootScope.textAngularTools = {};
    $rootScope.textAngularTools.colourRed = {
        display: '<button><i class="glyphicon glyphicon-cog" aria-hidden="true"></i></button>',
        action: function(){
            //this.$parent.wrapSelection('formatBlock', '<span style="color: red">');
                    console.log('sssssssssssssssssssss');
        },
        activeState: function(){return true;} //If this returns true then the ta-toolbar-button-active-class will be applied to the button.
    };
    */


    $scope.openGa = function () {
        imageService.openGallery();
    }

    // Similar to above function
    $scope.closeGallery = function () {
        $scope.methodBanner.close();
    };

    $scope.nextImg = function () {
        $scope.methodBanner.next();
    };

    $scope.prevImg = function () {
        $scope.methodBanner.prev();
    };

    $scope.delete = function (img, cb) {
        cb();
    }


    $scope.AddImageBanner = function (event) {
        $timeout(function () {
            angular.element('#imgBanner').trigger('click');
        }, 50);
    }

    $scope.AddImageService = function (event) {
        $timeout(function () {
            angular.element('#imgService').trigger('click');
        }, 50);
    }

    var imgBannerChange = function (evt) {
        if (evt.currentTarget.files[0]) {
            $scope.addNewBanner = true;
            var file = evt.currentTarget.files[0];
            console.log(file);
            var reader = new FileReader();
            $scope.banner_img = [];
            reader.onload = function (evt) {
                try {
                    $scope.$apply(function ($scope) {
                        var id = Math.floor(Math.random() * 9999999999) + 1;
                        var imgBase64 = {
                            id: id,
                            url: evt.target.result,
                            deletable: true
                        }
                        $scope.banner_img.push(imgBase64)
                        console.log($scope.banner_img);
                    });
                } catch (ex) {

                }

            };
            reader.readAsDataURL(file);
        }
    };
    angular.element(document.querySelector('#imgBanner')).on('change', imgBannerChange);

    var imgServiceChange = function (evt) {
        if (evt.currentTarget.files[0]) {
            $scope.addNewService = true;
            var file = evt.currentTarget.files[0];
            console.log(file);
            var reader = new FileReader();
            $scope.service_img = []
            reader.onload = function (evt) {
                try {
                    $scope.$apply(function ($scope) {
                        var id = Math.floor(Math.random() * 9999999999) + 1;
                        var imgBase64 = {
                            id: id,
                            url: evt.target.result,
                            deletable: true
                        }
                        $scope.service_img.push(imgBase64)
                        console.log($scope.service_img);
                    });
                } catch (ex) {

                }

            };
            reader.readAsDataURL(file);
        }
    };
    angular.element(document.querySelector('#imgService')).on('change', imgServiceChange);

    var updateServiceCLS = function (keywords) {
        $scope.servicesCLS = []
        keywords = keywords || '';
        $http({
            method: "GET",
            params: {
                search: keywords,
                limit: 100,
                page: 1
            },
            url: FIND_SERVICE_CLS
        }).then(function (result) {
            if (result.data && result.data.result == "true") {
                if (result.data.one_health_msg.length > 0) {
                    result.data.one_health_msg.forEach(item => {
                        $scope.servicesAutocomplete.push(item.vi_name + "-" + item.service_id)
                    });
                }

            }
        })
    }

    $scope.updateServiceCLS = updateServiceCLS;

    $scope.addService = function () {
        if ($scope.serviceSelected && $scope.serviceSelected != "") {
            $scope.listServiceSelected.push($scope.serviceSelected)
            $scope.serviceSelected = "";
        }

        console.log(GetListServiceId())
    }

    var Init = function () {
        LoadGroup() 
        $scope.examinationServices = [];
        $scope.updateServiceCLS("");
        GroupHealthService.GetList(function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }

            $scope.listGroupService = result.data.one_health_msg;
            // Load Health Service
            HealthService.FindByID($scope.id, function (err, result) {
                if (err || !result.data || !result.data.result || result.data.result == "false") {
                    $mdDialog.show($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if (err) {
                        console.log(err);
                    }
                    return;
                }

                if (result.data.one_health_msg) {
                    $scope.healthService = result.data.one_health_msg[0];
                    $scope.content = $scope.healthService.html;
                    $rootScope.selectedPrice = $scope.healthService.price;
                    $scope.groupServiceSelected = $scope.healthService.group._id;
                    $scope.serviceType = $scope.healthService.type;
                    $scope.servicePriceOrigin = $scope.healthService.originPrice || 0;
                    $scope.statusSelected = $scope.healthService.status;
                    $scope.phones = $scope.healthService.phones || [];
                    $scope.selectShowType = $scope.healthService.show_type || 'all';
                    $scope.categoryTypeSelected = result.data.one_health_msg[0].categoryType;
                    $scope.paymentAllowSelect = result.data.one_health_msg[0].payment_only || 'all';
                    $scope.groupApplyOnly = result.data.one_health_msg[0].only || 'all'
                    if ($scope.categoryTypeSelected == "examination" || $scope.categoryTypeSelected == "out_hospital") 
                        $scope.examinationServices = result.data.one_health_msg[0].services;
                    $scope.inputDiagnose = result.data.one_health_msg[0].diagnose;
                    $scope.isHisServicePack = result.data.one_health_msg[0].his_service_pack;
                    $scope.hisServicePackCode = result.data.one_health_msg[0].his_service_pack_code;
                    $scope.selectedGroup = result.data.one_health_msg[0].group_user;
                    var banner = $scope.healthService.banner;

                    if ($scope.healthService.source)
                        $scope.selectedSource =  $scope.healthService.source
                    var id = '';
                    if (banner) {
                        id = banner._id || '';
                        banner = banner.url || '';
                    }

                    var bannerImg = {
                        url: banner || '',
                        id: id,
                        deletable: true
                    }
                    $scope.banner_img = [bannerImg];

                    var myImg = $scope.healthService.service_img;
                    var url = '';
                    id = '';
                    if (myImg) {
                        url = myImg.url || '';
                        id = myImg._id || '';
                    }
                    var serviceImg = {
                        url: url,
                        id: id,
                        deletable: true
                    }
                    $scope.service_img = [serviceImg];

                    var services = result.data.one_health_msg[0].services;
                    if (services.length > 0) {
                        services.forEach(function (item) {
                            $scope.listServiceSelected.push(item.vi_name + "-" + item.service_id)
                        })
                    }
                }


            })
        })


    }

    Init();

    $scope.Preview = function () {
        var divRevertContent = $('.editorcontent').val();
        var url = "/createPreviewHtml";

        var data = {
            content: divRevertContent
        }

        commonService.sendDataWithPermission('manage_service.health_service.update', data, url, 'POST', function () {
            $timeout(function () {
                // Check if popup blocker is enabled by verifying the height of the new poup
                $window.open("/previewHtml", "_blank")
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

    function GetListServiceId() {
        var list = $scope.listServiceSelected;
        console.log("service ", $scope.listServiceSelected);
        var listReturn = [];
        list.forEach(function (item) {
            var arrInfo = item.split("-");
            if (arrInfo.length > 1) {
                listReturn.push(parseInt(arrInfo[1]));
            }
        })
        return listReturn;
    }

    function error(msg) {
        $mdDialog.show($mdDialog.alert()
            .clickOutsideToClose(true)
            .title('Lỗi')
            .textContent(msg)
            .ariaLabel('Lỗi')
            .ok('Đóng'));
    }

    $scope.Save = function (evt) {
        evt.preventDefault();
        $scope.clickSubmit = true;
        var divRevertContent = $('.editorcontent').htmlarea('html');
        //var content = $('.editorcontent').htmlarea('html');
        //return console.log(content);
        if ($scope.mainForm.$valid && $scope.service_img.length > 0 && $scope.banner_img.length > 0 && $scope.groupServiceSelected && $scope.groupServiceSelected != "") {
            //if($scope.service_img.length > 0 && $scope.banner_img.length > 0 && $scope.groupServiceSelected && $scope.groupServiceSelected != ""){
            var updateHealthService = {
                title: $scope.healthService.title,
                price: $scope.selectedPrice,
                content: divRevertContent,
                html: divRevertContent,
                group: $scope.groupServiceSelected,
                provider: {},
                area: $scope.healthService.area,
                categoryType: $scope.categoryTypeSelected || 'normal',
                services: $scope.categoryTypeSelected == 'examination' || $scope.categoryTypeSelected == 'out_hospital' ? $scope.examinationServices : [],
                originPrice : $scope.servicePriceOrigin || 0,
                only : $scope.groupApplyOnly ? $scope.groupApplyOnly : 'all',
                show_type : $scope.selectShowType || 'all',
                diagnose : $scope.inputDiagnose || "",
                source : $scope.selectedSource
            }

            if (updateHealthService.show_type == 'phone_list')
                updateHealthService.phones = $scope.phones

            if (($scope.categoryTypeSelected == 'examination' || $scope.categoryTypeSelected == 'out_hospital') 
                && (!$scope.examinationServices || $scope.examinationServices.length == 0)) {
                return error("Bạn phải chọn ít nhất một dịch vụ cận lâm sàn")
            }

            if ($scope.serviceType) {
                updateHealthService.type = parseInt($scope.serviceType)
            }

            if ($scope.healthService.provider.name) {
                updateHealthService.provider.name = $scope.healthService.provider.name;
            }

            if ($scope.healthService.provider.address) {
                updateHealthService.provider.address = $scope.healthService.provider.address;
            }

            if (!$scope.statusSelected || $scope.statusSelected == "") {
                updateHealthService.status = -1;
            } else {
                updateHealthService.status = $scope.statusSelected;
            }

            updateHealthService.areas = $scope.areas;

            if(!$scope.isHisServicePack)
                $scope.isHisServicePack = false;
                updateHealthService.his_service_pack = $scope.isHisServicePack;
            if ($scope.isHisServicePack){
                updateHealthService.his_service_pack_code = $scope.hisServicePackCode;
            }

            if ($scope.selectedGroup && $scope.selectedGroup != ""){
                updateHealthService.group_user = $scope.selectedGroup
            }

            updateHealthService.payment_only = $scope.paymentAllowSelect ? $scope.paymentAllowSelect : 'all';
            console.error(" updateHealthService == ", updateHealthService);
            HealthService.UpdateByID($scope.id, updateHealthService, function (err, result) {
                if (err || !result.data || !result.data.result || result.data.result == "false") {
                    $mdDialog.show($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if (err) {
                        console.log(err);
                    }
                    return;
                }

                var serivceId = result.data.one_health_msg._id
                if ($scope.banner_img.length > 0 && $scope.addNewBanner) {
                    imageService.CreateImgBannerHealthService($scope.banner_img[0].url, serivceId, function (err, result) {
                        if (err) {
                            console.log(err);
                            return
                        }
                    })
                }

                if ($scope.service_img.length > 0 && $scope.addNewService) {
                    imageService.CreateImgHealthService($scope.service_img[0].url, serivceId, function (err, result) {
                        if (err) {
                            console.log(err);
                            return
                        }
                    })
                }

                $location.path("/health_service");
            })
        } else {
            $mdDialog.show($mdDialog.alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                .ariaLabel('Cảnh báo')
                .ok('Đóng'));
        }
    }

    $scope.CategoryChange = function () {
        if($scope.categoryTypeSelected =='examination' || $scope.categoryTypeSelected == "out_hospital")
            $scope.openAddService()
    }

    //popup
    $scope.openAddService = function () {
        console.log("$scope.healthService ", $scope.healthService)
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/manage_service/health_service/popup_add_service.html',
            locals: {
                data: {
                    selectedServices: $scope.examinationServices,
                    selectedSource: $scope.selectedSource
                }
            },
            controller: function ($scope, $rootScope, locals, $localStorage, $http) {
                $scope.servicesCLS = [];
                $scope.edit = {};
                $scope.limit = 4;
                $scope.close = function (e) {
                    $scope.selectedServices = locals.data.selectedServices || [];
                    $mdDialog.hide()
                };

                $scope.FindService = function () {
                    var text = $scope.serviceFind;
                    $scope.GetService(text, 1);
                }

                $scope.init = function () {
                    $scope.checkPrimary = {};
                    $scope.searchServices = [];
                    $scope.selectedServices = locals.data.selectedServices || [];
                }

                $scope.GetService = function (text, page) {
                    page = page || 1;
                    $http({
                        url: FIND_SERVICE_CLS,
                        method: "GET",
                        params: {
                            search: text || '',
                            limit: $scope.limit,
                            page: page,
                            source: locals.data.selectedSource
                        }
                    }).then(success => {
                        var data = success.data;
                        if (data.result && data.result == "true") {
                            $scope.searchServices = data.one_health_msg.list;
                            CallPage(data.one_health_msg.count, $scope.limit);
                        }
                    })
                }

                $scope.Search = function (evt, page) {
                    if (evt)
                        evt.preventDefault()
                    $scope.current_page = page
                    var text = $scope.serviceFind;
                    $scope.GetService(text, page);
                }

                function CallPage(total, limit) {
                    $scope.total_page = Math.round(total / limit);
                    $scope.paging = commonService.pagination($scope.total_page, limit, 2, $scope.current_page || 1)
                    //console.log($scope.paging);
                }

                $scope.AddService = function (item) {
                    var exist = false;
                    var selectedSevices  = $scope.selectedServices;
                    selectedSevices.forEach(service => {
                        if (item.service_id == service.service_id)
                            exist = true;
                    })

                    //alert(exist)
                    if (!exist) {
                        item.type = 'option';
                        $scope.selectedServices.push(item)
                        $scope.searchServices.splice($scope.searchServices.indexOf(item), 1);
                    } else {
                        alert("Cận lâm sàn đã tồn tại")
                    }
                }

                $scope.DropSelectedService = function (item) {
                    $scope.selectedServices.splice($scope.selectedServices.indexOf(item), 1);
                }

                $scope.EditSelectedService = function (item) {
                    $scope.edit[item.service_id] = false;
                }

                $scope.Checked=function (item){
                    if(item.type == "primary"){
                        $scope.checkPrimary[item.service_id] = 'primary'
                        return true;
                    }

                    $scope.checkPrimary[item.service_id] = 'option'
                    return false
                }
                

                $scope.CheckTypeChange = function (item, selfModel) {
                    // Valid 
                    //alert(selfModel)
                    //alert(CheckPrimaryService(selfModel))
                    if (CheckPrimaryService(selfModel))
                        item.type = selfModel;
                    else{
                        alert("Chỉ có thể có một dịch vụ chính");
                        item.type = "option"
                    }
                }

                function CheckPrimaryService(type) {
                    if (type == "primary") {
                        var selectedServices = $scope.selectedServices;
                        var hasPrimary = false;
                        selectedServices.forEach(service => {
                            if (service.type == "primary")
                                hasPrimary = true;
                        })
                        if (hasPrimary)
                            return false;
                    }

                    return true;
                }

                $scope.SaveService = function () {
                    console.log($scope.selectedServices)
                    var selectedServices = $scope.selectedServices;
                    var totalPrice = 0;
                    selectedServices.forEach(service => {
                        totalPrice += service.normal_price;
                    })
                    $scope.$parent.examinationServices = $scope.selectedServices
                    $rootScope.selectedPrice = totalPrice;
                    $mdDialog.hide()
                }
            }
        });
        mdModal.finally(function () {

        })
    };

    $scope.addPhone = function(){
        if($scope.inputPhone && $scope.inputPhone.trim() != '' &&  $scope.phones.indexOf($scope.inputPhone) == -1){
            $scope.phones.push($scope.inputPhone)
            $scope.inputPhone = ""
        }
    }

    $scope.chooseFile = function () {
        $('input[type=file]').click();
    };

    $scope.importFile = function (result) {
        if (result) {
            console.log("result import === ", result);
            if (result.data) {
                result.data.map(function (item) {
                    if (item['phone']){
                        if (item['phone'].indexOf('+84') > -1 && item['phone'].indexOf('+84') < 3)
                            item['phone'] = item['phone'].replace('+84','0')
                        if (item['phone'][0] !== '0')
                            item['phone'] = '0' + item['phone']

                        if ($scope.phones.indexOf(item['phone']) == -1)
                            $scope.phones.push(item['phone'])
                    }
                });
            }
        }
    };

    $scope.CheckPrice =function(){
        if ($scope.categoryTypeSelected == 'examination'){}
        var totalPrice = 0;
        selectedServices= $scope.examinationServices 
        selectedServices.forEach(service =>{
            totalPrice += service.normal_price;
        })
        if ($scope.servicePrice < totalPrice){
            alert('Giá thanh toán không được nhỏ hơn giá gốc')
            $scope.servicePrice = totalPrice;
        }
    }

    $scope.DisableWarning = function(){
        $http({
            url : DISABLE_WARNING.replace(':id', $scope.id),
            method :'PUT',
            body : { one_health_msg : {} }
        }).then(suc =>{
            Init()
        })
    }

    function LoadGroup (){
        var params = {
            active : true
        }
        $scope.groups = [
            {
                _id : "",
                name : "Chọn nhóm người dùng"
            }
        ]
        $http({
            url : commonService.PREFIX_SERVER_URL + API_LIST_GROUP,
            method : 'GET',
            params : params
        }).then(suc =>{
            if (suc && suc.data && suc.data.result == 'true'){
                if (suc.data.one_health_msg.result){
                    suc.data.one_health_msg.result.forEach(item =>{
                        $scope.groups.push({
                            _id : item._id,
                            name : item.name
                        })
                    })
                }
  
            }
        })
    }
})