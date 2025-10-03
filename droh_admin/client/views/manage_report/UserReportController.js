/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("UserReportController",function ($scope, $cookies,commonService, $mdDialog, $localStorage, $http, constant) {
    $scope.userID =  $cookies.get("user");
    $scope.limit = commonService.perpage;
    $scope.selectedTab  = 3;
    $scope.current_page = 0;
    $scope.total_page = 1
    $scope.pages  = []
    $scope.sex = ['Không xác định', 'Nam', 'Nữ'];
    let USER_REPORT = "/report/user";
    $scope.userReport = {
        admin_count : 0,
        doctor_count : 0,
        patient_count : 0,
        staff_count : 0,
        count : 0
    }

    $scope.sort = {}

    function Init (){
        $scope.Search(null, 1);
    }

    $scope.Search = async function (evt, page, exportType = "", userType = 0) {
        let params = {};
        $scope.current_page = page;
        params.page = page || 1;
        params.limit = $scope.limit;

        let dateFrom = angular.element("#date_start").val();
        let dateTo = angular.element("#date_end").val();
        let date_tran_to = angular.element("#date_tran_to").val();
        let date_tran_from = angular.element("#date_tran_from").val();


        if (dateFrom && dateFrom != ""){
            params.from = new Date(moment(dateFrom, constant.FORMAT_DATE_DAY_UPPERCASE)).toISOString();
        }

        if (dateTo && dateTo != ""){
            params.to = new Date(moment(dateTo, constant.FORMAT_DATE_DAY_UPPERCASE).add(1439, "minutes")).toISOString();
        }

        if ($scope.username) { params.username = $scope.username; }

        if (userType) { params.userType = userType; }

        if ($scope.balanceMax && $scope.balanceMax > 0){
            params.balance_max = $scope.balanceMax
        }

        if ($scope.balanceMin && $scope.balanceMin > 0){
            params.balance_min = $scope.balanceMin
        }

        if ($scope.tranMin && $scope.tranMin > 0){
            params.tran_min = $scope.tranMin 
        }

        if ($scope.tranMax  && $scope.tranMax > 0){
            params.tran_max = $scope.tranMax 
        }

        if ($scope.tranMax  && $scope.tranMax > 0){
            params.tran_recharge_from = $scope.tranMax 
        }


        if (date_tran_from && date_tran_from != ""){
            params.tran_recharge_from = new Date(moment(date_tran_from, constant.FORMAT_DATE_DAY_UPPERCASE)).toISOString();
        }


        if (date_tran_to && date_tran_to != ""){
            params.tran_recharge_to = new Date(moment(date_tran_to, constant.FORMAT_DATE_DAY_UPPERCASE)).toISOString();
        }

        
        if ($scope.tranMax  && $scope.tranMax > 0){
            params.tran_recharge_to = $scope.tranMax 
        }
        
        
        if (exportType) {
            if (!dateFrom || dateFrom == "") {
                $mdDialog.show ($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xuất excel vui lòng chọn ngày bắt đầu.').ariaLabel('Cảnh báo').ok('Đóng'));
                return false;
            }

            if (!dateTo || dateTo == "") {
                $mdDialog.show ($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xuất excel vui lòng chọn ngày kết thúc.').ariaLabel('Cảnh báo').ok('Đóng'));
                return false;
            }

            params.template = "USER";
            
            let urlExport = await $scope.Export(USER_REPORT, params, exportType);
            
            return window.open(urlExport);
        }

        $http({
            url: USER_REPORT,
            method: "GET",
            params: params
        }).then(success => {
            let data = commonService.Success(success);

            $scope.users = data.list;
            
            CallPage(data.total, $scope.limit);
            
            if (data.report && Object.keys(data.report).length ) { $scope.userReport = data.report; }
            
        });
    }
    
    // Execute
    Init();

    $scope.resetForm = function () {
        $scope.searchvalue = '';
        $scope.date_start = '';
        $scope.date_end = '';
    }

    $scope.Export = function (url, params, exportType) {
        return new Promise((resolve) => {
            params.export = exportType;
            if (Array.isArray(params.invoiceType)) {
                params.invoiceType = JSON.stringify(params.invoiceType);
            }
            let exportURL = url + "?";
            let symbol = "";
            for (let key in params) {
                exportURL += symbol + key + "=" + params[key];
                symbol = "&";
            }
            return resolve(exportURL += symbol + "oh_token=" + $localStorage.token);
        })
    }

    /*
     * Tab Handle
     */
    $scope.TabHandle = function(userType){
        $scope.Search(null, 1, null, userType)
    }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
    }
    
});
