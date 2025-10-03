/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("DoctorListController",function ($scope,$http,$location,$cookies,$routeParams,UserService,$mdDialog) {
    /*
     * Permission
     */
    /*$scope.rule = null;
    if($cookies.get('permission')){
        console.log($cookies.get("permission"));
        $scope.permission = JSON.parse($cookies.get("permission")) ;
        if($scope.permission.rules && $scope.permission.rules.length > 0){
            for (var i =0;i < $scope.permission.rules.length;i++){
                var rule = $scope.permission.rules[i];
                console.log(rule);
                if(rule.controller && rule.controller == "DoctorListController"){
                    $scope.rule = rule;
                    break;
                }
            }
        }
        console.log("Rules ");
        console.log($scope.rule);
    }
    // Check Rule Controller
    if (!$scope.rule || !$scope.rule.allow){
        $location.path("/deny");
        //return;
    }else{*/
        /*$scope.showMenu =[]
        if($scope.rule.menu && $scope.rule.menu.length > 0){
            for (var i=0;i < $scope.rule.menu.length;i++){
                if($scope.rule.menu[i].name && $scope.rule.menu[i].allow == 1){
                    $scope.showMenu.push($scope.rule.menu[i].name.toString().toLowerCase());
                }
            }
        }

        console.log($scope.showMenu);*/
    //}

    $scope.limit = 25;
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.isSearch = false;
    $scope.pages  = []
    $scope.currentLoadTime = (new Date).getTime();
    var options = {
        "page"  : 1,
        "type" : 2,
    }
    
    $scope.statuses = [
        {
            key : "Chờ điền thông tin",
            value : -1
        },
        {
            key : "Chờ Xử Lý",
            value : 1
        },
        {
            key : "Đã Hoạt Động",
            value : 2
        },
        {
            key : "Không Hoạt Động",
            value : 3
        },
        {
            key : "Chờ duyệt giá",
            value : {
                schedule : {
                    status : -1
                }
            }
        },
        {
            key : "Đã duyệt giá",
            value : {
                schedule : {
                    status : 1
                }
            }
        }
    ]


    var condition = {
        type : 2,
    }
    var Init = function () {
        //UserService.GetPageByOption(condition,function (err,result) {
        UserService.GetPage(function (err,result) {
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

            if (result.data.one_health_msg.pages){
                $scope.total_page =  result.data.one_health_msg.pages
                var pages  = [];
                for (var i = 1; i <= result.data.one_health_msg.pages;i++ ){
                    pages.push(i);
                }
                $scope.pages = pages
                console.log(pages);
            }

            $scope.currentLoadTime = (new Date).getTime();
        },options)

        //UserService.GetAllDoctor(function (err, result) {
        UserService.GetList(function (err, result) {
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

            $scope.doctors = result.data.one_health_msg;
        },options)
        
        // Load Total user
        if($scope.total_user==null) {
            UserService.countDoctor({}, function (err, result) {
                var data = result.data.one_health_msg;
                if (data) {
                    $scope.total_user = data.total;
                    $scope.total_virtual_user = data.virtual;
                }
            })
        }
    }

    Init();

    var CountUserByDateRange = function () {
        if(options.from || options.to){
            UserService.CountUser(function (err,result) {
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

                if(result.data.one_health_msg && result.data.one_health_msg.length > 0){
                    $scope.count_user_by_date = result.data.one_health_msg[0].count;
                }
            },options)
        }

    }

    $scope.Search = function () {
        $scope.isSearch = true;
        options["page"] =  $scope.current_page;
        options.type = 2;
        options.search = $scope.search_value;

        if ($scope.statusSelected &&  $scope.statusSelected != ""){
            //search_option.status = $scope.statusSelected;
            if($scope.statusSelected.schedule){
                options.schedule = {
                    status : $scope.statusSelected.schedule.status
                }
            }else{
                options.status = $scope.statusSelected;
            }
        }

        if ($scope.date_start &&  $scope.date_start != ""){
            //search_option.date_start = $scope.date_start;
            var date_start = new Date($scope.date_start).setHours(0,0,0);
            options.from = new Date(date_start).toISOString();
        }

        if ($scope.date_end &&  $scope.date_end != ""){
           // search_option.date_end = $scope.date_end;
            var date_end = new Date($scope.date_end).setHours(23,59,59);
            options.to = new Date(date_end).toISOString();
        }

        JSON.stringify(options);

        Init(CountUserByDateRange);
    }

    $scope.ShowDetail = function (doctor) {
        $location.path("/doctor-detail/"+ doctor._id);
    }

    $scope.EditUser = function (doctor) {
        $location.path("/doctor-edit/"+ doctor._id);
    }

    $scope.DeleteUser = function (doctor) {
        var confirm = $mdDialog.confirm()
            .title('Xác nhận xóa nhân viên')
            .textContent('Bạn có chắc rằng muốn xóa bác sĩ '+ doctor.first_name + ' ' + doctor.last_name )
            .ariaLabel('Xác nhận')
            .ok('Đồng ý')
            .cancel('Không');
        $mdDialog.show(confirm).then(function() {
            console.log("nhân viên bạn xóa có mã là " + doctor._id)
            UserService.DeleteByID( doctor._id,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi trong xóa bác sĩ.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                Init();

            })
        },function() {
            console.log("bạn đã hủy bỏ")
        });
    }

    $scope.AddUser = function () {

    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        $scope.Search();
    }

    $scope.PreviousPage = function () {
        if (  $scope.current_page > 1){
            $scope.current_page --;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.NextPage = function () {
        if ( $scope.current_page < $scope.total_page){
            $scope.current_page ++;
            $scope.SetPage($scope.current_page)
        }
    }

})
