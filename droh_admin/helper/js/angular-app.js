/**
 * Created by Admin on 4/6/2017.
 */
var app = angular.module("myApp",["ngRoute","ngCookies"]);

app.config(function($routeProvider,$httpProvider) {

    $routeProvider
        .when("/", {
            templateUrl: "login"
        })
        .when("/main", {
            templateUrl: "dashboard"
        })
        .when("/question-list",{
            templateUrl: "questions"
        })
        .when("/question-access/:id",{
            templateUrl: "access-question"
        })
        .when("/doctor-list",{
            templateUrl: "doctor-list"
        })
        .when("/doctor-access/:id",{
            templateUrl: "doctor-access"
        })

    $httpProvider.interceptors.push("httpService");

});

// Login
app.controller('SigninFormController', function($scope,$http,$location,$routeParams,UserService,$cookies) {
    $scope.login = function() {
        console.log($scope.user.username);
        var username = $scope.user.username;
        var password = $scope.user.password;
        UserService.Login(username,password,function (err,result) {
            if (err){
                alert("have error");
                console.log(err);
                return;
            }



            if (!result || !result.data || !result.data.result || result.data.result == "false"){
                alert("login fail please check password and phone again!");
                return;
            }

            if (result){
                console.log(result);
                var currrentDate = new Date();
                var expireDate = new Date(currrentDate.getTime() +60*1000 );// expire 1p
                expireDate.setDate(expireDate.getDate());
                console.log("cookie expire at:");
                console.log(expireDate);
                // Setting a cookie
                $cookies.put('user',result.data.one_health_msg._id , {'expires': expireDate});
                console.log("user id login: %s", $cookies.get("user"));

                if (result.data.result == "true"){
                    $location.path( "/main" );
                }
            }
        })
    };
});

app.controller("TypeaheadDemoCtrl",function($scope,$http,$location){

})

app.controller("QuestionListController",function ($scope,$http,$location,$routeParams,UserService,QuestionService,$cookies) {
    // Load default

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
       
       $scope.AccessQuestion = function (question) {
           $location.path( "/question-access/"+ question._id );
       }
    })
})

app.controller("AccessQuestionController",function ($scope,$http,$location,$routeParams,UserService,QuestionService,SpecialityService,$cookies) {
    var id = $routeParams.id;
    var sessionUser = $cookies.get("user");
    // load question detail
    //Load Spectialities
    SpecialityService.GetAll(function (err,result) {
        if(err){
            alert("Load data problem!");
            return;
        }

        if (!result || !result.data || !result.data.result || result.data.result == "false"){
            alert("Load data problem!");
            return;
        }

        $scope.specialities = result.data.one_health_msg;
        QuestionService.FindByID(id,function (err,result) {
            if(err){
                alert("Load data problem!");
                return;
            }

            if (!result || !result.data || !result.data.result || result.data.result == "false"){
                alert("Load data problem!");
                return;
            }

            $scope.questionDetail = result.data.one_health_msg[0];
            if ($scope.questionDetail.speciality){
                $scope.speciality =  $scope.questionDetail.speciality._id;

                UserService.FindDoctorBySpeciality($scope.speciality,function (err,result) {
                    if(err){
                        alert("Load data problem!");
                        return;
                    }

                    if (!result || !result.data || !result.data.result || result.data.result == "false"){
                        alert("Load data problem!");
                        return;
                    }

                    $scope.doctors = result.data.one_health_msg;
                    console.log($scope.doctors)
                })
            }

        })
    })




    $scope.ChangeSpeciality = function () {
        UserService.FindDoctorBySpeciality($scope.speciality,function (err,result) {
            if(err){
                alert("Load data problem!");
                return;
            }

            if (!result || !result.data || !result.data.result || result.data.result == "false"){
                alert("Load data problem!");
                return;
            }

            $scope.doctors = result.data.one_health_msg;
            console.log($scope.doctors)
        })
    }

    $scope.AccessQuestion = function () {
        QuestionService.DistributorQuestion(id,$scope.speciality,$scope.doctor,sessionUser,$scope.status,function (err,result) {
            if(err){
                alert("Load data problem!");
                return;
            }

            if (!result || !result.data || !result.data.result || result.data.result == "false"){
                alert("Load data problem!");
                return;
            }

            $location.path("question-list")
        })
    }
})

app.controller("DoctorListController",function ($scope,$http,$location,$routeParams,UserService) {
    // Load List Doctor
    UserService.GetAllDoctor(function (err,result) {
        if (err){
            alert("have problem with data");
            return
        }

        if (!result || !result.data || !result.data.result || result.data.result == "false"){
            alert("Load data problem!");
            return;
        }

        $scope.doctors = result.data.one_health_msg;
    })

    $scope.AccessDoctor = function (doctor) {
        $location.path("/doctor-access/"+ doctor._id);
    }
})

