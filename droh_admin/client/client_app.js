var app = angular
  .module('myApp', [
    'ngRoute',
    'ngCookies',
    'ngPrint',
    'ui.select2',
    'ui.bootstrap',
    'ngMaterial',
    'thatisuday.ng-image-gallery',
    'ngImgCrop',
    'oc.lazyLoad',
    'angular-md5',
    'easypiechart',
    'ngSanitize',
    'textAngular',
    'ngStorage',
    'autocomplete',
    'ui.select',
    'chart.js',
    'ngFileUpload',
    'angularUtils.directives.dirPagination'
  ])
  .run([
    '$rootScope',
    '$location',
    'aclService',
    '$storageService',
    '$cookieStore',
    '$cookies',
    function($rootScope, $location, $acl, $storageService, $cookieStore, $cookies) {
      $rootScope.$on('$routeChangeStart', function(event, next) {
        //event.preventDefault();
        //var permission = next.$$route.alias || '';
        //$storageService.setLocalStorage('url_alias', permission);
      });
    }
  ]);

app.filter('ageFilter', function() {
  function calculateAge(birthday) {
    // birthday is a date
    var ageDifMs = Date.now() - new Date(birthday).getTime();
    var ageDate = new Date(ageDifMs); // miliseconds from epoch
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  }

  function monthDiff(d1, d2) {
    if (d1 < d2) {
      var months = d2.getMonth() - d1.getMonth();
      return months <= 0 ? 0 : months;
    }
    return 0;
  }
  return function(birthdate) {
    var age = 0;
    if (birthdate) {
      age = calculateAge(birthdate);
      if (age == 0) return monthDiff(birthdate, new Date()) + ' months';
    }

    return age;
  };
});

app.filter('longTextFilter', function() {
  function replaceText(originValue) {
    // birthday is a date
    var newStr = '';
    if (originValue) {
      newStr = originValue;
      if (originValue.length > 100) {
        newStr = originValue.substring(0, 100);
        newStr = newStr + '...';
      }
    }

    return newStr;
  }

  return function(originValue) {
    return replaceText(originValue);
  };
});

