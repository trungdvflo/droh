/**
 * Created by Admin on 5/9/2017.
 */
/**
 * Created by Admin on 4/6/2017.
 */
var app = angular.module("myApp",["ngRoute",
    "ngCookies",
    "ui.select2",
    "ui.bootstrap",
    "ngMaterial",
    "thatisuday.ng-image-gallery",
    "ngImgCrop",
    "oc.lazyLoad",
    'angular-md5'
]);

app.config(function($httpProvider,$routeProvider,$ocLazyLoadProvider) {

    $ocLazyLoadProvider.config({
        'debug': true, // For debugging 'true/false'
        'events': true, // For Event 'true/false'
        'modules': [
            { // Login in controller
                name : 'SigninFormController', //
                files: ['client/views/login/SigninFormController.js']
            },
            { // DaskBoard
                name : 'DashBoardController', //
                files: ['client/views/dashboard/DashBoardController.js']
            },
            // Question
            {
                name : 'QuestionListController',
                files: ['client/views/question_answer/QuestionListController.js']
            },
            {
                name : 'AccessQuestionController',
                files: ['client/views/question_answer/AccessQuestionController.js']
            },
            // User managerment
            // Admin
            {
                name : 'AdminListController',
                files: ['client/views/user_management/admin/AdminListController.js']
            },
            {
                name : 'AdminEditController',
                files: ['client/views/user_management/admin/AdminEditController.js']
            },
            {
                name : 'AdminDetailController',
                files: ['client/views/user_management/admin/AdminDetailController.js']
            },
            {
                name : 'AdminAddController',
                files: ['client/views/user_management/admin/AdminAddController.js']
            },
            // Patient
            {
                name : 'PatientListController',
                files: ['client/views/user_management/patient/PatientListController.js']
            },
            {
                name : 'PatientEditController',
                files: ['client/views/user_management/patient/PatientEditController.js']
            },
            {
                name : 'PatientDetailController',
                files: ['client/views/user_management/patient/PatientDetailController.js']
            },
            {
                name : 'PatientAddController',
                files: ['client/views/user_management/patient/PatientAddController.js']
            },
            // Doctor
            {
                name : 'DoctorListController',
                files: ['client/views/user_management/doctor/DoctorListController.js']
            },
            {
                name : 'EditDoctorController',
                files: ['client/views/user_management/doctor/EditDoctorController.js']
            },
            {
                name : 'DoctorDetailController',
                files: ['client/views/user_management/doctor/DoctorDetailController.js']
            },
            {
                name : 'AddDoctorController',
                files: ['client/views/user_management/doctor/AddDoctorController.js']
            },
            // Staff
            {
                name : 'StaffListController',
                files: ['client/views/user_management/staff/StaffListController.js']
            },
            {
                name : 'StaffEditController',
                files: ['client/views/user_management/staff/StaffEditController.js']
            },
            {
                name : 'StaffDetailController',
                files: ['client/views/user_management/staff/StaffDetailController.js']
            },
            {
                name : 'StaffAddController',
                files: ['client/views/user_management/staff/StaffAddController.js']
            },
            //Manage System
            // Company Info
            {
                name : 'CompanyInfoController',
                files: ['client/views/manage_system/company_info/CompanyInfoController.js']
            },
            //Payment Method
            {
                name : 'PaymentMethodListController',
                files: ['client/views/manage_system/payment_method/PaymentMethodListController.js']
            },
            {
                name : 'PaymentMethodEditController',
                files: ['client/views/manage_system/payment_method/PaymentMethodEditController.js']
            },
            {
                name : 'PaymentMethodAddController',
                files: ['client/views/manage_system/payment_method/PaymentMethodAddController.js']
            },
            // Rate
            {
                name : 'RateController',
                files: ['client/views/manage_system/rate/RateController.js']
            },
            // User Groupp
            {
                name : 'UserGroupAddController',
                files: ['client/views/manage_system/user_group/UserGroupAddController.js']
            },
            {
                name : 'UserGroupEditController',
                files: ['client/views/manage_system/user_group/UserGroupEditController.js']
            },
            {
                name : 'UserGroupListController',
                files: ['client/views/manage_system/user_group/UserGroupListController.js']
            },
            //Category
            //Doctor title
            {
                name : 'DoctorTitleListController',
                files: ['client/views/category/doctor_title/DoctorTitleListController.js']
            },
            {
                name : 'DoctorTitleEditController',
                files: ['client/views/category/doctor_title/DoctorTitleEditController.js']
            },
            {
                name : 'DoctorTitleDetailController',
                files: ['client/views/category/doctor_title/DoctorTitleDetailController.js']
            },
            {
                name : 'DoctorTitleAddController',
                files: ['client/views/category/doctor_title/DoctorTitleAddController.js']
            },
            //Specicality
            {
                name : 'SpecialityAddController',
                files: ['client/views/category/speciality/SpecialityAddController.js']
            },
            {
                name : 'SpecialityDetailController',
                files: ['client/views/category/speciality/SpecialityDetailController.js']
            },
            {
                name : 'SpecialityEditController',
                files: ['client/views/category/speciality/SpecialityEditController.js']
            },
            {
                name : 'SpecialitiesController',
                files: ['client/views/category/speciality/SpecialitiesController.js']
            },
            // Call History
            {
                name : 'CallHistoryListController',
                files: ['client/views/call_history/CallHistoryListController.js']
            },
            {
                name : 'CallHistoryDetailController',
                files: ['client/views/call_history/CallHistoryDetailController.js']
            },
            //Prescription
            {
                name : 'PrescriptionListController',
                files: ['client/views/prescription/PrescriptionListController.js']
            },
            {
                name : 'PrescriptionDetailController',
                files: ['client/views/prescription/PrescriptionDetailController.js']
            },
            //Paraclinical
            {
                name : 'ParaclinicalListController',
                files: ['client/views/paraclinical/ParaclinicalListController.js']
            },
            //Medical Support
            // ICD
            {
                name : 'ICDListController',
                files: ['client/views/medical_support/icd_code/ICDListController.js']
            },
            {
                name : 'ICDDetailController',
                files: ['client/views/medical_support/icd_code/ICDDetailController.js']
            },
            {
                name : 'ICDEditController',
                files: ['client/views/medical_support/icd_code/ICDEditController.js']
            },
            {
                name : 'ICDAddController',
                files: ['client/views/medical_support/icd_code/ICDAddController.js']
            },
            // Symptom
            {
                name : 'SymptomListController',
                files: ['client/views/medical_support/symptom/SymptomListController.js']
            }
        ]
    });
     // Register
     $routeProvider
         .when("/", {
             templateUrl: "/client/views/login/login.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('SigninFormController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/main", {
            templateUrl: "/client/views/dashboard/main.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('DashBoardController'); // Resolve promise and load before view
                 }]
             }
         })
         //question
         .when("/question-list",{
             templateUrl: "client/views/question_answer/question_view.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('QuestionListController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/question-access/:id",{
             templateUrl: "client/views/question_answer/access_question.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('AccessQuestionController'); // Resolve promise and load before view
                 }]
             }
         })
         // doctor
         .when("/doctor-list",{
             templateUrl: "client/views/user_management/doctor/doctor_list.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('DoctorListController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/doctor-detail/:id",{
             templateUrl: "client/views/user_management/doctor/doctor_detail.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('DoctorDetailController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/doctor-add",{
             templateUrl: "client/views/user_management/doctor/doctor_add.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('AddDoctorController'); // Resolve promise and load before view
                 }]
             }
         })
         .when('/doctor-edit/:id',{
             templateUrl: "client/views/user_management/doctor/doctor_edit.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('EditDoctorController'); // Resolve promise and load before view
                 }]
             }
         })
         //staff
         .when("/staff-list",{
             templateUrl: "client/views/user_management/staff/staff_list.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('StaffListController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/staff-detail/:id",{
             templateUrl: "client/views/user_management/staff/staff_detail.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('StaffDetailController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/staff-edit/:id",{
             templateUrl: "client/views/user_management/staff/staff_edit.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('StaffEditController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/staff-add",{
             templateUrl: "client/views/user_management/staff/staff_add.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('StaffAddController'); // Resolve promise and load before view
                 }]
             }
         })
         // patient
         .when("/patient-list",{
             templateUrl: "client/views/user_management/patient/patient_list.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('PatientListController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/patient-add",{
             templateUrl: "client/views/user_management/patient/patient_add.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('PatientAddController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/patient-edit/:id",{
             templateUrl: "client/views/user_management/patient/patient_edit.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('PatientEditController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/patient-detail/:id",{
             templateUrl: "client/views/user_management/patient/patient_detail.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('PatientDetailController'); // Resolve promise and load before view
                 }]
             }
         })
         //Admin
         .when("/admin-list",{
             templateUrl: "client/views/user_management/admin/admin_list.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('AdminListController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/admin-add",{
             templateUrl: "client/views/user_management/admin/admin_add.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('AdminAddController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/admin-edit/:id",{
             templateUrl: "client/views/user_management/admin/admin_edit.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('AdminEditController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/admin-detail/:id",{
             templateUrl: "client/views/user_management/admin/admin_detail.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('AdminDetailController'); // Resolve promise and load before view
                 }]
             }
         })
         // specialities
         .when("/specialities-list",{
             templateUrl: "client/views/category/speciality/specialities_list.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('SpecialitiesController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/speciality-add",{
             templateUrl: " client/views/category/speciality/speciality_add.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('SpecialityAddController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/speciality-detail/:id",{
             templateUrl: "client/views/category/speciality/speciality_detail.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('SpecialityDetailController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/speciality-edit/:id",{
             templateUrl: "client/views/category/speciality/speciality_edit.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('SpecialityEditController'); // Resolve promise and load before view
                 }]
             }
         })
         // doctor title
         .when("/doctor-title-list/",{
             templateUrl: "client/views/category/doctor_title/doctor_title_list.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('DoctorTitleListController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/doctor-title-add/",{
             templateUrl: "client/views/category/doctor_title/doctor_title_add.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('DoctorTitleAddController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/doctor-title-edit/:id",{
             templateUrl: "client/views/category/doctor_title/doctor_title_edit.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('DoctorTitleEditController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/doctor-title-detail/:id",{
             templateUrl: "client/views/category/doctor_title/doctor_title_detail.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('DoctorTitleDetailController'); // Resolve promise and load before view
                 }]
             }
         })
             //Call History
         .when("/call-history-list",{
             templateUrl: "client/views/call_history/call_history_list.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('CallHistoryListController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/call-history-detail/:id",{
             templateUrl: "client/views/call_history/call_history_detail.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('CallHistoryDetailController'); // Resolve promise and load before view
                 }]
             }
         })
         // redirect
        //company info
        .when("/company-info",{
            templateUrl: "client/views/manage_system/company_info/company_info.html",
            resolve: {
                loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                    return $ocLazyLoad.load('CompanyInfoController'); // Resolve promise and load before view
                }]
            }
        })
        //rate
        .when("/rate",{
            templateUrl: "client/views/manage_system/rate/rate.html",
            resolve: {
                loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                    return $ocLazyLoad.load('RateController'); // Resolve promise and load before view
                }]
            }
        })
        //payment method
        .when("/payment-method",{
            templateUrl: "client/views/manage_system/payment_method/payment_method_list.html",
            resolve: {
                loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                    return $ocLazyLoad.load('PaymentMethodListController'); // Resolve promise and load before view
                }]
            }
        })
        .when("/payment-method-add",{
            templateUrl: "client/views/manage_system/payment_method/payment_method_add.html",
            resolve: {
                loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                    return $ocLazyLoad.load('PaymentMethodAddController'); // Resolve promise and load before view
                }]
            }
        })
        .when("/payment-method-edit",{
            templateUrl: "client/views/manage_system/payment_method/payment_method_edit.html",
            resolve: {
                loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                    return $ocLazyLoad.load('PaymentMethodEditController'); // Resolve promise and load before view
                }]
            }
        })
        //user group
        .when("/user-group",{
            templateUrl: "client/views/manage_system/user_group/user_group_list.html",
            resolve: {
                loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                    return $ocLazyLoad.load('UserGroupListController'); // Resolve promise and load before view
                }]
            }
        })
        .when("/user-group-add",{
            templateUrl: "client/views/manage_system/user_group/user_group_add.html",
            resolve: {
                loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                    return $ocLazyLoad.load('UserGroupAddController'); // Resolve promise and load before view
                }]
            }
        })
        .when("/user-group-edit/:id",{
            templateUrl: "client/views/manage_system/user_group/user_group_edit.html",
            resolve: {
                loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                    return $ocLazyLoad.load('UserGroupEditController'); // Resolve promise and load before view
                }]
            }
        })
         // prescription
        .when("/prescription-list",{
            templateUrl: "client/views/prescription/prescriotion_list.html",
            resolve: {
                loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                    return $ocLazyLoad.load('PrescriptionListController'); // Resolve promise and load before view
                }]
            }
        })
        .when("/prescription-detail/:id",{
             templateUrl: "client/views/prescription/prescription_detail.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('PrescriptionDetailController'); // Resolve promise and load before view
                 }]
             }
        })
         //paraclinial
        .when("/paraclinical",{
            templateUrl: "client/views/paraclinical/paraclinical_list.html",
            resolve: {
                loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                    return $ocLazyLoad.load('ParaclinicalListController'); // Resolve promise and load before view
                }]
            }
        })
        .when("/paraclinical-detail/:id",{
             templateUrl: "client/views/paraclinical/paraclinical_detail.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('ParaclinicalDetailController'); // Resolve promise and load before view
                 }]
             }
        })
          //Medical support
         //ICD
        .when("/icd",{
            templateUrl: "client/views/medical_support/icd_code/icd_list.html",
            resolve: {
                loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                    return $ocLazyLoad.load('ICDListController'); // Resolve promise and load before view
                }]
            }
        })
         .when("/icd/add",{
             templateUrl: "client/views/medical_support/icd_code/icd_add.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('ICDAddController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/icd/:id",{
             templateUrl: "client/views/medical_support/icd_code/icd_detail.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('ICDDetailController'); // Resolve promise and load before view
                 }]
             }
         })
         .when("/icd/:id/edit",{
             templateUrl: "client/views/medical_support/icd_code/icd_edit.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('ICDEditController'); // Resolve promise and load before view
                 }]
             }
         })

         //symptom
         .when("/symptom",{
             templateUrl: "client/views/medical_support/symptom/symptom_list.html",
             resolve: {
                 loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                     return $ocLazyLoad.load('SymptomListController'); // Resolve promise and load before view
                 }]
             }
         })
        /*.otherwise({
            redirectTo: '/'
        });*/

    $httpProvider.interceptors.push("httpService");


});

app.controller("TypeaheadDemoCtrl",function($scope,$http,$location){

});
