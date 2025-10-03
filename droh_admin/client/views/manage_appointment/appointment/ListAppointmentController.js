angular.module("myApp").controller("ListAppointmentController",function ($scope, $location, $timeout, $cookies, $window, AppointmentService, $mdDialog, commonService) {
    $scope.limit = commonService.perpage;
    $scope.user = $cookies.get("user")
    $scope.printList = []
    $scope.listStatus = [
        {
            key: "Chờ xác nhận",
            value: 1
        },
        {
            key: "Chờ khám",
            value: 2
        },
        {
            key: "Hủy",
            value: 3
        },
        {
            key: "Hoàn thành",
            value: 4
        },
        {
            key: "Bác sĩ refer",
            value: 6
        }
    ]
    
    $scope.statuss = [
       '',
       'Chờ xác nhận',
       'Chờ khám',
       'Hủy',
       'Hoàn thành',
       'Bác sĩ refer'
    ]
    
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.pages  = []

    $scope.Print = function (obj) {
        var options = getOptions()
        AppointmentService.Print(function (err, result) {
            var data = result.data.one_health_msg
            $scope.printList = data.list
            $timeout(function(){
                commonService.printElement(obj)
            }, 150)
        }, options)
    }
    
    $scope.Export = function () {
        var options = getOptions()
        //AppointmentService.Export(function(err, result){}, options)
        AppointmentService.Export(function (err, result) {
            $window.open('/file/danhsach_lichkham.xlsx', '_blank', '')
        }, options)
    }
    
    $scope.ShowDetail = function (appointment) {
        $location.path("/appointment-detail/" + appointment._id)
    }

    $scope.StatusChange = function () {
        $scope.Search()
    }

    $scope.Search = function () {
        $scope.current_page = 1
        Init()
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page
        Init()
    }

    $scope.PreviousPage = function () {
        if (  $scope.current_page > 1){
            $scope.current_page --
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.NextPage = function () {
        if ( $scope.current_page < $scope.total_page){
            $scope.current_page ++
            $scope.SetPage($scope.current_page)
        }
    }
    
    function Init() {
        var options = getOptions()
        AppointmentService.GetListAndCount(function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi về dữ liệu vui lòng thử lại sau.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'))
                    console.log(result.data.error)
                if(err){
                    console.log(err)
                }
                return;
            }
            var data = result.data.one_health_msg
            $scope.listAppointments = data.list
            $scope.total_page = data.pages
            if (data.pages){
                $scope.total_page =  data.pages
                var pages  = []
                for (var i = 1; i <= data.pages;i++ ){
                    pages.push(i)
                }
                $scope.pages = pages
            }
        }, options)
    }
    
    function getOptions() {
        if ($scope.date_start && $scope.date_start != "") {
            var date_start = new Date($scope.date_start).setHours(0,0,0)
            $scope.from = new Date(date_start).toISOString()
        }
        if ($scope.date_end && $scope.date_end != "") {
            var date_end = new Date($scope.date_end).setHours(23,59,59)
            $scope.to = new Date(date_end).toISOString()
        }
        return commonService.getSearchOption($scope)
    }

    Init()

    $scope.ShowDetail = function(appointment){
        $location.path('/appointment-detail/'+appointment._id);
    }
})
