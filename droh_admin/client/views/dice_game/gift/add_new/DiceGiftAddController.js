angular.module("myApp").controller("DiceGiftAddController", function (imageService, $scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root         = $localStorage.isRoot;
    $scope.format_date  = "DD/MM/YYYY";
    var DICE_GIFT_ADD   = "/dice-game/gift";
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
    }

    $scope.searchPromotion = function (text) {
        console.log("$scope.typeSelect", $scope.typeSelect);
        if (!$scope.typeSelect || $scope.typeSelect == ""){
            return $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent("Vui lòng chọn loại quà trước")
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
        }
        //alert(text);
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

    $scope.Add = function(evt){
        evt.preventDefault();
        if ($scope.statusSelect !== true && $scope.statusSelect !== false){
            return $scope.errorHandle = {
                type: 'error',
                message: 'Bạn chưa chọn trạng thái'
            }
        }

        if ($scope.typeSelect == ""){
            return $scope.errorHandle = {
                type: 'error',
                message: 'Bạn chưa chọn loại quà'
            }
        }

        if ($scope.levelSelect == ""){
            return $scope.errorHandle = {
                type: 'error',
                message: 'Bạn chưa chọn cấp độ'
            }
        }

        if ($scope.selectedPromotion == ""){
            return $scope.errorHandle = {
                type: 'error',
                message: 'Bạn chưa chọn khuyến mãi tương ứng'
            }
        }

        if($scope.service_img.length ==0){
            return $scope.errorHandle = {
                type: 'error',
                message: 'Bạn chưa chọn hình ảnh'
            }
        }

        $scope.gift.active = $scope.statusSelect;
        $scope.gift.type   = $scope.typeSelect;
        $scope.gift.level  = $scope.levelSelect;
        $scope.gift.promotion  = $scope.selectedPromotion._id;
        console.log("SGIFT ====", $scope.gift);

        $http({
            url : DICE_GIFT_ADD,
            method : 'POST',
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

            if ($scope.service_img.length > 0){
                imageService.CreateImgGift($scope.service_img[0].url, suc.data.one_health_msg._id,function (err,result) {
                    if(err){
                        console.log(err);
                        return
                    }
                })
            }

            $scope.errorHandle = {
                type: 'success',
                message: 'Tạo mới thành công'
            }
            alert("Tạo mới thành công");
            $location.path("/dice-gift");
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
    angular.element(document.querySelector('#imgGift')).on('change',imgGiftChange);
});
