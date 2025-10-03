angular.module("myApp").controller("DiceGiftController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root = $localStorage.isRoot;
    $scope.current_page = 1;
    $scope.limit = commonService.perpage;
    $scope.format_date = "DD/MM/YYYY";
    var GET_LIST_GIFT = "/dice-game/gift";
    $scope.report = {
      count : 0,
      origin : 0,
      discount : 0,
      total : 0,
      cash_basic : 0
    }
    $scope.list_status = [
        {
            value : "Hoạt động",
            key : true
        },
        {
            value : "Ẩn",
            key : false
        },
        {
            value : "Tất cả",
            key : ""
        }
    ]

    $scope.list_level = [
        {
            value: "Chuột xám",
            key: 'CHUOT_XAM'
        },
        {
            value: "Chuột đồng",
            key: 'CHUOT_DONG'
        },
        {
            value: "Chuột bạc",
            key: 'CHUOT_BAC'
        },
        {
            value: "Chuột vàng",
            key: 'CHUOT_VANG'
        },
        {
            value: "Chuột kim cương",
            key: 'CHUOT_KIM_CUONG'
        },
        {
            value : "Tất cả",
            key : ""
        }
    ];

    $scope.list_type = [{
            value: "Qùa tặng",
            key: 'NORMAL'
        },
        {
            value: "Khuyến mãi",
            key: 'PROMOTION'
        },
        {
            value: "Phiếu quà tặng Urbox",
            key: 'URBOX'
        },
        {
            value : "Tất cả",
            key : ""
        }
    ]
    $scope.init = function(){
        $scope.type   = "";
        $scope.status = "";
        $scope.level  = "";
        $scope.Search(null,1, true);
    }
    
    $scope.Search = function(evt ,page , getReport = false){
        var params = {
            limit: $scope.limit,
            page: page || 1,
        }
        if ($scope.type && $scope.type != "") params.type = $scope.type;
        if ($scope.level && $scope.level != "") params.level = $scope.level;
        if ($scope.hasOwnProperty('status')) params.status = $scope.status;

        $http({
            url : GET_LIST_GIFT,
            method : 'GET',
            params : params
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)

            if (data && data.list){
                $scope.list = data.list || [];
                $scope.count = data.count || 0;
                CallPage($scope.count, $scope.limit)
            }
          
        });
    }

    $scope.Edit = function (item) {
        $location.path("/dice-gift-edit/"+ item._id);
    }

    function CallPage(total, limit) {
        console.log("total ===", total);
        console.log("limit ===", limit);
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }

})
