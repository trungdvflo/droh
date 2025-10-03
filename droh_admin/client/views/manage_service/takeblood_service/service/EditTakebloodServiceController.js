/**
 * Created by Admin on 5/9/2017.
 */
var TAKEBLOOD_SERVICE        = '/takeblood/setting/service';
var TAKEBLOOD_SERVICE_DETAIL = '/takeblood/setting/service/:id';
    
angular.module("myApp").controller("EditTakebloodServiceController", function ($scope, $rootScope, $http, commonService, $window, $location, $cookies, $timeout, imageService, ConfigService, HealthService, GroupHealthService, ProvinceService, DistrictService, $routeParams, $mdDialog) {
   $scope.id = $routeParams.id;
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
            key: "take_blood",
            value: "Lấy máu tại nhà"
        }
    ];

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
    ];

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

    $scope.init = function (){
        $scope.service = {
            title: "",
            price: 0,
            content: "",
            html: "",
            group: null,
            provider: {},
            area: "",
            categoryType: 'take_blood',
            services: [],
            originPrice : 0,
            only : 'all',
            payment_only:"all",
            show_type : 'all',
            diagnose : "",
            type: 1,
            area: "",
            status: 1
        }

        //Getlist Service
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
        })

        //Get detail
        if($scope.id && $scope.id != 'add'){
            $http({
                url : TAKEBLOOD_SERVICE_DETAIL.replace(":id", $scope.id),
                method : 'GET',
            }).then(suc =>{
                let data = commonService.Success(suc,true);
                if (!suc.data) 
                  return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

                if (!suc.data.result || suc.data.result =='false' )
                  return alert(suc.data.error.message);
                console.log("Info Result ==", suc.data); 

                var result = suc.data.one_health_msg
                if (result.service._id){
                    $scope.service = result.service
                }else{
                     $mdDialog.show ($mdDialog.alert()
                            .clickOutsideToClose(true)
                            .title('Thông báo')
                            .textContent('Bạn chưa đăng ký dịch vụ lấy máu. Vui lòng đăng ký mới')
                            .ariaLabel('Cảnh báo')
                            .ok('Đóng'));
                }

                if (result.banner._id){
                        var bannerImg = {
                            url: result.url_server + "/" +result.banner.url,
                            id: result.banner._id,
                            deletable: true
                        }
                        $scope.banner_img = [bannerImg];
                        console.log("$scope.banner_img", $scope.banner_img);
                }

                if (result.image._id){
                        var serviceImg = {
                            url: result.url_server + "/" +result.image.url,
                            id: result.image._id,
                            deletable: true
                        }
                        $scope.service_img = [serviceImg];
                        console.log("$scope.service_img", $scope.service_img);
                }
                
            })
        }
    }

    $scope.Save = function (evt){
        evt.preventDefault();
        console.log($scope.service_img);
        console.log($scope.banner_img);
         var divRevertContent = $('.editorcontent').htmlarea('html');
        if($scope.mainForm.$valid && $scope.service_img.length > 0 && $scope.banner_img.length > 0){
            $scope.service.content = divRevertContent;
            $scope.service.html = divRevertContent;
            console.log($scope.service);
            CreateAndEdit();
             
        }
    }

    function CreateAndEdit(){
        $http({
            url : TAKEBLOOD_SERVICE,
            method : 'POST',
            data : $scope.service
        }).then(suc =>{
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result || suc.data.result =='false' )
              return alert(suc.data.error.message);
            console.log("Result ==", suc.data); 

            var serivceId = suc.data.one_health_msg._id
            if ($scope.banner_img.length > 0){

                imageService.CreateImgBannerHealthService($scope.banner_img[0].url,serivceId,function (err,result) {
                    if(err){
                        console.log(err);
                        return
                    }
                })
            }

            if ($scope.service_img.length > 0){
                imageService.CreateImgHealthService($scope.service_img[0].url,serivceId,function (err,result) {
                    if(err){
                        console.log(err);
                        return
                    }
                })
            }

            $location.path("/takeblood_service");
            
        })
    }

    // ---------------------- IMAGE ----------------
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
    //----------------------------------------------

})





