angular.module("myApp").controller("EditMysqlServiceController", function (imageService, $scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService) {
    $scope.root         = $localStorage.isRoot;
    $scope.id = $routeParams.id;
    $scope.format_date  = "DD/MM/YYYY";
    var MYSQL_SERVICE_DETAIL   = "/services/v2/:id";
    var GET_LIST_GROUP_SERVICE = '/services/group';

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

    $scope.paymentType = [
        {
            value : "Trả trước",
            key : 'before'
        },
        {
            value : "Trả sau",
            key : 'after'
        },
        {
            value : "Tất cả",
            key : ""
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
        //Start-End location  
        $scope.Detail();
        $scope.listGroupService();
    }

    $scope.Detail = function () {
        return $http({
            url: MYSQL_SERVICE_DETAIL.replace(":id", $scope.id),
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

            $scope.service  = data && data.length > 0 ? data[0] : {};
        })

    }

    $scope.listGroupService = function (text) {
        return $http({
            url: GET_LIST_GROUP_SERVICE,
            params: {},
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            console.log("data ", data)
            $scope.groupServices = data || [];
        })
    }

    $scope.Edit = function(evt){
        evt.preventDefault();
        $http({
            url : MYSQL_SERVICE_DETAIL.replace(":id", $scope.id),
            method : 'PUT',
            data : $scope.service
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

            $scope.errorHandle = {
                type: 'success',
                message: 'Chỉnh sửa thành công'
            }
            return alert("Chỉnh sửa thành công");
        })
    }
});
