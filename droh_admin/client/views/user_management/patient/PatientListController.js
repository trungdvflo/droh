/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("PatientListController", function ($scope, $location, UserService, $mdDialog, commonService, constant) {
    $scope.limit = 25;
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.isSearch = false;
    $scope.pages = []
    $scope.total_user = null;
    $scope.count_user_by_date = null;
    var options = {
        "page": 1,
        "type": 3
    }

    /*
     * Permission
     */

    var condition = {
        type: 3,
        status: {$ne: -9}
    }
    var Init = function () {
        
        options["page"] = $scope.current_page;

        let dateFrom = angular.element("#dateFrom").val();
        let dateTo = angular.element("#dateTo").val();
        
        if (dateFrom && dateFrom != "") {
            options.from = new Date(moment(dateFrom, constant.FORMAT_DATE_DAY_UPPERCASE)).toISOString();
        }else{
            options.from = "";
        }

        if (dateTo && dateTo != "") {
            options.to = new Date(moment(dateTo, constant.FORMAT_DATE_DAY_UPPERCASE).add(1439, "minutes")).toISOString();
        }else{
            options.to = "";
        }

        UserService.GetList(function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi về dữ liệu.').ariaLabel('Cảnh báo').ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }
            $scope.patients = result.data.one_health_msg;
        }, options)
        
        // Load Total user
        UserService.countPatient(function (err, result) {
            var data = result.data.one_health_msg;
            
            if (data.total || !isNaN(data.total)) { CallPage(data.total, $scope.limit); }
            if (data) {
                $scope.total_user = data.total;
                $scope.total_virtual_user = data.virtual;
            }
        },options)
    }
    Init();

    // var CountUserByDateRange = function () {
    //     if (options.from || options.to) {
    //         UserService.CountUser(function (err, result) {
    //             if (err || !result.data || !result.data.result || result.data.result == "false") {
    //                 $mdDialog.show($mdDialog.alert()
    //                         .clickOutsideToClose(true)
    //                         .title('Thông báo')
    //                         .textContent('Xảy ra lỗi về dữ liệu.')
    //                         .ariaLabel('Cảnh báo')
    //                         .ok('Đóng'));
    //                 if (err) {
    //                     console.log(err);
    //                 }
    //                 return;
    //             }

    //             if (result.data.one_health_msg && result.data.one_health_msg.length > 0) {
    //                 $scope.count_user_by_date = result.data.one_health_msg[0].count;
    //             }
    //         }, options)
    //     }
    // }

    $scope.Search = function (isSearch) {
        if (isSearch) {
            $scope.isSearch = true;    
        }else{
            $scope.isSearch = false;
        }
        
        if ($scope.date_start && $scope.date_start != "") {
            //search_option.date_start = $scope.date_start;
            var date_start = new Date($scope.date_start).setHours(0, 0, 0);
            options.from = new Date(date_start).toISOString();
        }

        if ($scope.date_end && $scope.date_end != "") {
            // search_option.date_end = $scope.date_end;
            var date_end = new Date($scope.date_end).setHours(23, 59, 59);
            options.to = new Date(date_end).toISOString();
        }
        if ($scope.search_value && $scope.search_value.trim() == "") {
            options["page"] = 1;
            $scope.current_page = 1;
            Init();
            // Init(CountUserByDateRange);
        } else {
            options["page"] = 1;
            options["search"] = $scope.search_value;
            // Init(CountUserByDateRange);
            Init();
        }
    }

    $scope.SearchDate = function () {
        

        // Init(CountUserByDateRange);
        Init();
    }

    $scope.ShowDetail = function (patient) {
        $location.path("/patient-detail/" + patient._id);
    }

    $scope.EditUser = function (patient) {
        $location.path("/patient-edit/" + patient._id);
    }

    $scope.DeleteUser = function (patient) {
        var confirm = $mdDialog.confirm()
                .title('Xác nhận xóa nhân viên')
                .textContent('Bạn có chắc rằng muốn xóa khách hàng ' + patient.first_name + ' ' + patient.last_name)
                .ariaLabel('Xác nhận')
                .ok('Đồng ý')
                .cancel('Không');
        $mdDialog.show(confirm).then(function () {
            console.log("khách hàng bạn xóa có mã là " + patient._id)
            UserService.UpdateByID(patient._id, {status: -9}, function (err, result) {
                if (err || !result.data || !result.data.result || result.data.result == "false") {
                    $mdDialog.show($mdDialog.alert()
                            .clickOutsideToClose(true)
                            .title('Thông báo')
                            .textContent('Xảy ra lỗi trong xóa khách hàng.')
                            .ariaLabel('Cảnh báo')
                            .ok('Đóng'));
                    if (err) {
                        console.log(err);
                    }
                    return;
                }

                Init();

            })
        }, function () {
            console.log("bạn đã hủy bỏ")
        });
    }

    $scope.AddUser = function () {
        $location.path("/patient-add")
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        Init();
        /*  if ($scope.isSearch){
         var options = {
         page :   $scope.current_page,
         search :  $scope.search_value
         }
         
         /!*   var search_option = {
         text_search : $scope.search_value,
         type : 3
         }*!/
         
         UserService.GetList(function (err,result) {
         //UserService.SearchOption(search_option,function (err,result) {
         if(err || !result.data || !result.data.result || result.data.result == "false"){
         $mdDialog.show ($mdDialog.alert()
         .clickOutsideToClose(true)
         .title('Thông báo')
         .textContent('Xảy ra lỗi tải dữ liệu nhân viên.')
         .ariaLabel('Cảnh báo')
         .ok('Đóng'));
         if(err){
         console.log(err);
         }
         return;
         }
         
         $scope.patients = result.data.one_health_msg;
         
         },options)
         }else{
         var options = {
         "page"  :   $scope.current_page
         }
         
         UserService.GetList(function (err, result) {
         //UserService.GetAllPatient(function (err, result) {
         if(err || !result.data || !result.data.result || result.data.result == "false"){
         $mdDialog.show ($mdDialog.alert()
         .clickOutsideToClose(true)
         .title('Thông báo')
         .textContent('Xảy ra lỗi về dữ liệu.')
         .ariaLabel('Cảnh báo')
         .ok('Đóng'));
         if(err){
         console.log(err);
         }
         return;
         }
         
         $scope.patients = result.data.one_health_msg;
         },options)
         }*/
    }

    // $scope.PreviousPage = function () {
    //     if ($scope.current_page > 1) {
    //         $scope.current_page--;
    //         $scope.SetPage($scope.current_page)
    //     }
    // }

    // $scope.NextPage = function () {
    //     if ($scope.current_page < $scope.total_page) {
    //         $scope.current_page++;
    //         $scope.SetPage($scope.current_page)
    //     }
    // }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
    }
})
