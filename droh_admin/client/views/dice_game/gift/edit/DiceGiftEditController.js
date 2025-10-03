angular.module("myApp").controller("DiceGiftEditController", function (imageService, $scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root         = $localStorage.isRoot;
    $scope.id = $routeParams.id;
    $scope.format_date  = "DD/MM/YYYY";
    var DICE_GIFT_DETAIL   = "/dice-game/gift/:id";
    var SEARCH_PROMOTION = "/dice-game/gift/search-promotion";

    $scope.listStatus = [
        {
            key : true,
            value : "Hoạt động",
        },
        {
            key : false,
            value : "Ẩn",
        }
    ];

    $scope.listLevel = [
        {
             key: 'CHUOT_XAM',
            value: "Chuột xám",
        },
        {
            key: 'CHUOT_DONG',
            value: "Chuột đồng",
        },
        {
            key: 'CHUOT_BAC',
            value: "Chuột bạc",
        },
        {
            key: 'CHUOT_VANG',
            value: "Chuột vàng",
        },
        {
            key: 'CHUOT_KIM_CUONG',
            value: "Chuột kim cương",
        }
    ];

    $scope.listType = [{
            key: 'NORMAL',
            value: "Qùa tặng",
            
        },
        {
            key: 'PROMOTION',
            value: "Khuyến mãi",
        },
        {
            key: 'URBOX',
            value: "Phiếu quà tặng Urbox",
        }
    ]
    
    $scope.init = function(){
        //Start-End location  
        $scope.Detail();
    }

    $scope.Detail = function () {
        return $http({
            url: DICE_GIFT_DETAIL.replace(":id", $scope.id),
            params: {},
            method: "GET"
        }).then(suc => {
            var data = commonService.Success(suc);
            console.log("data ", data)

            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result || suc.data.result =='false' ){
                $scope.errorHandle = {
                    type: 'error',
                    message: suc.data.error.message
                }
                return $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent(suc.data.error.message)
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
            }

            $scope.gift         = data.gift;
            $scope.statusSelect = data.gift.active;
            $scope.typeSelect   = data.gift.type;
            $scope.levelSelect  = data.gift.level;
            $scope.selectedPromotion = data.promotion;
            if(data.image._id){
                var serviceImg = {
                    url: data.image.url,
                    id: data.image._id,
                    deletable: true
                }
                $scope.service_img = [serviceImg];
                console.log("$scope.service_img", $scope.service_img);
            }
        })

    }

    $scope.searchPromotion = function (text) {
        //alert(text);
        if (!$scope.typeSelect || $scope.typeSelect == ""){
            return $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent("Vui lòng chọn loại quà trước")
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
        }
        var params = {
            search: text,
            gift_type: $scope.typeSelect
        }

        return $http({
            url: SEARCH_PROMOTION,
            params: params,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            console.log("data ", data)
            return data;
        })

    }

    $scope.Edit = function(evt){
        evt.preventDefault();

        if ($scope.selectedPromotion == ""){
            return $scope.errorHandle = {
                type: 'error',
                message: 'Bạn chưa chọn khuyến mãi tương ứng'
            }
        }

        $scope.gift.active = $scope.statusSelect;
        $scope.gift.type   = $scope.typeSelect;
        $scope.gift.level  = $scope.levelSelect;
        $scope.gift.promotion  = $scope.selectedPromotion._id;

        $http({
            url : DICE_GIFT_DETAIL.replace(":id", $scope.id),
            method : 'PUT',
            data : $scope.gift
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (suc.data.result =='false' || !suc.data.result ){
                $scope.errorHandle = {
                    type: 'error',
                    message: suc.data.error.message
                }
                return alert(suc.data.error.message);
            }

             if ($scope.service_img.length > 0 && $scope.isEdit){
                imageService.CreateImgGift($scope.service_img[0].url,$scope.gift._id,function (err,result) {
                    if(err){
                        console.log(err);
                        return
                    }
                })
            }

            $scope.errorHandle = {
                type: 'success',
                message: 'Chỉnh sửa thành công'
            }
            return alert("Chỉnh sửa thành công");
        })
    }

     $scope.AddImage= function (event) {
        $timeout(function() {
            angular.element('#imgGift').trigger('click');
        }, 50);
    }

    var imgGiftChange=function(evt) {
        if (evt.currentTarget.files[0]){
            $scope.addNewService = true;
            var file=evt.currentTarget.files[0];
            console.log(file);
            var reader = new FileReader();
            $scope.service_img = [];
            $scope.isEdit = true;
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
    angular.element(document.querySelector('#imgGift')).on('change',imgGiftChange);
});
