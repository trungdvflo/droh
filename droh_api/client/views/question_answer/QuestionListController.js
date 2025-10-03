/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("QuestionListController",function ($scope,$http,$location,$routeParams,UserService,QuestionService,$cookies,$mdDialog) {
    // Load default
    $scope.search_value = "";
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.isSearch = false;
    $scope.pages  = []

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
                $scope.pages = pages
                console.log(pages);
            }
        })
    }

    Init();

    $scope.AccessQuestion = function (question) {
        $location.path( "/question-access/"+ question._id );
    }
    
    $scope.Find = function (evt) {
        $scope.isSearch = true;
        evt.preventDefault();

        var condition =  {
            question : $scope.search_value
        }

        QuestionService.FindByOption(condition,function (err,result) {
            if(err || !result.data || !result.data.result || result.data.result == "false"){
                $mdDialog.show ($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                if(err){
                    console.log(err);
                }
                return;
            }

            $scope.questions =  result.data.one_health_msg;

        },options)

        QuestionService.GetPageCountByOptions(condition,function (err,result) {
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
                $scope.pages = pages
                console.log(pages);
            }
        })
    }

    $scope.ChangeSearch = function () {
        if(!$scope.search_value || $scope.search_value.trim() == "" ){
            Init();
        }
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        if ($scope.isSearch){
            var options = {
                page :   $scope.current_page
            }

            var search_option = {
                question : $scope.search_value
            }

            QuestionService.FindByOption(search_option,function (err,result) {
                if(err || !result.data || !result.data.result || result.data.result == "false"){
                    $mdDialog.show ($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi tải dữ liệu câu hỏi.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if(err){
                        console.log(err);
                    }
                    return;
                }

                $scope.questions = result.data.one_health_msg;

            },options)

        }else{
            var options = {
                "page"  :   $scope.current_page
            }

            QuestionService.GetAll(function (err, result) {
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

                $scope.questions = result.data.one_health_msg;
            },options)
        }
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
