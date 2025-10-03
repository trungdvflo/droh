/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("QuestionListController", function ($scope, $http, $location, $sessionStorage, $routeParams, UserService, commonService, QuestionService, $cookies, $mdDialog, $localStorage) {
    // Load default
    $scope.limit = commonService.perpage;
    $scope.search_value = "";
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.isSearch = false;
    $scope.pages  = []
    let isFristtime = true;
    $scope.listStatus = [
        {
            key : "Đang xử lý",
            value : 1
        },
        {
            key : "Đã chuyển tiép",
            value : 2
        },
        {
            key : "Đã trã lời",
            value : 3
        },
        {
            key : "Không trả lời",
            value : 4
        }
    ]
    
    const SEARCH_DOCTOR = "/users?";
    const QUESTION_LIST = "/question-answer"
    var options = {
        page : 1
    }

    var Init = function () {
        $scope.isSearch = false;
        
        QuestionService.GetAll(function (err,result) {
            if (err){
                alert("Load data problem!");
                return;
            }

            if (!result || !result.data || !result.data.result || result.data.result == "false"){
                alert("Load data problem!");
                return;
            }

            $scope.questions =  result.data.one_health_msg;
            for (let i = 0; i < $scope.questions.length; i++) {
                let question = $scope.questions[i];
                question.rely_time = "";
                if (question.answer_time || question.question_time) {
                    /* -------------------------------- RELY TIME ------------------------------- */
                    let rely_time = new Date(question.answer_time).getTime() - new Date(question.question_time).getTime();
                    let time = commonService.MilisecondsToTime(rely_time);
                    if (time.hours) {
                        question.rely_time = time.hours + " Giờ " + time.minutes + " Phút";
                    }else{
                        question.rely_time = time.minutes + " Phút";
                    }
                    question.rely_time = time.hours || time.minutes ? question.rely_time : "" ;
                    /* -------------------------------- RELY TIME ------------------------------- */
                }
            }
        },options)

        QuestionService.GetPageCountByOptions({},function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi dữ liệu.')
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
                $scope.pages = pages;
            }
        },options)

        QuestionService.StatReportQuestion(function(err,result){
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                if (err){
                    console.log(err);
                }
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            if (result.data.one_health_msg){
                var count = result.data.one_health_msg.question_count || 0;
                $scope.question_count = count;  
                $scope.statQuestion = result.data.one_health_msg || {};
            }

            
        },options)

        isFristtime = false;
    }

    Init();

    $scope.AccessQuestion = function (question) {
        $location.path( "/question-access/"+ question._id );
    }


    $scope.Delete = function (question) {
        var confirm = $mdDialog.confirm()
            .title('Xác nhận')
            .textContent('Bạn có chắc rằng muốn xóa câu hỏi này.')
            .ariaLabel('Xác nhận')
            .ok('Đồng ý')
            .cancel('Không');
        $mdDialog.show(confirm).then(function() {
            QuestionService.DeleteByID( question._id,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi trong xóa câu hỏi.')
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

    $scope.Add = function () {
        $location.path("/question-add")
    }
    
    $scope.Search = async function (evt, type) {
        $scope.isSearch = true;
        evt.preventDefault();
        let dateFrom = angular.element("#dateFrom").val();
        let dateTo = angular.element("#dateTo").val();
        options = {};
        $scope.current_page = 1;
        $scope.total_page = 1
        $scope.pages = []
        options.page = 1;

        if (dateFrom && dateFrom != ""){
            options.from = new Date(moment(dateFrom, "DD/MM/YYYY")).toISOString();
        }
        if (dateTo && dateTo != ""){
            options.to = new Date(moment(dateTo, "DD/MM/YYYY").add(1439, "minutes")).toISOString();
        }
        if (isFristtime) {
            if (!options.from) {
                options.from = new Date(moment().format("MM/DD/YYYY")).toISOString();
            }
    
            if (!options.to) {
                options.to = moment(moment().format("MM/DD/YYYY"), "MM/DD/YYYY").add(1439, "minutes").toISOString();
                // options.to = new Date(toDate);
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

        if ($scope.statusSelected){
            options.status = $scope.statusSelected;
        }
        

        if($scope.search_value && $scope.search_value.trim() != "" ){
            options.search = $scope.search_value;
        }
        
        if ($scope.doctor) {
            options.doctor = $scope.doctor._id;
        }

        if (type) {
            options.exportType = type;
            options.showAll = true;
            let urlExport = await $scope.Export(QUESTION_LIST, options, options.exportType);
            return window.open(urlExport);
        }

        // if ($scope.doctor_info) {
        //     options.doctor_id = $scope.doctor_info._id;
        // }

        Init();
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

    $scope.StatusChange = function(){
        $scope.current_page = 1;
        $scope.total_page = 1
        $scope.pages  = []
        options.page = 1;
        options.status = $scope.statusSelected;
        Init()
    }

    $scope.ChangeSearch = function () {
        if(!$scope.search_value || $scope.search_value.trim() == "" ){
            options = {
                page : 1
            }
            Init();
        }
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        options.page = page;
        Init();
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

    $scope.SearchDortor = function (input) {
        if (input) {
            let doctors = [];
            let params = { page: 1, type: 2, searchText: input, permission: 'user_management.list', showAll : 1 }
            return $http({ url: SEARCH_DOCTOR, params: params }).then((result) => {
                if (!result.data || !result.data.result || result.data.result == "false") {
                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi về dữ liệu lấy thông tin bác sĩ.').ariaLabel('Cảnh báo').ok('Đóng')); s
                    if (result.error) { console.log(result.error); };
                    return doctors;
                }
                doctors = result.data.one_health_msg;
                return doctors;
            }).catch(err => {
                $mdDialog.show($mdDialosg.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi về dữ liệu.').ariaLabel('Cảnh báo').ok('Đóng'));
                console.error(err);
                return doctors;
            })
        }
    }

})
