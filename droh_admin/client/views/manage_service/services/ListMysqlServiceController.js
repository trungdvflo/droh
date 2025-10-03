angular.module("myApp").controller("ListMysqlServiceController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root = $localStorage.isRoot;
    $scope.current_page = 1;
    $scope.limit = commonService.perpage;
    $scope.format_date = "DD/MM/YYYY";
    var GET_LIST_SERVICE = "/services/v2/list";
    var GET_LIST_GROUP_SERVICE = '/services/group';
    $scope.report = {
      count : 0,
      origin : 0,
      discount : 0,
      total : 0,
      cash_basic : 0
    }
    $scope.listDisable = [
        {
            value : "Hoạt động",
            key : 0
        },
        {
            value : "Ẩn",
            key : 1
        },
        {
            value : "Tất cả",
            key : ""
        }
    ];

    $scope.listBHYT = [
        {
            value : "Có BHYT",
            key : 1
        },
        {
            value : "Không BHYT",
            key : 0
        },
        {
            value : "Tất cả",
            key : ""
        }
    ];

    $scope.listSources = [
        {
            value : "Hồng Đức",
            key : 'hong_duc'
        },
        {
            value : "Dr Khoa",
            key : 'drkhoa'
        }
    ];

    $scope.itemTypes = [
        {key: 'laboratory', id: 1, value: 'Xét nghiệm'},
        {key: 'surgery',id: 2, value: 'Phẫu thuật'},
        {key: 'radiology',id: 3,   value: 'Chẩn đoán hình ảnh'},
        {key: 'service',id: 4, value: 'Dịch vụ'},
        {key: 'x_ray',id: 5,   value: 'X-quang'},
        {key: 'endoscopy',id: 6,   value: 'Nội soi'},
        {key: 'ultra_sound',id: 7, value: 'Siêu âm'},
        {key: 'bed',id: 8, value: 'Giường'},
        {key: 'consultation',id: 10,   value: 'Khám'},
        {key: 'drug',id: 11,   value: 'Thuốc'},
        {key: 'material',id: 12,   value: 'Vật tư'},
        {key: 'tdcn_dt',id: 13,value: 'Điện tim'},
        {key: 'tdcn_dn',id: 9, value: 'Điện não'},
        {key: 'tdcn_tntl',id: 14,  value: 'TN tâm lý'},
        {key: 'tdcn_lgtl',id: 15,  value: 'Thang LG'},
        {key: 'ct',id: 16, value: 'CT'},
        {key: 'mri',id: 17,value: 'MRI'},
        {key: 'dy',id: 18, value: 'Đông y'},
        {key: 'vltl',id: 19,   value: 'Vật lý trị liệu'},
        {key: 'tdcn_dc',id: 20,value: 'Điện cơ'},
        {key: 'blood',id: 22,  value: 'Máu'},
        {key: 'minor_surgery',id: 23,  value: 'Tiểu phẫu'},
        {key: 'deltal',id: 24, value: 'Nha'},
        {key: 'vehicle',id: 25,value: 'Xe'},
        {key: 'obstetrical',id: 26,value: 'Sản'},
        {key: 'procedure',id: 27,  value: 'Thủ thuật'},
        {key: 'emergency',id: 28,  value: 'Cấp cứu'},
        {key: 'consultation_package',id: 29,   value: 'Gói khám'},
        {key: 'discount',id: 30,   value: 'Giảm giá'},
        {key: 'vaccine',id: 32,value: 'Vaccine'},
        {key: 'service_package',id: 33,value: 'Dịch vụ dạng gói'},
        {key: 'drug_dy',id: 34,value: 'Thuốc Đông Y'},
        {key: '',id: 34,value: 'Tất cả'}
    ];

    $scope.init = function(){
        $scope.is_disable = "";
        $scope.source = "hong_duc";
        $scope.bhyt = "";
        $scope.item_type = "";
        $scope.service_group_id = "";
        $scope.Search(null,1, true);
    }
    
    $scope.Search = function(evt ,page , getReport = false){
        var params = {
            limit: $scope.limit,
            page: page || 1,
        }
        if ($scope.item_type && $scope.item_type != "") params.item_type = $scope.item_type;
        if ($scope.service_group_id && $scope.service_group_id != "") params.service_group_id = $scope.service_group_id;
        if ($scope.hasOwnProperty('is_disable') && $scope.is_disable !== "") params.is_disable = $scope.is_disable;
        if ($scope.hasOwnProperty('bhyt') && $scope.is_disable !== "") params.bhyt = $scope.bhyt;
        if ($scope.source && $scope.source != "") params.source = $scope.source;

        if ($scope.search != "") params.search = $scope.search;

        $http({
            url : GET_LIST_SERVICE,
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

        $http({
            url : GET_LIST_GROUP_SERVICE,
            method : 'GET',
            params : {}
        }).then(suc =>{
        
            let data = commonService.Success(suc,true);
            if (!suc.data) 
              return alert('Có lổi xảy ra vui lòng kiểm tra kết nối.')

            if (!suc.data.result =='false' )
              return alert(suc.data.error.message)
            $scope.groupServices = data || [];
        });
    }

    $scope.Edit = function (item) {
        $location.path("/mysql-service-edit/"+ item.service_id);
    }

    function CallPage(total, limit) {
        console.log("total ===", total);
        console.log("limit ===", limit);
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }

})
