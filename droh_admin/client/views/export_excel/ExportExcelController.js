

angular.module("myApp").controller("ExportExcelController", 
function ($scope, $http, $location, $routeParams, $cookies, $mdDialog, commonService,$localStorage,$storageService) {
    let InstallUserDeviceList = [
        "user_installed_device_nhi_dong","user_installed_device_ung_buou","user_installed_device_hong_duc","user_installed_device_cod",
        "user_installed_device_examination_personal","user_installed_device_take_blood","user_installed_device_bhyt","user_installed_enterise_telesale",
        "user_installed_enterise_bsnhatoi"
    ];
    
    $scope.templates = [
        {
            key : "balance_account",
            name : "Số dư tài khoản"
        },
        {
            key : "balance_account_user",
            name : "Lịch sử giao dịch người dùng"
        },
        {
            key : "referal_user",
            name : "User nhập mã giới thiệu"
        },
        {
            key : "room_chat",
            name : "Chat bác sĩ"
        },
        {
            key : "call_history",
            name : "Gọi bác sĩ"
        },
        {
            key : "question_answer_daily_month",
            name : "Câu hỏi - Câu trả lời"
        },
        {
            key : "feedbacks",
            name : "Ý kiến người dùng (Feedback)"
        },
        {
            key : "user_installed_device_hong_duc",
            name : "Người dùng cài App theo bệnh viện Hồng Đức"
        },
        {
            key : "user_installed_device_ung_buou",
            name : "Người dùng cài App theo bệnh viện Ung Bướu"
        },
        {
            key : "user_installed_device_nhi_dong",
            name : "Người dùng cài App theo bệnh viện Nhi Đồng"
        },
        {
            key : "user_installed_device_cod",
            name : "Người dùng cài App theo Thu hộ, Chi hộ"
        },
        {
            key : "user_installed_device_examination_personal",
            name : "Người dùng cài App theo Gói khám tổng quát cá nhân"
        },
        {
            key : "user_installed_device_take_blood",
            name : "Người dùng cài App theo Lấy máu tại nhà"
        },
        {
            key : "user_installed_device_bhyt",
            name : "Người dùng cài App theo Bảo hiểm y tế"
        },
        {
            key : "user_installed_enterise_telesale",
            name : "Người dùng cài App theo Gói khám Doanh nghiệm telesales"
        },
        {
            key : "user_installed_enterise_bsnhatoi",
            name : "Người dùng cài App theo Gói khám Sale doanh nghiệp"
        },
        {
            key : "export_user",
            name : "Dữ liệu người dùng"
        },
        {
            key : "invoice_all_report",
            name : "Thống kê tổng hoá đơn"
        }
    ]
    $scope.permissions = commonService.getPermission();
    var ExportAPI = "/report/export_excel";
    
    $scope.Export = function (template = "", title = "") {
        let params = {};
        let format = "DD/MM/YYYY";
        let dateFrom = angular.element("#dateFrom").val();
        let dateTo = angular.element("#dateTo").val();


        if (dateFrom && dateFrom != ""){ params.from = new Date(moment(dateFrom, format)).toISOString(); }

        if (dateTo && dateTo != ""){ params.to = new Date(moment(dateTo, format).add(1439, "minutes")).toISOString(); }

        if (!params.from) {
            params.from = new Date(moment().format("MM/DD/YYYY"));
        }

        if (!params.to) {
            let toDate = moment(moment().format("MM/DD/YYYY"), "MM/DD/YYYY").add(1439, "minutes");
            params.to = new Date(toDate);
        }

        // var params = {
        //     from :  $scope.dateFrom,
        //     to :  $scope.dateTo
        // }
        params.title = title;
        params.template = template;
        params = SourceUserInstallApp(params);
        
        var exportURL = ExportAPI + '?'
        var symbol = ""
        for (var key in params) {
            exportURL += symbol + key + '=' + params[key]
            symbol = "&"
        }

        exportURL += symbol + 'oh_token=' + $localStorage.token;
        return window.open(exportURL);
    }

    function SourceUserInstallApp(params) {
        switch (params.template) {
            case 'user_installed_device_nhi_dong':
                params.source = "nhi_dong";
                break;
            case 'user_installed_device_hong_duc':
                params.source = "hong_duc";
                break;
            case 'user_installed_device_ung_buou':
                params.source = "ung_buou";
                break;
            case 'user_installed_device_hong_duc':
                params.source = "hong_duc";
                break;
            case 'user_installed_device_cod':
                params.source = "cod";
                break;
            case 'user_installed_device_examination_personal':
                params.source = 'examination_personal'
                params.username = "viettrinh";
                break;
            case 'user_installed_device_take_blood':
                params.source = 'examination_personal';
                params.username = "bacsitelesales";
                break;
            case 'user_installed_device_bhyt':
                params.source = 'examination_personal'
                params.username = "bhyt";
                break;
            case 'user_installed_enterise_telesale':
                params.source = 'examination_personal';
                params.username = 'khamdoanhnghiep';
                break;
            case 'user_installed_enterise_bsnhatoi':
                params.source = 'examination_personal';
                params.username = 'bsnhatoi';
                break;
            default:
                break;
        }
        
        if (InstallUserDeviceList.indexOf(params.template)  !== -1) {
            params.template = "user_installed_device";
        }
        
        return params;
    }

});