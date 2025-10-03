/**
 * Created by Admin on 5/9/2017.
 */
/**
 * Created by Admin on 4/6/2017.
 */
var app = angular.module("HealthServiceApp",["ngRoute",
    "oc.lazyLoad",
    "ngSanitize"
]);

app.config(function($routeProvider,$ocLazyLoadProvider) {

    $ocLazyLoadProvider.config({
        'debug': true, // For debugging 'true/false'
        'events': true, // For Event 'true/false'
        'modules': [
            { // Login in controller
                name : 'HealthServiceController', //
                files: ['client/views/health_service/HealthServiceController.js']
            },
            { // Login in controller
                name : 'HealthServiceDetailController',
                files: ['client/views/health_service/HealthServiceDetailController.js']
            }
        ]
    });
    // Register
    $routeProvider
        .when("/", {
            templateUrl: "client/views/health_service/health_service.html"
           /* resolve: {
                loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                    return $ocLazyLoad.load('HealthServiceController'); // Resolve promise and load before view
                }]
            }*/
        })

        .when("/healthService/:id", {
            templateUrl: "client/views/health_service/health_service_detail.html",
            resolve: {
                loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                    return $ocLazyLoad.load('HealthServiceDetailController'); // Resolve promise and load before view
                }]
            }
        })

        .otherwise({
            redirectTo: '/'
        });

    /*$httpProvider.interceptors.push("httpService");*/
});

app.factory ('HealthService',function ($http) {
    var GetService = function(id,callback) {
        try{
            var url  = "/healthService/"+ id + "?";
            url += "showContent=1"
            $http({
                method : "GET",
                url : url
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

    return {
        GetService : GetService
    }
});