app.controller("AccessDoctorController",function ($scope,$http,$location,$routeParams,UserService,$cookies) {
    var id = $routeParams.id;
    $scope.id = $routeParams.id;
    var sessionUser = $cookies.get("user");
    // Load doctor detail by id
    UserService.FindUserByID(id,function (err,result) {
        if(err){
            alert("have problem with data");
            return
        }

        if (!result || !result.data || !result.data.result || result.data.result == "false"){
            alert("Load data problem!");
            return;
        }


        $scope.doctor = result.data.one_health_msg[0]
        console.log($scope.doctor.status)
        $scope.status = $scope.doctor.status.toString();
    })

    $scope.AccessDoctor = function () {

        UserService.AccessDoctor(sessionUser,$scope.id,$scope.status,function (err,result) {
            if(err){
                alert("have problem with data");
                return
            }

            if (!result || !result.data || !result.data.result || result.data.result == "false"){
                alert("Load data problem!");
                return;
            }

            $location.path("doctor-list");
        });
    }
})
//Service

/*app.factory ('UserService',function ($http) {
    var Login = function (username,password,callback) {
        var data = {
            one_health_msg : {
                username :username,
                password : password
            }
        }



        $http({
            method : "POST",
            url : "users/login",
            data : data
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    var FindDoctorBySpeciality = function (speciality,callback) {
        try{
            var data = {
                one_health_msg : {
                   speciality:{
                       id : speciality
                   }
                }
            }

            $http({
                method : "POST",
                url : "users/find-speciality",
                data : data
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var GetAllDoctor = function (callback) {
        try{
            var data = {
                one_health_msg :{
                    searchOption : {
                        type : 2,
                    }
                }

            }

            $http({
                method : "POST",
                url : "users/find-option",
                data : data
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
        }catch (ex){
            callback(ex);
        }
    }

    var FindUserByID = function (id,callback) {
        try{
            $http({
                method : "GET",
                url : "users/"+ id
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
        }catch (ex){
            callback(ex);
        }
    }

    var AccessDoctor = function (staffId,doctorId,status,callback) {
        var data = {
            one_health_msg : {
                doctor : {
                    id : doctorId,
                    status : status
                }
            }
        }
        $http({
            method : "PUT",
            url : "users/staff/access-doctor/" +staffId,
            data : data

        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }
    return {
        Login : Login,
        FindDoctorBySpeciality : FindDoctorBySpeciality,
        GetAllDoctor : GetAllDoctor,
        FindUserByID : FindUserByID,
        AccessDoctor : AccessDoctor
    }
})*/

/*app.factory('SpecialityService',function ($http) {
    var GetAll = function (callback) {
        $http({
            method : "GET",
            url : "/specialities",
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });

    }

    var FindByID  = function (id,callback) {
        $http({
            method : "GET",
            url : "/specialities/"+ id,
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    var UpdateByID = function (id,speciality,callback) {
        var data = {
            one_health_msg : {
                speciality : speciality
            }
        }

        $http({
            method : "PUT",
            url : "/specialities/"+ id,
            data : data
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    var Create = function(speciality,callback) {
        var data = {
            one_health_msg : {
                speciality : speciality
            }
        }

        $http({
            method : "POST",
            url : "/specialities",
            data : data
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    var DeleteByID = function (id,callback) {
        $http({
            method : "DELETE",
            url : "/specialities/"+id
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    var FindByName =  function (text_search,callback) {
        var data = {
            one_health_msg : {
                text_search : text_search
            }
        }
        $http({
            method : "POST",
            url : "/specialities/find",
            data : data
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }

    return {
        GetAll : GetAll,
        FindByID :FindByID,
        UpdateByID : UpdateByID,
        Create : Create,
        DeleteByID : DeleteByID,
        FindByName : FindByName
    }
})*/

/*app.factory('QuestionService',function ($http) {
    var GetAll = function (callback) {
        console.log("Get All")
        try{
            $http({
                method : "GET",
                url : "/question-answer",
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
        }catch (ex){
            callback(ex);
        }
    }

    var FindByID = function (id,callback) {
        try{
            $http({
                method : "GET",
                url : "/question-answer/" + id,
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });
        }catch (ex){
            callback(ex);
        }
    }

    var DistributorQuestion = function (questionID,speciality,doctor,staff,status,callback) {
        var data = {
            "one_health_msg": {
                "question": {
                    "distributor": {
                        "id": staff
                    },
                    "status": status,
                    "speciality": {
                        "id": speciality
                    }
                }
            }
        }

        if (doctor){
            data.one_health_msg.question.replier = {
                id : doctor
            }
        }

        console.log(data);
        $http({
            method : "PUT",
            url : "/question-answer/distributor/" + questionID,
            data : data
        }).then(function Success(res) {
            console.log(res);
            callback(null,res);
        },function fail(err) {
            console.log(err);
            callback(err);
        });
    }
    return  {
        GetAll : GetAll,
        FindByID : FindByID,
        DistributorQuestion : DistributorQuestion
    }
})*/