app.config(function($httpProvider, $routeProvider, $ocLazyLoadProvider, uiSelectConfig, $mdDateLocaleProvider) {
  uiSelectConfig.theme = 'bootstrap';
  $httpProvider.interceptors.push('httpService');

  $mdDateLocaleProvider.formatDate = function(date) {
    return moment(date).format('DD-MM-YYYY');
  };

  $ocLazyLoadProvider.config({
    debug: false, // For debugging 'true/false'
    events: true, // For Event 'true/false'
    modules: [
      {
        name: 'angular-c3',
        files: ['client/directives/c3.directive.js']
      },
      {
        // Login in controller
        name: 'SigninFormController', //
        files: ['client/views/login/SigninFormController.js']
      },
      {
        // DaskBoard
        name: 'DashBoardController', //
        files: ['client/views/dashboard/DashBoardController.js']
      },
      // Profile
      {
        name: 'ProfileController',
        files: ['client/views/profile/ProfileController.js']
      },
      // Question
      {
        name: 'QuestionListController',
        files: ['client/views/question_answer/QuestionListController.js']
      },
      {
        name: 'AccessQuestionController',
        files: ['client/views/question_answer/AccessQuestionController.js']
      },
      {
        name: 'QuestionAddController',
        files: ['client/views/question_answer/QuestionAddController.js']
      },
      // User managerment
      // Admin
      {
        name: 'AdminListController',
        files: ['client/views/user_management/admin/AdminListController.js']
      },
      {
        name: 'AdminEditController',
        files: ['client/views/user_management/admin/AdminEditController.js']
      },
      {
        name: 'AdminDetailController',
        files: ['client/views/user_management/admin/AdminDetailController.js']
      },
      {
        name: 'AdminAddController',
        files: ['client/views/user_management/admin/AdminAddController.js']
      },
      // Patient
      {
        name: 'PatientListController',
        files: ['client/views/user_management/patient/PatientListController.js']
      },
      {
        name: 'PatientEditController',
        files: ['client/views/user_management/patient/PatientEditController.js']
      },
      {
        name: 'PatientDetailController',
        files: ['client/views/user_management/patient/PatientDetailController.js']
      },
      {
        name: 'PatientAddController',
        files: ['client/views/user_management/patient/PatientAddController.js']
      },
      // Doctor
      {
        name: 'DoctorListController',
        files: ['client/views/user_management/doctor/DoctorListController.js']
      },
      {
        name: 'EditDoctorController',
        files: ['client/views/user_management/doctor/EditDoctorController.js']
      },
      {
        name: 'DoctorDetailController',
        files: ['client/views/user_management/doctor/DoctorDetailController.js']
      },
      {
        name: 'AddDoctorController',
        files: ['client/views/user_management/doctor/AddDoctorController.js']
      },
      // Staff
      {
        name: 'StaffListController',
        files: ['client/views/user_management/staff/StaffListController.js']
      },
      {
        name: 'StaffEditController',
        files: ['client/views/user_management/staff/StaffEditController.js']
      },
      {
        name: 'StaffDetailController',
        files: ['client/views/user_management/staff/StaffDetailController.js']
      },
      {
        name: 'StaffAddController',
        files: ['client/views/user_management/staff/StaffAddController.js']
      },
      // Shipper
      {
        name: 'ShipperListController',
        files: ['client/views/user_management/shipper/ShipperListController.js']
      },
      {
        name: 'ShipperEditController',
        files: ['client/views/user_management/shipper/ShipperEditController.js']
      },
      {
        name: 'ShipperDetailController',
        files: ['client/views/user_management/shipper/ShipperDetailController.js']
      },
      {
        name: 'ShipperAddController',
        files: ['client/views/user_management/shipper/ShipperAddController.js']
      },
      //group user
      {
        name: 'GroupUserListCtrl',
        files: ['client/views/user_management/group/groupUserCtrl.js']
      },
      {
        name: 'ListUserInGroups',
        files: ['client/views/user_management/group/userInGroupCtrl.js']
      },

      //Manage System
      // Company Info
      {
        name: 'CompanyInfoController',
        files: ['client/views/manage_system/company_info/CompanyInfoController.js']
      },
      // Advertisement
      {
        name: 'AdvertisementController',
        files: ['client/views/manage_system/qc/list.js']
      },
      {
        name: 'AdvertisementFormCtrl',
        files: ['client/views/manage_system/qc/form.js']
      },
      // =====>  Payments <======
      // Epay
      {
        name: 'PaymentsEpayController',
        files: ['client/views/manage_system/payments/epay/list.js']
      },
      //Payment Method
      {
        name: 'PaymentMethodListController',
        files: ['client/views/manage_system/payment_method/PaymentMethodListController.js']
      },
      {
        name: 'PaymentMethodEditController',
        files: ['client/views/manage_system/payment_method/PaymentMethodEditController.js']
      },
      {
        name: 'PaymentMethodAddController',
        files: ['client/views/manage_system/payment_method/PaymentMethodAddController.js']
      },
      // Rate
      {
        name: 'RateController',
        files: ['client/views/manage_system/rate/RateController.js']
      },
      //Rate service 
      {
        name: 'RateServiceController',
        files: ['client/views/manage_system/rate-service/RateServiceController.js']
      },
      // User Groupp
      {
        name: 'UserGroupAddController',
        files: ['client/views/manage_system/user_group/UserGroupAddController.js']
      },
      {
        name: 'UserGroupEditController',
        files: ['client/views/manage_system/user_group/UserGroupEditController.js']
      },
      {
        name: 'UserGroupListController',
        files: ['client/views/manage_system/user_group/UserGroupListController.js']
      },
      {
        name: 'AccessPermissionController',
        files: [
          'client/views/manage_system/user_group/AccessPermissionController.js',
          'client/services/constantService.js',
          // "client/services/commonService.js",
          'client/services/groupUserService.js'
        ]
      },
      // User role
      {
        name: 'RoleController',
        files: ['client/views/manage_system/role/RoleController.js']
      },
      {
        name: 'PermissionController',
        files: ['client/views/manage_system/permission/PermissionController.js']
      },
      //Category
      //Doctor title
      {
        name: 'DoctorTitleListController',
        files: ['client/views/category/doctor_title/DoctorTitleListController.js']
      },
      {
        name: 'DoctorTitleEditController',
        files: ['client/views/category/doctor_title/DoctorTitleEditController.js']
      },
      {
        name: 'DoctorTitleDetailController',
        files: ['client/views/category/doctor_title/DoctorTitleDetailController.js']
      },
      {
        name: 'DoctorTitleAddController',
        files: ['client/views/category/doctor_title/DoctorTitleAddController.js']
      },
      //Specicality
      {
        name: 'SpecialityAddController',
        files: ['client/views/category/speciality/SpecialityAddController.js']
      },
      {
        name: 'SpecialityDetailController',
        files: ['client/views/category/speciality/SpecialityDetailController.js']
      },
      {
        name: 'SpecialityEditController',
        files: ['client/views/category/speciality/SpecialityEditController.js']
      },
      {
        name: 'SpecialitiesController',
        files: ['client/views/category/speciality/SpecialitiesController.js']
      },
      // Call History
      {
        name: 'CallHistoryListController',
        files: ['client/views/call_history/CallHistoryListController.js']
      },
      {
        name: 'CallHistoryDetailController',
        files: ['client/views/call_history/CallHistoryDetailController.js']
      },
      // Chat
      {
        name: 'ChatHistoryListController',
        files: ['client/views/call_history/ChatHistoryListController.js']
      },
      // gallery
      {
        name: 'galleryController',
        files: ['client/views/gallery/galleryController.js']
      },
      {
        name: 'listController',
        files: ['client/views/list/listController.js']
      },
      //Sale Prescription
      {
        name: 'PrescriptionListController',
        files: ['client/views/sale_prescription/SalePrescriptionController.js']
      },
      // Doctor Prescription
      {
        name: 'DoctorPrescriptionList',
        files: ['client/views/prescription/PrescriptionListController.js']
      },
      {
        name: 'PrescriptionDetailController',
        files: ['client/views/prescription/PrescriptionDetailController.js']
      },
      {
        name: 'PrescriptionEditController',
        files: ['client/views/prescription/PrescriptionEditController.js']
      },
      {
        name: 'PrescriptionAddnewController',
        files: ['client/views/prescription/PrescriptionAddnewController.js']
      },
      //new prescription
      // {
      //   name: "PrescriptionNewCtrl",
      //   files: ["client/views/prescription_new/listCtrl.js"]
      // },
      {
        name: 'DetailPrescriptionCtrl',
        files: ['client/views/prescription_new/formCtrl.js']
      },
      //Paraclinical
      {
        name: 'ParaclinicalListController',
        files: ['client/views/paraclinical/ParaclinicalListController.js']
      },
      {
        name: 'OutHospitalParaclinicalListController',
        files: ['client/views/paraclinical/out_hospital/OutHospitalParaclinicalListController.js']
      },
      {
        name: 'ParaclinicalDetailController',
        files: ['client/views/paraclinical/ParaclinicalDetailController.js']
      },
      {
        name: 'ParaclinicalEditController',
        files: ['client/views/paraclinical/ParaclinicalEditController.js']
      },
      //Medical Support
      // ICD
      {
        name: 'ICDListController',
        files: ['client/views/medical_support/icd_code/ICDListController.js']
      },
      {
        name: 'ICDDetailController',
        files: ['client/views/medical_support/icd_code/ICDDetailController.js']
      },
      {
        name: 'ICDEditController',
        files: ['client/views/medical_support/icd_code/ICDEditController.js']
      },
      {
        name: 'ICDAddController',
        files: ['client/views/medical_support/icd_code/ICDAddController.js']
      },
      // Symptom
      {
        name: 'SymptomListController',
        files: ['client/views/medical_support/symptom/SymptomListController.js']
      },
      // Manage Report
      {
        name: 'SaleReportController',
        files: ['client/views/manage_report/SaleReportController.js']
      },
      {
        name: 'ServiceReportController',
        files: ['client/views/manage_report/ServiceReportController.js']
      },
      {
        name: 'UserReportController',
        files: ['client/views/manage_report/UserReportController.js']
      },
      {
        name: 'NotificationController',
        files: ['client/views/manage_system/notification/NotificationController.js']
      },
      {
        name: 'ScheduleAppointmentReportController',
        files: ['client/views/manage_report/schedule_appointment/ScheduleAppointmentReportController.js']
      },
      {
        name: 'ScheduleAppointmentNewReportController',
        files: ['client/views/manage_report/schedule_appointment_new/ScheduleAppointmentNewReportController.js']
      },
      {
        name: 'PromotionReportController',
        files: ['client/views/manage_report/PromotionReportController.js']
      },
      {
        name: 'UrboxReportController',
        files: ['client/views/manage_report/urbox/UrboxReportController.js']
      },
      // OH Manage
      {
        name: 'AddCreditController',
        files: ['client/views/manage_card/AddCreditController.js']
      },
      // Promotion Manage
      {
        name: 'PromotionCodeListController',
        files: ['client/views/manage_promotion/PromotionCodeListController.js']
      },
      {
        name: 'PromotionCodeDetailController',
        files: ['client/views/manage_promotion/PromotionCodeDetailController.js']
      },
      {
        name: 'PromotionCodeAddnewController',
        files: ['client/views/manage_promotion/PromotionCodeAddnewController.js']
      },
      {
        name: 'PromotionCodeEditController',
        files: ['client/views/manage_promotion/PromotionCodeEditController.js']
      },
      {
        name: 'OHCardController',
        files: ['client/views/manage_card/OHCardController.js']
      },
      {
        name: 'ScheduleListController',
        files: ['client/views/manage_appointment/schedule/ScheduleListController.js']
      },
      {
        name: 'ScheduleEditController',
        files: ['client/views/manage_appointment/schedule/ScheduleEditController.js']
      },

      //new module promotion

      {
        name: 'ModulePromotionCtrl',
        files: ['client/views/module_promotion/promotionListCtrl.js']
      },
      {
        name: 'PromotionFormCtrl',
        files: ['client/views/module_promotion/promotionFormCtrl.js']
      },

      {
        name: 'ListUsePromotionCtrl',
        files: ['client/views/module_promotion/listUsePromotionCtrl.js']
      },
      //voucher
      {
        name: 'VoucherListCtrl',
        files: ['client/views/module_voucher/voucherListCtrl.js']
      },
      {
        name: 'VoucherTypeListCtrl',
        files: ['client/views/module_voucher_type/voucherTypeListCtrl.js']
      },
      {
        name: 'VoucherDetailCtrl',
        files: ['client/views/module_voucher/voucherFormCtrl.js']
      },
      {
        name: 'VoucherTypeDetailCtrl',
        files: ['client/views/module_voucher_type/voucherTypeFormCtrl.js']
      },
      {
        name: 'ListBuyVoucherCtrl',
        files: ['client/views/module_voucher/listBuyCtrl.js']
      },

      // Appointment
      {
        name: 'ListAppointmentController',
        files: ['client/views/manage_appointment/appointment/ListAppointmentController.js']
      },
      {
        name: 'AppointmentDetailController',
        files: ['client/views/manage_appointment/appointment/AppointmentDetailController.js']
      },
      //Medical Service
      {
        name: 'ListMedicalServiceController',
        files: ['client/views/medical_service/ListMedicalServiceController.js']
      },
      //Health Service
      {
        name: 'ListHealthServiceController',
        files: ['client/views/manage_service/health_service/ListHealthServiceController.js']
      },
      {
        name: 'ListMysqlServiceController',
        files: ['client/views/manage_service/services/ListMysqlServiceController.js']
      },
      {
        name: 'EditMysqlServiceController',
        files: ['client/views/manage_service/services/edit/EditMysqlServiceController.js']
      },

      {
        name: 'AddHealthServiceController',
        files: ['client/views/manage_service/health_service/AddHealthServiceController.js']
      },
      {
        name: 'EditHealthServiceController',
        files: ['client/views/manage_service/health_service/EditHealthServiceController.js']
      },
      // Order
      {
        name: 'OrderListController',
        files: ['client/views/manage_service/order_service/OrderListController.js']
      },
      {
        name: 'OutOrderListController',
        files: ['client/views/manage_service/order_service/out_hospital/OutOrderListController.js']
      },
      {
        name: 'OrderEditController',
        files: ['client/views/manage_service/order_service/OrderEditController.js']
      },
      {
        name: 'OrderDetailController',
        files: ['client/views/manage_service/order_service/OrderDetailController.js']
      },
      {
        name: 'OrderFormController',
        files: ['client/views/manage_service/order_service/OrderFormController.js']
      },
      {
        name: 'ErrorcodeController',
        files: ['client/views/manage_system/errorcode/ErrorcodeController.js']
      },
      {
        name: 'HealthServiceDetailController',
        files: ['client/views/manage_service/health_service/HealthServiceDetailController.js']
      },
      {
        name: 'CreateOrderController',
        files: ['client/views/manage_service/order_service/create_order/CreateOrderController.js']
      },
      //TakeBlood Create Order
      {
        name: 'TakebloodCreateOrderController',
        files: ['client/views/manage_service/takeblood_service/order/create_order/TakebloodCreateOrderController.js']
      },
      //TakeBlood Order
      {
        name: 'TakeBloodOrderListController',
        files: ['client/views/manage_service/takeblood_service/order/TakeBloodOrderListController.js']
      },
      //TakeBlood Batch
      {
        name: 'BatchListController',
        files: ['client/views/manage_service/takeblood_service/batch/BatchListController.js']
      },
      {
        name: 'BatchDetailController',
        files: ['client/views/manage_service/takeblood_service/batch/BatchDetailController.js']
      },
      //TakeBlood Plan
      {
        name: 'PlanDetailController',
        files: ['client/views/manage_service/takeblood_service/plan/PlanDetailController.js']
      },
      //TakeBlood Setting
      {
        name: 'TakeBloodSettingController',
        files: ['client/views/manage_service/takeblood_service/setting/TakeBloodSettingController.js']
      },
      //TakeBlood List Homebase
      {
        name: 'HomebaseListController',
        files: ['client/views/manage_service/takeblood_service/homebase/HomebaseListController.js']
      },
      //TakeBlood Edit Homebase
      {
        name: 'HomebaseEditController',
        files: ['client/views/manage_service/takeblood_service/homebase/HomebaseEditController.js']
      },
      //TakeBlood Add Homebase
      {
        name: 'HomebaseAddController',
        files: ['client/views/manage_service/takeblood_service/homebase/HomebaseAddController.js']
      },
      //TakeBlood List team
      {
        name: 'TeamListController',
        files: ['client/views/manage_service/takeblood_service/team/TeamListController.js']
      },
      //TakeBlood Edit team
      {
        name: 'TeamEditController',
        files: ['client/views/manage_service/takeblood_service/team/TeamEditController.js']
      },
      //TakeBlood Edit team
      {
        name: 'TeamAddController',
        files: ['client/views/manage_service/takeblood_service/team/TeamAddController.js']
      },
      //TakeBlood List vehicle
      {
        name: 'VehicleListController',
        files: ['client/views/manage_service/takeblood_service/vehicle/VehicleListController.js']
      },
      //TakeBlood Edit vehicle
      {
        name: 'VehicleEditController',
        files: ['client/views/manage_service/takeblood_service/vehicle/VehicleEditController.js']
      },
      //TakeBlood Add vehicle
      {
        name: 'VehicleAddController',
        files: ['client/views/manage_service/takeblood_service/vehicle/VehicleAddController.js']
      },
      //Takeblood Edit Service
      {
        name: 'EditTakebloodServiceController',
        files: ['client/views/manage_service/takeblood_service/service/EditTakebloodServiceController.js']
      },
      //Takeblood List Service
      {
        name: 'ListServiceController',
        files: ['client/views/manage_service/takeblood_service/service/ListServiceController.js']
      },
      // New
      {
        name: 'VersionController',
        files: ['client/views/manage_system/version/VersionController.js']
      },
      {
        name: 'AclController',
        files: ['client/views/manage_system/acl/AclController.js']
      },
      {
        name: 'NewsController',
        files: ['client/views/category/news/NewsController.js', 'client/services/newService.js']
      },
      {
        name: 'AddNewsController',
        files: ['client/views/category/news/AddNewController.js', 'client/services/newService.js']
      },
      {
        name: 'EditNewController',
        files: ['client/views/category/news/EditNewController.js', 'client/services/newService.js']
      },
      {
        name: 'InvoiceListController',
        files: ['client/views/manage_invoice/InvoiceListController.js']
      },
      {
        name: 'InvoiceFormController',
        files: ['client/views/manage_invoice/InvoiceFormController.js']
      },
      {
        name: 'ServiceDiscountPolicyController', //
        files: [
          '/client/views/module_promotion/examination_discount/serviceDiscountPolicyController.js',
          'client/views/module_promotion/examination_discount/serviceDiscountFormController.js'
        ]
      },
      {
        name: 'PaymentController', //
        files: ['client/views/payment/paymentController.js']
      },
      {
        name: 'ReportExamController',
        files: ['client/views/manage_report/examination/ReportExamController.js']
      },
      {
        name: 'ReportOutHospitalController',
        files: ['client/views/manage_report/out_hospital/reportOutHospitalController.js']
      },
      {
        name: 'SeriesExamController',
        files: ['client/views/series_exam/SeriesExamController.js']
      },
      {
        name: 'OTPController',
        files: ['/client/views/otp/OtpController.js']
      },
      {
        name: 'SignUpController',
        files: ['client/views/user_management/sign_up/SignUpController.js']
      },
      {
        name: 'HisPointController',
        files: ['client/views/his_point/HisPointController.js']
      },
      {
        name: 'SearchVoucherCtrl',
        files: ['client/views/search_voucher/SearchVoucherCtrl.js']
      },
      {
        name: 'EventController',
        files: ['/client/views/foundation/event/eventController.js']
      },
      {
        name: 'HistoryController',
        files: ['client/views/foundation/history/historyController.js']
      },
      {
        name: 'ScheduleDonateController',
        files: ['client/views/foundation/schedule_donate/ScheduleDonateController.js']
      },
      {
        name: 'FoundationAccountController',
        files: ['client/views/foundation/account/FoundationAccountController.js']
      },
      {
        name: 'AccessConclusionController',
        files: ['/client/views/manage_service/conclusion/AccessConclusionController.js']
      },
      {
        name: 'ScheduleAppointmentController',
        files: ['client/views/schedule_appointment/ScheduleAppointmentController.js']
      },
      {
        name: 'CreateScheduleAppointmentController',
        files: ['client/views/schedule_appointment/create_schedule/CreateScheduleAppointmentController.js']
      },

      /* --------------------------------- REPORT --------------------------------- */
      {
        name: 'InvoiceReportController',
        files: ['client/views/manage_report/InvoiceReportController.js']
      },
      {
        name: 'BalanceReportController',
        files: ['client/views/manage_report/account_balance_report/BalanceReportController.js']
      },
      {
        name: 'ExaminationReportController',
        files: ['client/views/manage_report/ExaminationReportController.js']
      },
      {
        name: 'CardReportController',
        files: ['client/views/manage_report/card/CardReportController.js']
      },
      {
        name: 'ReportDebitController',
        files: ['client/views/manage_report/debit/ReportDebitController.js']
      },
      {
        name: 'ReportDebitWithdrawController',
        files: ['client/views/manage_report/debit_withdraw_group_by_creator/ReportDebitController.js']
      },
      {
        name: 'SMSReportController',
        files: ['client/views/manage_report/sms/SMSReportController.js']
      },
      {
        name: 'ReportServiceController',
        files: ['client/views/manage_report/service/ReportServiceController.js']
      },
      {
        name: 'ReportTakebloodController',
        files: ['client/views/manage_report/takeblood/ReportTakebloodController.js']
      },
      {
        name: 'FeedbackController',
        files: ['client/views/manage_service/takeblood_service/feedback/FeedbackController.js']
      },
      {
        name: 'AccoutingReportController',
        files: ['client/views/manage_report/accounting/ReportAccountingController.js']
      },
      {
        name: 'ChatReportController',
        files: ['client/views/call_history/chat_report/ChatReportController.js']
      },
      {
        name: 'CashInReportController',
        files: ['client/views/manage_report/cash_in_report/CashInReportController.js']
      },
      {
        name: 'CodReportController',
        files: ['client/views/manage_report/CodReport/CodReportController.js']
      },
      {
        name: 'OrderStatusReportController',
        files: ['client/views/manage_report/OrderStatusReportController.js']
      },
      {
        name: 'PrescriptionReportController',
        files: ['client/views/manage_report/prescription/PrescriptionReportController.js']
      },
      {
        name: 'ImportServiceController',
        files: ['client/views/manage_service/order_service/import_service/ImportServiceController.js']
      },
      {
        name: 'CodReportController',
        files: ['client/views/manage_report/CodReport/CodReportController.js']
      },
      {
        name: 'CodPrescriptionReportController',
        files: ['client/views/manage_report/cod_prescription/CodPrescriptionReportController.js']
      },
      {
        name: 'OrderStatusReportController',
        files: ['client/views/manage_report/OrderStatusReportController.js']
      },
      {
        name: 'ChatServiceReportController',
        files: ['client/views/manage_report/chat_service/ChatServiceReportController.js']
      },
      {
        name: 'CashierTopupReportController',
        files: ['client/views/manage_report/cashier_topup_report/CashierTopupReportController.js']
      },
      {
        name: 'CodGeneralReportController',
        files: ['client/views/manage_report/cod_general/CodGeneralReportController.js']
      },
      /* --------------------------------- REPORT --------------------------------- */
      //@byNamTran
      {
        name: 'ImportProfileController',
        files: ['client/views/manage_service/order_service/import_profile/ImportProfileController.js']
      },
      //@byKhangTran
      {
        name: 'CheckoutPayment',
        files: ['client/views/manage_system/checkout_payment/index.js']
      },
      // {
      //   name: "SalePrescriptionController",
      //   files: ["client/views/sale_prescription/SalePrescriptionController.js"]
      // },
      {
        name: 'InputPrescriptionController',
        files: ['client/views/sale_prescription/InputPrescriptionController.js']
      },
      {
        name: 'DrugstoreListController',
        files: ['client/views/drugstore/DrugstoreListController.js']
      },
      //@byNamTran
      {
        name: 'SearchPatientUngBuouController',
        files: ['client/views/schedule_appointment/search_patient_ungbuou/SearchPatientUngBuouController.js']
      },
      {
        name: 'HisSearchInfoPatientController',
        files: ['client/views/HIS/HIS_payment/HisSearchInfoController.js']
      },
      {
        name: 'ExportExcelController',
        files: ['client/views/export_excel/ExportExcelController.js']
      },
      {
        name: 'SearchHisProfilesController',
        files: ['client/views/HIS/his_profile/SearchHisProfilesController.js']
      },
      {
        name: 'ReportOverall',
        files: ['client/views/report_overall/ReportOverallController.js']
      }, 
      {
        name: 'CodGeneralReportDrohController',
        files: ['client/views/manage_report/cod_general_droh/CodGeneralReportDrohController.js']
      },
      /* --------------------------------- DICE GAME --------------------------------- */
      {
        name: 'GamerController',
        files: ['client/views/dice_game/gamer/GamerController.js']
      },
      {
        name: 'DiceSettingController',
        files: ['client/views/dice_game/dice_settings/DiceSettingController.js']
      },
      {
        name: 'DiceGiftController',
        files: ['client/views/dice_game/gift/DiceGiftController.js']
      },
      {
        name: 'GiftReportController',
        files: ['client/views/dice_game/gift_report/GiftReportController.js']
      },
      {
        name: 'TurnHistoryController',
        files: ['client/views/dice_game/turn_history/TurnHistoryController.js']
      },
      //TakeBlood Edit Homebase
      {
        name: 'DiceGiftAddController',
        files: ['client/views/dice_game/gift/add_new/DiceGiftAddController.js']
      },
      //TakeBlood Add Homebase
      {
        name: 'DiceGiftEditController',
        files: ['client/views/dice_game/gift/edit/DiceGiftEditController.js']
      },
      {
        name: 'GiftReportDayController',
        files: ['client/views/dice_game/gift_report_day/GiftReportDayController.js']
      },
      /* --------------------------------- DICE GAME --------------------------------- */
      {
        name: 'DebitCreditNoi4Controller',
        files: ['client/views/debit_noi_4/DebitCreditNoi4Controller.js']
      },
      {
        name: 'DebitCreditController',
        files: ['client/views/manage_card/debit_credit/DebitCreditController.js']
      },
      // ------------------ SEND SMS FOR SALE -----------------
      {
        name: 'SendSMSController',
        files: ['client/views/manage_system/send_sms/list.js']
      },
      {
        name: 'LogController',
        files: ['client/views/log/LogController.js']
      },
      {
        name: 'ViewBADTController',
        files: ['client/views/user_management/view_badt/ViewBADTController.js']
      },
      {
        name: 'WithdrawController',
        files: ['client/views/refund_withdraw/withdraw/WithdrawController.js']
      },
      {
        name: 'RefundTopUpController',
        files: ['client/views/refund_withdraw/refund_topup/RefundTopUpController.js']
      },
      {
        name: 'AutoPayServiceConfigCtrl_SetupAccount',
        files: ['client/views/manage_system/auto_pay_service_config/setup/content.js']
      },
      {
        name: 'AutoPayServiceConfigCtrl_Schedule',
        files: ['client/views/manage_system/auto_pay_service_config/schedule/content.js']
      },
      {
        name: 'ReturnReportController',
        files: ['client/views/manage_report/return_money/ReturnReportController.js']
      },
      {
        name: 'HistoryCreditController',
        files: ['client/views/manage_card/history_credit/HistoryCreditController.js']
      },
      {
        name: 'BankListController',
        files: ['client/views/refund_withdraw/bank_info/BankListController.js']
      },
      {
        name: 'DoctorScheduleListController',
        files: ['client/views/manage_call_schedule/doctor_schedule/list/DoctorScheduleListController.js']
      },

      /* --------------------------- Video Call Schedule -------------------------- */
      {
        name: 'VideoCallScheduleController',
        files: ['client/views/video_call_schedule/VideoCallScheduleController.js']
      },
      {
        name : "CashierReportController",
        files : ['client/views/manage_report/cashier_report/CashierReportController.js']
      },
      {
        name : "OutHospitalReportController",
        files : ['client/views/manage_report/manage_out_hospital/OutHospitalReportController.js']
      }
    ]
  });
  // Register
  $routeProvider
    .when('/', {
      templateUrl: '/client/views/login/login.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SigninFormController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/main', {
      templateUrl: '/client/views/dashboard/main.html',
      //templateUrl: "/client/views/dashboard/dashboard.html",
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DashBoardController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/profile/:id', {
      templateUrl: 'client/views/profile/profile.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ProfileController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //question
    .when('/question-list', {
      templateUrl: 'client/views/question_answer/question_view.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('QuestionListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/question-access/:id', {
      templateUrl: 'client/views/question_answer/access_question.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AccessQuestionController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/question-add', {
      templateUrl: 'client/views/question_answer/question_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('QuestionAddController'); // Resolve promise and load before view
          }
        ]
      }
    })
    // doctor
    .when('/doctor-list', {
      templateUrl: 'client/views/user_management/doctor/doctor_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DoctorListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/doctor-detail/:id', {
      templateUrl: 'client/views/user_management/doctor/doctor_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DoctorDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/doctor-add', {
      templateUrl: 'client/views/user_management/doctor/doctor_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AddDoctorController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/doctor-edit/:id', {
      templateUrl: 'client/views/user_management/doctor/doctor_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('EditDoctorController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //staff
    .when('/staff-list', {
      templateUrl: 'client/views/user_management/staff/staff_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('StaffListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/staff-detail/:id', {
      templateUrl: 'client/views/user_management/staff/staff_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('StaffDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/staff-edit/:id', {
      templateUrl: 'client/views/user_management/staff/staff_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('StaffEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/staff-add', {
      templateUrl: 'client/views/user_management/staff/staff_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('StaffAddController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //shipper
    .when('/shipper-list', {
      templateUrl: 'client/views/user_management/shipper/shipper_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ShipperListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/shipper-detail/:id', {
      templateUrl: 'client/views/user_management/shipper/shipper_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ShipperDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/shipper-edit/:id', {
      templateUrl: 'client/views/user_management/shipper/shipper_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ShipperEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/shipper-add', {
      templateUrl: 'client/views/user_management/shipper/shipper_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ShipperAddController'); // Resolve promise and load before view
          }
        ]
      }
    })
    // patient
    .when('/patient-list', {
      templateUrl: 'client/views/user_management/patient/patient_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PatientListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/patient-add', {
      templateUrl: 'client/views/user_management/patient/patient_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PatientAddController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/patient-edit/:id', {
      templateUrl: 'client/views/user_management/patient/patient_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PatientEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/patient-detail/:id', {
      templateUrl: 'client/views/user_management/patient/patient_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PatientDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //Admin
    .when('/admin-list', {
      templateUrl: 'client/views/user_management/admin/admin_list.html',
      data: {
        myparam: 1
      },
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AdminListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/admin-add', {
      templateUrl: 'client/views/user_management/admin/admin_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AdminAddController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/admin-edit/:id', {
      templateUrl: 'client/views/user_management/admin/admin_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AdminEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/admin-detail/:id', {
      templateUrl: 'client/views/user_management/admin/admin_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AdminDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //groups user
    .when('/groups', {
      templateUrl: 'client/views/user_management/group/groupUser.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('GroupUserListCtrl');
          }
        ]
      }
    })
    .when('/user/in-group/:id', {
      templateUrl: 'client/views/user_management/group/groupUserFrom.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ListUserInGroups');
          }
        ]
      }
    })

    // specialities
    .when('/specialities-list', {
      templateUrl: 'client/views/category/speciality/specialities_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SpecialitiesController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/speciality-add', {
      templateUrl: ' client/views/category/speciality/speciality_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SpecialityAddController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/speciality-detail/:id', {
      templateUrl: 'client/views/category/speciality/speciality_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SpecialityDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/speciality-edit/:id', {
      templateUrl: 'client/views/category/speciality/speciality_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SpecialityEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    // doctor title
    .when('/doctor-title-list/', {
      templateUrl: 'client/views/category/doctor_title/doctor_title_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DoctorTitleListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/doctor-title-add/', {
      templateUrl: 'client/views/category/doctor_title/doctor_title_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DoctorTitleAddController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/doctor-title-edit/:id', {
      templateUrl: 'client/views/category/doctor_title/doctor_title_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DoctorTitleEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/doctor-title-detail/:id', {
      templateUrl: 'client/views/category/doctor_title/doctor_title_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DoctorTitleDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //Call History
    .when('/call-history-list', {
      templateUrl: 'client/views/call_history/call_history_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('CallHistoryListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/call-history-detail/:id', {
      templateUrl: 'client/views/call_history/call_history_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('CallHistoryDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //Chat History
    .when('/chat-list', {
      templateUrl: 'client/views/call_history/chat_history_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ChatHistoryListController'); // Resolve promise and load before view
          }
        ]
      }
    })

    .when('/report-user-chat-list', {
      templateUrl: 'client/views/call_history/chat_history_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ChatHistoryListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    // redirect
    //company info
    .when('/company-info', {
      templateUrl: 'client/views/manage_system/company_info/company_info.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('CompanyInfoController'); // Resolve promise and load before view
          }
        ]
      }
    })
    // advertisement
    .when('/advertisement-list', {
      templateUrl: 'client/views/manage_system/qc/list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AdvertisementController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/advertisement/:id', {
      templateUrl: 'client/views/manage_system/qc/form.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AdvertisementFormCtrl');
          }
        ]
      }
    })
    // ========> Payments <=======
    // Epay
    .when('/payments/epay', {
      templateUrl: 'client/views/manage_system/payments/epay/list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PaymentsEpayController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //rate
    .when('/rate', {
      templateUrl: 'client/views/manage_system/rate/rate.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('RateController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //rate service 
    .when('/rate-service', {
      templateUrl: 'client/views/manage_system/rate-service/rate-service.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('RateServiceController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //payment method
    .when('/payment-method', {
      templateUrl: 'client/views/manage_system/payment_method/payment_method_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PaymentMethodListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/payment-method-add', {
      templateUrl: 'client/views/manage_system/payment_method/payment_method_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PaymentMethodAddController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/payment-method-edit', {
      templateUrl: 'client/views/manage_system/payment_method/payment_method_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PaymentMethodEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //user group
    .when('/user-group', {
      templateUrl: 'client/views/manage_system/user_group/user_group_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('UserGroupListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    // send sms
    .when('/send-sms', {
      templateUrl: 'client/views/manage_system/send_sms/list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SendSMSController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/user-group-add', {
      templateUrl: 'client/views/manage_system/user_group/user_group_add.html',
      alias: 'manage_system.user_group.add',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('UserGroupAddController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/user-group-edit/:id', {
      templateUrl: 'client/views/manage_system/user_group/user_group_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('UserGroupEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/user-group-permission', {
      templateUrl: 'client/views/manage_system/user_group/access_permission.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AccessPermissionController'); // Resolve promise and load before view
          }
        ]
      }
    })
    // user role
    .when('/roles/:tmpl?', {
      templateUrl: 'client/views/manage_system/role/role.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('RoleController'); // Resolve promise and load before view
          }
        ]
      }
    })
    // user role
    .when('/acl', {
      templateUrl: 'client/views/manage_system/acl/acl.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AclController');
          }
        ]
      }
    })
    // user role
    .when('/permissions/:tmpl?/:page?', {
      templateUrl: 'client/views/manage_system/permission/permission.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PermissionController'); // Resolve promise and load before view
          }
        ]
      }
    })
    // doctor prescription
    .when('/doctor-prescription-list', {
      templateUrl: 'client/views/prescription/prescription_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DoctorPrescriptionList'); // Resolve promise and load before view
          }
        ]
      }
    })
    // sale prescription
    .when('/prescription-list', {
      templateUrl: 'client/views/sale_prescription/sale_prescription_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PrescriptionListController'); // Resolve promise and load before view
          }
        ]
      }
      // templateUrl: "client/views/prescription-new/list.html",
      // resolve: {
      //   loadMyCtrl: [
      //     "$ocLazyLoad",
      //     function($ocLazyLoad) {
      //       return $ocLxazyLoad.load("PrescriptionNewCtrl"); // Resolve promise and load before view
      //     }
      //   ]
      // }
    })
    .when('/prescription-detail/:id', {
      templateUrl: 'client/views/prescription/prescription_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PrescriptionDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/prescription-edit/:id', {
      templateUrl: 'client/views/prescription/prescription_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PrescriptionEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/prescription-addnew', {
      templateUrl: 'client/views/prescription/prescription_addnew.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PrescriptionAddnewController'); // Resolve promise and load before view
          }
        ]
      }
    })

    // .when("/new-prescription", {
    //   templateUrl: "client/views/prescription_new/list.html",
    //   resolve: {
    //     loadMyCtrl: [
    //       "$ocLazyLoad",
    //       function($ocLazyLoad) {
    //         return $ocLazyLoad.load("PrescriptionNewCtrl"); // Resolve promise and load before view
    //       }
    //     ]
    //   }
    // })
    .when('/detail-prescription/:id', {
      templateUrl: 'client/views/prescription_new/form.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DetailPrescriptionCtrl'); // Resolve promise and load before view
          }
        ]
      }
    })

    //paraclinial
    .when('/paraclinical', {
      templateUrl: 'client/views/paraclinical/paraclinical_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ParaclinicalListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/out-paraclinical', {
      templateUrl: 'client/views/paraclinical/out_hospital/paraclinical_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('OutHospitalParaclinicalListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/paraclinical-detail/:id', {
      templateUrl: 'client/views/paraclinical/paraclinical_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ParaclinicalDetailController');
          }
        ]
      }
    })
    .when('/paraclinical-edit/:id', {
      templateUrl: 'client/views/paraclinical/paraclinical_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ParaclinicalEditController');
          }
        ]
      }
    })
    //Medical support
    //ICD
    .when('/icd', {
      templateUrl: 'client/views/medical_support/icd_code/icd_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ICDListController');
          }
        ]
      }
    })
    .when('/icd/add', {
      templateUrl: 'client/views/medical_support/icd_code/icd_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ICDAddController');
          }
        ]
      }
    })
    .when('/icd/:id', {
      templateUrl: 'client/views/medical_support/icd_code/icd_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ICDDetailController');
          }
        ]
      }
    })
    .when('/icd/:id/edit', {
      templateUrl: 'client/views/medical_support/icd_code/icd_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ICDEditController');
          }
        ]
      }
    })
    //symptom
    .when('/symptom', {
      templateUrl: 'client/views/medical_support/symptom/symptom_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SymptomListController');
          }
        ]
      }
    })

    //***************************************** REPORT *****************************************/
    .when('/user-report', {
      templateUrl: 'client/views/manage_report/user_report.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('UserReportController');
          }
        ]
      }
    })
    .when('/sale-report', {
      templateUrl: 'client/views/manage_report/sale_report.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SaleReportController');
          }
        ]
      }
    })
    .when('/service-report', {
      templateUrl: 'client/views/manage_report/service_report.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ServiceReportController');
          }
        ]
      }
    })
    .when('/examination-report', {
      templateUrl: 'client/views/manage_report/container_examination.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ExaminationReportController');
          }
        ]
      }
    })
    .when('/report-exam', {
      templateUrl: 'client/views/manage_report/examination/report_exam_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ReportExamController');
          }
        ]
      }
    })
    .when('/report-out-hospital', {
      templateUrl: 'client/views/manage_report/out_hospital/report_out_hospital_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ReportOutHospitalController');
          }
        ]
      }
    })
    .when('/order-status-report', {
      templateUrl: 'client/views/manage_report/container_order_status.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('OrderStatusReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/promotion-report', {
      templateUrl: 'client/views/manage_report/container_promotion.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PromotionReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/cod-report', {
      templateUrl: 'client/views/manage_report/CodReport/container_cod.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('CodReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/cod-presciption-report', {
      templateUrl: 'client/views/manage_report/cod_prescription/container_cod_prescription_report.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('CodPrescriptionReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/accounting-report', {
      templateUrl: 'client/views/manage_report/accounting/report_accounting_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AccoutingReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/prescription-report', {
      templateUrl: 'client/views/manage_report/prescription/container_prescription.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PrescriptionReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/urbox-report', {
      templateUrl: 'client/views/manage_report/urbox/report_urbox_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('UrboxReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/chat-service-report', {
      templateUrl: 'client/views/manage_report/chat_service/report_chat_service_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ChatServiceReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/hospital-appointment', {
      templateUrl: 'client/views/manage_report/schedule_appointment/container_schedule_appointment.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ScheduleAppointmentReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/hospital-appointment-new', {
      templateUrl: 'client/views/manage_report/schedule_appointment_new/container_schedule_appointment_new.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ScheduleAppointmentNewReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/cashier-topup-report', {
      templateUrl: 'client/views/manage_report/cashier_topup_report/cashier_topup_report_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('CashierTopupReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/cod-general-report', {
      templateUrl: 'client/views/manage_report/cod_general/cod_general_report_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('CodGeneralReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/cod-general-droh-report', {
      templateUrl: 'client/views/manage_report/cod_general_droh/cod_general_droh_report_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('CodGeneralReportDrohController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //***************************************** END REPORT *****************************************/
    // OH mange
    .when('/add-credit', {
      templateUrl: 'client/views/manage_card/add_credit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AddCreditController');
          }
        ]
      }
    })
    .when('/oh-card', {
      templateUrl: 'client/views/manage_card/oh_card.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('OHCardController');
          }
        ]
      }
    })
    .when('/oh-card-management', {
      templateUrl: 'client/views/manage_card/oh_card_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('OHCardController');
          }
        ]
      }
    })
    // Promotion manage
    .when('/promotionCode', {
      templateUrl: 'client/views/manage_promotion/promotion_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PromotionCodeListController');
          }
        ]
      }
    })
    .when('/promotionCode/:id', {
      templateUrl: 'client/views/manage_promotion/promotion_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PromotionCodeDetailController');
          }
        ]
      }
    })
    .when('/promotionCode-addnew', {
      templateUrl: 'client/views/manage_promotion/promotion_addnew.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PromotionCodeAddnewController');
          }
        ]
      }
    })
    .when('/promotionCode-edit/:id', {
      templateUrl: 'client/views/manage_promotion/promotion_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PromotionCodeEditController');
          }
        ]
      }
    })
    .when('/schedules', {
      templateUrl: 'client/views/manage_appointment/schedule/schedule_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ScheduleListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/schedules/:id', {
      templateUrl: 'client/views/manage_appointment/schedule/schedule_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ScheduleEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //module promotion
    .when('/module-promotion', {
      templateUrl: 'client/views/module_promotion/list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ModulePromotionCtrl');
          }
        ]
      }
    })
    .when('/promotion-detail/:id', {
      templateUrl: 'client/views/module_promotion/promotionForm.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PromotionFormCtrl');
          }
        ]
      }
    })
    .when('/use-promotion/:id', {
      templateUrl: 'client/views/module_promotion/listUsePomotion.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ListUsePromotionCtrl');
          }
        ]
      }
    })
    //voucher
    .when('/voucher', {
      templateUrl: 'client/views/module_voucher/list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('VoucherListCtrl');
          }
        ]
      }
    })
    .when('/voucher-type', {
      templateUrl: 'client/views/module_voucher_type/list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('VoucherTypeListCtrl');
          }
        ]
      }
    })
    .when('/voucher/:id', {
      templateUrl: 'client/views/module_voucher/form.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('VoucherDetailCtrl');
          }
        ]
      }
    })
    .when('/voucher-type/:id', {
      templateUrl: 'client/views/module_voucher_type/form.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('VoucherTypeDetailCtrl');
          }
        ]
      }
    })
    .when('/voucher/users-buy/:id', {
      templateUrl: 'client/views/module_voucher/listBuyVoucher.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ListBuyVoucherCtrl');
          }
        ]
      }
    })

    // Access page
    .when('/deny', {
      templateUrl: 'client/views/layout/deny.html'
    })
    .when('/notification', {
      templateUrl: 'client/views/manage_system/notification/notification.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('NotificationController'); // Resolve promise and load before view
          }
        ]
      }
    })
    // Manage Doctor's Appointment price
    .when('/appointment', {
      templateUrl: 'client/views/manage_appointment/appointment/list_appointment.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ListAppointmentController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/appointment-detail/:id', {
      templateUrl: 'client/views/manage_appointment/appointment/appointment_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AppointmentDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    // Medical Service
    .when('/medical_service', {
      templateUrl: 'client/views/medical_service/list_medical_service.html',
      resolve: {
        //loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
        //    return $ocLazyLoad.load('ServiceReportController'); // Resolve promise and load before view
        //}]
      }
    })
    .when('/health_service', {
      templateUrl: 'client/views/manage_service/health_service/list_health_service.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ListHealthServiceController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/mysql_services', {
      templateUrl: 'client/views/manage_service/services/mysql_services_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ListMysqlServiceController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/mysql-service-edit/:id', {
      templateUrl: 'client/views/manage_service/services/edit/edit_mysql_service.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('EditMysqlServiceController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/health-service-add', {
      templateUrl: 'client/views/manage_service/health_service/add_health_service.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AddHealthServiceController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/health-service-edit/:id', {
      templateUrl: 'client/views/manage_service/health_service/edit_health_service.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('EditHealthServiceController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/health-service-detail/:id', {
      templateUrl: 'client/views/manage_service/health_service/health_service_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('HealthServiceDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/errorcode/:tmpl?', {
      templateUrl: 'client/views/manage_system/errorcode/errorcode.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ErrorcodeController');
          }
        ]
      }
    })
    .when('/version/:tmpl?', {
      templateUrl: 'client/views/manage_system/version/version.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('VersionController');
          }
        ]
      }
    })
    .when('/order', {
      templateUrl: 'client/views/manage_service/order_service/order.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('OrderListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/out-order', {
      templateUrl: 'client/views/manage_service/order_service/out_hospital/order.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('OutOrderListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/order-edit/:id', {
      templateUrl: 'client/views/manage_service/order_service/order_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('OrderEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/order-create', {
      templateUrl: '/client/views/manage_service/order_service/create_order/create_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('CreateOrderController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/takeblood-order-create', {
      templateUrl: '/client/views/manage_service/takeblood_service/order/create_order/create_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('TakebloodCreateOrderController'); // Resolve promise and load before view
          }
        ]
      }
    })
    // .when("/order-edit/:id",{
    //     templateUrl: "client/views/manage_service/order_service/order_form.html",
    //     resolve: {
    //         loadMyCtrl: ['$ocLazyLoad', function ($ocLazyLoad) {
    //             return $ocLazyLoad.load('OrderFormController'); // Resolve promise and load before view
    //         }]
    //     }
    // })
    .when('/order-detail/:id', {
      templateUrl: 'client/views/manage_service/order_service/order_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('OrderDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/news', {
      templateUrl: 'client/views/category/news/news.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('NewsController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/news-add', {
      templateUrl: 'client/views/category/news/news_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AddNewsController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/news-edit/:id', {
      templateUrl: 'client/views/category/news/news_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('EditNewController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/gallery', {
      templateUrl: 'client/views/gallery/gallery.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('galleryController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/list', {
      templateUrl: 'client/views/list/list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('listController');
          }
        ]
      }
    })
    // INVOICE
    .when('/invoice', {
      templateUrl: 'client/views/manage_invoice/invoice_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('InvoiceListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/invoice/detail/:id', {
      templateUrl: 'client/views/manage_invoice/invoice_form.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('InvoiceFormController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/invoice/edit/:id', {
      templateUrl: 'client/views/manage_invoice/invoice_form.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('InvoiceFormController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/examination_discount', {
      templateUrl: 'client/views/module_promotion/examination_discount/listServiceDiscount.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ServiceDiscountPolicyController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/payment', {
      templateUrl: 'client/views/payment/container_payment.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PaymentController'); // Resolve promise and load before view
          }
        ]
      }
    })

    .when('/series_exam', {
      templateUrl: 'client/views/series_exam/series_exam_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SeriesExamController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/otp', {
      templateUrl: '/client/views/otp/otp_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('OTPController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/sign-up', {
      templateUrl: 'client/views/user_management/sign_up/sign_up.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SignUpController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/his_point', {
      templateUrl: 'client/views/his_point/his_point_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('HisPointController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/search-voucher', {
      templateUrl: 'client/views/search_voucher/search_voucher.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SearchVoucherCtrl'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/events', {
      templateUrl: 'client/views/foundation/event/event.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('EventController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/foundation_his', {
      templateUrl: 'client/views/foundation/history/history.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('HistoryController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/schedules_donate', {
      templateUrl: 'client/views/foundation/schedule_donate/schedule_donate.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ScheduleDonateController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/foundation_accounts', {
      templateUrl: 'client/views/foundation/account/account.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('FoundationAccountController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/access-conclusion', {
      templateUrl: 'client/views/manage_service/conclusion/conclusion_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AccessConclusionController'); // Resolve promise and load before view
          }
        ]
      }
    })

    .when('/schedule_appointments', {
      templateUrl: 'client/views/schedule_appointment/schedule_appointment.containter.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ScheduleAppointmentController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/create_schedule_appointment', {
      templateUrl: 'client/views/schedule_appointment/create_schedule/create_schedule_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('CreateScheduleAppointmentController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/invoice-report', {
      templateUrl: 'client/views/manage_report/container_invoice.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('InvoiceReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/balance-report', {
      templateUrl: 'client/views/manage_report/account_balance_report/balance_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('BalanceReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/lucky-money', {
      templateUrl: 'client/views/lucky-money/template.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('LuckyMoneyCtrl'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/sms', {
      templateUrl: 'client/views/sms/sms.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('smsController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/debit-credit', {
      templateUrl: 'client/views/manage_card/debit_credit/debit.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DebitCreditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/card-report', {
      templateUrl: 'client/views/manage_report/card/card_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('CardReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/debit-report', {
      templateUrl: 'client/views/manage_report/debit/debit.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ReportDebitController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/debit-withdraw-report', {
      templateUrl: 'client/views/manage_report/debit_withdraw_group_by_creator/debit.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ReportDebitWithdrawController'); // Resolve promise and load before view
          }
        ]
      }
    })
    // .when("/sale-prescription", {
    //   templateUrl: "client/views/sale_prescription/sale_prescription_container.html",
    //   resolve: {
    //     loadMyCtrl: [
    //       "$ocLazyLoad",
    //       function($ocLazyLoad) {
    //         return $ocLazyLoad.load("SalePrescriptionController"); // Resolve promise and load before view
    //       }
    //     ]
    //   }
    // })
    .when('/input-prescription/:id', {
      templateUrl: 'client/views/sale_prescription/input_prescription_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('InputPrescriptionController'); // Resolve promise and load before view
          }
        ]
      }
    })
    //Drugstore
    .when('/drugstore-list', {
      templateUrl: 'client/views/drugstore/drugstore_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DrugstoreListController');
          }
        ]
      }
    })
    .when('/drugstore-detail/:id', {
      templateUrl: 'client/views/drugstore/drugstore_detail.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DrugstoreDetailController');
          }
        ]
      }
    })
    .when('/drugstore-edit/:id', {
      templateUrl: 'client/views/drugstore/drugstore_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DrugstoreEditController');
          }
        ]
      }
    })
    .when('/drugstore-addnew', {
      templateUrl: 'client/views/drugstore/drugstore_addnew.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DrugstoreAddnewController');
          }
        ]
      }
    })
    .when('/report_sms', {
      templateUrl: 'client/views/manage_report/sms/sms_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SMSReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/report_service', {
      templateUrl: 'client/views/manage_report/service/report_service_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ReportServiceController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/report_takeblood', {
      templateUrl: 'client/views/manage_report/takeblood/report_takeblood_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ReportTakebloodController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/takeblood-feedback', {
      templateUrl: 'client/views/manage_service/takeblood_service/feedback/feedback_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('FeedbackController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/chat_report', {
      templateUrl: 'client/views/call_history/chat_report/chat_report.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ChatReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/checkout-payment', {
      templateUrl: 'client/views/manage_system/checkout_payment/index.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('CheckoutPayment'); // Resolve promise and load before view
          }
        ]
      }
    })
    // PATIENT INFO
    .when('/search-patient-hongduc', {
      templateUrl: '/client/views/HIS/HIS_payment/his_search_info.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('HisSearchInfoPatientController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Menu by Nam Tran
     * @Import profile excel
     **/
    .when('/import_profile', {
      templateUrl: '/client/views/manage_service/order_service/import_profile/import_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ImportProfileController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/import_service', {
      templateUrl: '/client/views/manage_service/order_service/import_service/import_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ImportServiceController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood Order
     **/
    .when('/takeblood-order', {
      templateUrl: 'client/views/manage_service/takeblood_service/order/order_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('TakeBloodOrderListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood Batch
     **/
    .when('/takeblood-batch', {
      templateUrl: 'client/views/manage_service/takeblood_service/batch/batch_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('BatchListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/takeblood-batch-detail/:id', {
      templateUrl: 'client/views/manage_service/takeblood_service/batch/batch_detail_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('BatchDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood Plan
     **/
    .when('/takeblood-plan-detail/:id', {
      templateUrl: 'client/views/manage_service/takeblood_service/plan/plan_detail_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('PlanDetailController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood Setting
     **/
    .when('/takeblood-setting/', {
      templateUrl: 'client/views/manage_service/takeblood_service/setting/setting_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('TakeBloodSettingController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood Homebase List
     **/
    .when('/homebase/', {
      templateUrl: 'client/views/manage_service/takeblood_service/homebase/homebase_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('HomebaseListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood Homebase Edit
     **/
    .when('/homebase-edit/:id', {
      templateUrl: 'client/views/manage_service/takeblood_service/homebase/homebase_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('HomebaseEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood Homebase Edit
     **/
    .when('/homebase-add', {
      templateUrl: 'client/views/manage_service/takeblood_service/homebase/homebase_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('HomebaseAddController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood Team List
     **/
    .when('/team/', {
      templateUrl: 'client/views/manage_service/takeblood_service/team/team_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('TeamListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood Team Edit
     **/
    .when('/team-edit/:id', {
      templateUrl: 'client/views/manage_service/takeblood_service/team/team_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('TeamEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood Team Add
     **/
    .when('/team-add', {
      templateUrl: 'client/views/manage_service/takeblood_service/team/team_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('TeamAddController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood vehicle List
     **/
    .when('/vehicle/', {
      templateUrl: 'client/views/manage_service/takeblood_service/vehicle/vehicle_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('VehicleListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood vehicle Edit
     **/
    .when('/vehicle-edit/:id', {
      templateUrl: 'client/views/manage_service/takeblood_service/vehicle/vehicle_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('VehicleEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood vehicle Add
     **/
    .when('/vehicle-add', {
      templateUrl: 'client/views/manage_service/takeblood_service/vehicle/vehicle_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('VehicleAddController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Takeblood Service
     **/
    .when('/takeblood_service/:id', {
      templateUrl: 'client/views/manage_service/takeblood_service/service/edit_service.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('EditTakebloodServiceController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/takeblood_service', {
      templateUrl: 'client/views/manage_service/takeblood_service/service/list_service.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ListServiceController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /**
     * Search patient info ungbuou
     **/
    .when('/search-patient-ungbuou', {
      templateUrl: 'client/views/schedule_appointment/search_patient_ungbuou/search_container.html',

      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SearchPatientUngBuouController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/his-search-patient', {
      templateUrl: 'client/views/HIS/HIS_payment/his_search_info.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('HisSearchInfoPatientController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/export-excel', {
      templateUrl: 'client/views/export_excel/export_excel.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ExportExcelController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/his-search-profiles', {
      templateUrl: 'client/views/HIS/his_profile/search_his_profiles.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('SearchHisProfilesController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/debit_noi_4', {
      templateUrl: 'client/views/debit_noi_4/debit_noi_4.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DebitCreditNoi4Controller'); // Resolve promise and load before view
          }
        ]
      }
    })
    /* -------------------------------- DICE GAME ------------------------------- */
    .when('/dice_game_gamer', {
      templateUrl: 'client/views/dice_game/gamer/container_gamer.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('GamerController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /* -------------------------------- DICE GAME ------------------------------- */
    .when('/dice_setting', {
      templateUrl: 'client/views/dice_game/dice_settings/dice_setting.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DiceSettingController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/dice-gift', {
      templateUrl: 'client/views/dice_game/gift/dice_gift_container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DiceGiftController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/dice-gift-add', {
      templateUrl: 'client/views/dice_game/gift/add_new/dice_gift_add.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DiceGiftAddController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/dice-gift-edit/:id', {
      templateUrl: 'client/views/dice_game/gift/edit/dice_gift_edit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DiceGiftEditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/dice-gift-report', {
      templateUrl: 'client/views/dice_game/gift_report/container_gift_report.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('GiftReportController'); // Resolve promise and load before view
          }
        ]
      }
    })

    .when('/dice_game_history', {
      templateUrl: 'client/views/dice_game/turn_history/container_turn_history.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('TurnHistoryController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/dice-gift-report-day', {
      templateUrl: 'client/views/dice_game/gift_report_day/gift_report_day.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('GiftReportDayController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/report-overall', {
      templateUrl: 'client/views/report_overall/reportoverall.html',
      resolve: {
        deps: [
          '$ocLazyLoad',
          '$rootScope',
          '$timeout',
          function(a, $rootScope, $timeout) {
            return a.load('angular-c3');
          }
        ],
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ReportOverall'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/log', {
      templateUrl: 'client/views/log/log.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('LogController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/list-request-badt', {
      templateUrl: '/client/views/user_management/view_badt/view_badt_container.html',
      //templateUrl: "/client/views/dashboard/dashboard.html",
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ViewBADTController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/withdraw', {
      templateUrl: 'client/views/refund_withdraw/withdraw/withdraw.container.html',
      //templateUrl: "/client/views/dashboard/dashboard.html",
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('WithdrawController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/refund-topup', {
      templateUrl: 'client/views/refund_withdraw/refund_topup/refund_topup.container.html',
      //templateUrl: "/client/views/dashboard/dashboard.html",
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('RefundTopUpController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/auto-pay-service-config/setup', {
      templateUrl: 'client/views/manage_system/auto_pay_service_config/setup/content.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AutoPayServiceConfigCtrl_SetupAccount');
          }
        ]
      }
    })
    .when('/return-money-report', {
      templateUrl: 'client/views/manage_report/return_money/return_container.html',
      //templateUrl: "/client/views/dashboard/dashboard.html",
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('ReturnReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/auto-pay-service-config/schedule', {
      templateUrl: 'client/views/manage_system/auto_pay_service_config/schedule/content.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('AutoPayServiceConfigCtrl_Schedule');
          }
        ]
      }
    })
    .when('/bank-list', {
      templateUrl: 'client/views/refund_withdraw/bank_info/bank_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('BankListController');
          }
        ]
      }
    })
    .when('/history-add-credit', {
      templateUrl: 'client/views/manage_card/history_credit/history_credit.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('HistoryCreditController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/doctor-call-schedule', {
      templateUrl: 'client/views/manage_call_schedule/doctor_schedule/list/doctor_schedule_list.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('DoctorScheduleListController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /* --------------------------- Video Call Schedule -------------------------- */
    .when('/video-call-schedule', {
      templateUrl: 'client/views/video_call_schedule/container_video_call_schedule.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('VideoCallScheduleController'); // Resolve promise and load before view
          }
        ]
      }
    })
    /* --------------------------- Video Call Schedule -------------------------- */
    .when('/cashier-report', {
      templateUrl: 'client/views/manage_report/cashier_report/cashier_report.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('CashierReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
    .when('/out-hospital', {
      templateUrl: 'client/views/manage_report/manage_out_hospital/out_hospital.container.html',
      resolve: {
        loadMyCtrl: [
          '$ocLazyLoad',
          function($ocLazyLoad) {
            return $ocLazyLoad.load('OutHospitalReportController'); // Resolve promise and load before view
          }
        ]
      }
    })
  
    .otherwise({
      redirectTo: '/'
    });
});

app.controller('TypeaheadDemoCtrl', function($scope, $http, $location) {});
