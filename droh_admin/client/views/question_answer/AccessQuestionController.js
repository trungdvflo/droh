angular.module("myApp").controller("AccessQuestionController", function ($scope, $http, $location, $routeParams, $timeout, $window, UserService, QuestionService, imageService, SpecialityService, $cookies, $mdDialog) {
    var id = $routeParams.id;
    $scope.id = $routeParams.id;
    $scope.speciality_select = -1;
    var sessionUser = $cookies.get("user");

    $scope.images = []
    $scope.conf = {
        thumbnails: true,
        inline: false,
        bubbles: true,
        imgBubbles: true,
        bgClose: false
    };

    $scope.statusList = [
        {
            key : "Chọn trạng thái",
            value : -1
        },
        {
            key : "Chờ xử lý",
            value : 1
        },
        {
            key : "Phân vào chuyên khoa",
            value : 2
        },
        {
            key : "Trả lời trực tiếp",
            value : 3
        },
        {
            key : "Từ chối",
            value : 4
        }
    ]


    // gallery methods
    $scope.methods = {};

// so you will bind openGallery method to a button on page
// to open this gallery like ng-click="openGallery();"
    $scope.openGallery = function () {
        $scope.methods.open();
    };

// Similar to above function
    $scope.closeGallery = function () {
        $scope.methods.close();
    };

    $scope.nextImg = function () {
        $scope.methods.next();
    };

    $scope.prevImg = function () {
        $scope.methods.prev();
    };

    $scope.delete = function (img, cb) {
        cb();
    }


    $scope.AddImage = function (event) {
        $timeout(function () {
            angular.element('#imgQuestion').trigger('click');
        }, 50);
    }

    var imgChange = function (evt) {
        if (evt.currentTarget.files[0]) {
            $scope.addNewDiploma = true;
            var file = evt.currentTarget.files[0];
            console.log(file);
            var reader = new FileReader();
            reader.onload = function (evt) {
                try {
                    $scope.$apply(function ($scope) {
                        var id = Math.floor(Math.random() * 9999999999) + 1;
                        var imgBase64 = {
                            id: id,
                            url: evt.target.result,
                            deletable: true
                        }
                        $scope.images.push(imgBase64)
                    });
                } catch (ex) {

                }

            };
            reader.readAsDataURL(file);
        }
    };

    angular.element(document.querySelector('#imgQuestion')).on('change', imgChange);
    
    // load question detail
    QuestionService.FindByID(id, function (err, result) {
        if (err || !result.data || !result.data.result || result.data.result == "false") {
            $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu câu hỏi.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
            if (err) {
                console.log(err);
            }
            return;
        }

        $scope.questionDetail = result.data.one_health_msg;
        $scope.status =  -1;

        if ($scope.questionDetail.images && $scope.questionDetail.images.length > 0) {
            for (var i = 0; i < $scope.questionDetail.images.length; i++) {
                var image = {
                    id: $scope.questionDetail.images[i]._id,
                    url: $scope.questionDetail.images[i].url
                }
                $scope.images.push(image)
            }
        }
        /* if ($scope.questionDetail.speciality){
         $scope.speciality =  $scope.questionDetail.speciality._id;
         
         UserService.FindDoctorBySpeciality($scope.speciality,function (err,result) {
         if(err || !result.data || !result.data.result || result.data.result == "false"){
         $mdDialog.show ($mdDialog.alert()
         .clickOutsideToClose(true)
         .title('Thông báo')
         .textContent('Xảy ra lỗi tải dữ liệu bác sĩ.')
         .ariaLabel('Cảnh báo')
         .ok('Đóng'));
         if(err){
         console.log(err);
         }
         return;
         }
         
         $scope.doctors = result.data.one_health_msg;
         console.log($scope.doctors)
         })
         }*/

        var params = {
            search :  $scope.questionDetail.sender.useraname
        }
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

        },params)

    })
    
    //Load Spectialities
    var options = {
        show_all: 1
    }
    
    SpecialityService.GetAll(function (err, result) {
        if (err || !result.data || !result.data.result || result.data.result == "false") {
            $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Xảy ra lỗi tải dữ liệu chuyên khoa.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
            if (err) {
                console.log(err);
            }
            return;
        }

        $scope.specialities = result.data.one_health_msg;
        
        $window.setTimeout(function(){
            $('.speciality_select').val($scope.questionDetail.speciality._id).trigger('change');
        }, 1000);
        
    }, options)
    
    $scope.ChangeSpeciality = function () {
        if ($scope.speciality_select._id) {
            UserService.FindDoctorBySpeciality($scope.speciality_select._id, function (err, result) {
                if (err || !result.data || !result.data.result || result.data.result == "false") {
                    $mdDialog.show($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi tải dữ liệu bác sĩ theo chuyên khoa.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if (err) {
                        console.log(err);
                    }
                    return;
                }

                $scope.doctors = result.data.one_health_msg;
                console.log($scope.doctors)
            })
        }
    }

    $scope.AccessQuestion = function () {
        console.log($scope.speciality_select);
        console.log($scope.doctor);

        if ($scope.status == -1){
            $location.path("question-list");
            return;
        }

        if (!$scope.speciality_select || !$scope.speciality_select._id) {
            $scope.speciality_select._id = null;
        }

        if (!$scope.doctor || !$scope.doctor._id) {
            $scope.doctor = {
                _id : null
            }
        }

        if ($scope.status == 3) {
            $scope.doctor._id = sessionUser;
            if ($scope.speciality_select._id == null) {
                $mdDialog.show($mdDialog.alert()
                    .clickOutsideToClose(true)
                    .title('Thông báo')
                    .textContent('Vui lòng, chọn chuyên khoa.')
                    .ariaLabel('Cảnh báo')
                    .ok('Đóng'));
                return;
            }
        }

        var reason = $scope.questionDetail.reason  || "";
        var private = $scope.questionDetail.private || false;
        QuestionService.DistributorQuestion($scope.id, $scope.speciality_select._id, $scope.doctor._id, $scope.questionDetail.answer, sessionUser, $scope.status,reason,private, function (err, result) {
            if (err || !result.data || !result.data.result || result.data.result == "false") {
                $mdDialog.show($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                if (err) {
                    console.log(err);
                }
                return;
            }
            $location.path("question-list")
        })
    }

    $scope.showHistory = function(isShow){
       $scope.showHis = true
    }

    $scope.DetailQuestion = function (question) {
        $location.path( "/question-access/"+ question._id );
    }


    $scope.ChangePrivate = function(){
        var PUT_QUESTION = "/question-answer/:id"
        $http({
            url : PUT_QUESTION.replace(":id",id),
            method : 'PUT',
            data : {
                one_health_msg : {
                    private : $scope.questionDetail.private || false
                }                
            }
        }).then(success =>{
            console.log("success ", success);
        })
    }
})
