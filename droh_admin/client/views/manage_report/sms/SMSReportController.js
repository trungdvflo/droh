
angular.module("myApp").controller("SMSReportController", function ($scope,$timeout, $sessionStorage,$localStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService, commonService, constant, $q) {
    var format = "DD/MM/YYYY";
    var SMS_REPORT = "/sms/report";
    var VOICE_OTP_REPORT = "/report/voice-otp/list";
    $scope.isRoot = $localStorage.isRoot;
    $scope.format_datetime = 'dd/MM/yyyy hh:mm'
    $scope.status = constant.STATUS_SMS_FILTER
    $scope.providers = constant.PROVIDER_FILTER;
    $scope.status_otps = constant.VOICE_OTP_STATUS_FILTER;
    
    $scope.voice_otps = [];
    $scope.smses = [];

    $scope.limitSms = 25;
    $scope.limitVoiceOtp = 25;
    $scope.init = function(){
        $scope.selectedStatus = "";
        $scope.selectedProvider = "";
        $scope.selectedStatusOTP = "";
        Report();
    }

    $scope.Submit = function(evt){
        Report();
    }

    $scope.SmsLoadMore = function () {
        $scope.limitSms += 5;
        Report();
    }
    
    $scope.VoiceOtpLoadMore = function () {
        $scope.limitVoiceOtp += 5;
        Report();
    }

    async function Report(exportType, resourceType){
        var params = {};
        let paramsSms = {};
        let paramsVoiceOtp = {};
        var dateFrom = angular.element("#dateFrom").val();
        var dateTo = angular.element("#dateTo").val();
        if (dateFrom && dateFrom != ""){
            params.from = new Date(moment(dateFrom, format)).toISOString();
            paramsVoiceOtp.from = params.from;
            paramsSms.from = params.from;
        }
        if (dateTo && dateTo != ""){
            params.to = new Date(moment(dateTo, format).add(1439, "minutes")).toISOString();
            paramsVoiceOtp.to = params.to;
            paramsSms.to = params.to;
        }

        if (!params.from) {
            paramsSms.from = new Date(moment().format('MM/DD/YYYY'));
            paramsVoiceOtp.from = new Date(moment().format('MM/DD/YYYY'));
        }
        if (!params.to) {
            var toDate = moment(moment().format('MM/DD/YYYY'), 'MM/DD/YYYY').add(1439, 'minutes');
            paramsSms.to = new Date(toDate);
            paramsVoiceOtp.to = new Date(toDate);
        }
        if($scope.selectedProvider  && $scope.selectedProvider != ""){
            paramsSms.provider = $scope.selectedProvider;
            paramsVoiceOtp.provider = $scope.selectedProvider;
        }

        if ($scope.limitSms) {
            paramsSms.limit = $scope.limitSms;
        }

        if ($scope.limitVoiceOtp) {
            paramsVoiceOtp.limit = $scope.limitVoiceOtp;
        }

        if($scope.selectedStatus  && $scope.selectedStatus != ""){
            paramsSms.status = $scope.selectedStatus;
        }

        if ($scope.selectedStatusOTP && $scope.selectedStatusOTP != "") {
            paramsVoiceOtp.status = $scope.selectedStatusOTP;
        }

        if (exportType) {
            let exportURL = '';
            if (resourceType === 'sms') {
                paramsSms.template = 'SMS';
                exportURL = await commonService.ExportServer(SMS_REPORT,paramsSms,exportType);
            }
            if (resourceType === 'voice_otp') {
                paramsVoiceOtp.template = 'VOICE_OTP';
                exportURL = await commonService.ExportServer(VOICE_OTP_REPORT,paramsSms,exportType);
            }
            return window.open(exportURL);
            // params.export = exportType;
            // params.template_name = 'oh_sms_excel';
            // var exportURL = SMS_REPORT + '?'
            // var symbol = ""
            // for (var key in params) {
            //     exportURL += symbol + key + '=' + params[key]
            //     symbol = "&"
            // }

            // exportURL += symbol + 'oh_token=' + $localStorage.token;
            
        }else{
            let smms = $http({ url: SMS_REPORT, method: 'GET', params: paramsSms });
            let voice_otps = $http({ url: VOICE_OTP_REPORT, method: 'GET', params: paramsVoiceOtp });
            $q.all([smms,voice_otps]).then(data => {
                if (data && data.length === 0) {
                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Không tìm thấy dữ liệu. Vui lòng thử lại').ariaLabel('Cảnh báo').ok('Đóng'));    
                }
                
                let responSms = data[0];
                let responVoiceOtp = data[1];
                if (!responSms || !responSms.data || !responSms.data.result || responSms.data.result === 'false') {
                    if (responSms.data.error) {
                        $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(responSms.data.error.message).ariaLabel('Cảnh báo').ok('Đóng'));
                        return false;
                    }
                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi lấy dữ liệu. Vui lòng thử lại.').ariaLabel('Cảnh báo').ok('Đóng'));    
                    return false;
                }
                $scope.from = moment(responSms.data.one_health_msg.from).format('DD/MM/YYYY');
                $scope.to =  moment(responSms.data.one_health_msg.to).format('DD/MM/YYYY');
                $scope.smses = responSms.data.one_health_msg.list;

                if (responVoiceOtp && responVoiceOtp.data && responVoiceOtp.data.result =="true") {
                    $scope.voice_otps = responVoiceOtp.data.one_health_msg.list;
                }
            }).catch(err => {
                $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Lỗi lấy dữ liệu. Vui lòng thử lại').ariaLabel('Cảnh báo').ok('Đóng'));
                console.log(err);
            });
        }   
    }

    $scope.ExportUtilSMS = function(exportType){
        var dateFrom = angular.element("#dateFrom").val();
        var dateTo = angular.element("#dateTo").val();
        if (!dateFrom || dateFrom == "" || !dateTo || dateTo  == ""){
            return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Bạn phải chọn ngày bắt đầu và kết thúc để xuất báo cáo.').ariaLabel('Cảnh báo').ok('Đóng'));
        }
        Report(exportType, 'sms');
    }

    $scope.ExportUtilVoiceOtp = function(exportType){
        var dateFrom = angular.element("#dateFrom").val();
        var dateTo = angular.element("#dateTo").val();
        if (!dateFrom || dateFrom == "" || !dateTo || dateTo  == ""){
            return $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Bạn phải chọn ngày bắt đầu và kết thúc để xuất báo cáo.').ariaLabel('Cảnh báo').ok('Đóng'));
        }
        Report(exportType, 'voice_otp');
    }
})