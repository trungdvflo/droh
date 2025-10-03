angular.module("myApp").controller("ReportOverall", function ($scope, $http, commonService, $mdDialog, $q, $window, Helper) {
  const REPORT_USER_INSTALLED = "/report/report-created-user";
  const REPORT_USER_INSTALLED_MONTH = "/report/report-created-user/daily-month";
  const REPORT_ACCOUNT_MONTH = "/accounts/all-account-balance-daily-month";
  const REPORT_ACCOUNT_BALANCE = "/accounts/all-account-balance";
  const REPORT_OVERALL_INVOICE_DAILY_MONTH = "/report/overall/invoce-daily-month";
  const REPORT_OVERALL_ORDER_DAILY_MONTH = "/report/overall/order-daily-month";
  const REPORT_OVER_INVOICE_ALL = "/report/overall/invoice";
  const REPORT_OVER_ORDER_ALL = "/report/overall/order";
  const REPORT_OVER_SCHEDULE_APPOINTMENT_ALL = "/report/overall/schedule-appointment";
  const REPORT_OVER_SCHEDULE_APPOINTMENT_DAILY_MONTH = "/report/overall/schedule-appointment-daily-month";
  /* --------------------------------- Options --------------------------------- */
  $scope.times = [
    {
      value: "Tuần này",
      key: "this_week"
    },
    {
      value: "Tháng này",
      key: "this_month"
    },
    {
      value: "Năm nay",
      key: "this_year"
    },
    {
      value: "Tuần trước",
      key: "last_week"
    },
    {
      value: "Tháng trước",
      key: "last_month"
    },
    {
      value: "Năm trước",
      key: "last_year"
    }
  ];
  $scope.selectedTime = "this_week";
  /* --------------------------------- Report --------------------------------- */
  $scope.permissions = commonService.getPermission();
  $scope.userInstalledApp = 0;
  $scope.userAccountBalance = 0;
  $scope.total_user_cod = 0;
  $scope.dataUserCreatedByDeviceId = 0;
  $scope.total_credit_cod = 0;
  $scope.number_user_device_id = 0;
  $scope.total_user_schedule_appointment = 0;
  $scope.total_credit_schedule_appointment = 0;
  $scope.total_user_individual_examination = 0;
  $scope.total_credit_individual_examination = 0;
  $scope.total_user_takeblood = 0;
  $scope.total_credit_takeblood = 0;
  $scope.total_user_business_examination = 0;
  $scope.total_credit_business_examination = 0;
  /* ---------------------------------- Chart --------------------------------- */
  $scope.year = new Date().getFullYear();
  $scope.years = [$scope.year, $scope.year - 1, $scope.year - 2];
  $scope.labels = [];
  
  //User Chart
  $scope.userSeries = ["Tổng số lượt đăng ký"];
  $scope.accountSeries = ["CREDIT","TIỀN MẶT"];
  $scope.dataUser = []; 
  $scope.dataAccount = [];
  $scope.telesaleSeries = ["Thu hộ, chi hộ", "Đặt khám Hồng Đức","Lấy máu tại nhà","Gói khám cá nhân"];
  $scope.dataUserTelesale = [];

  $scope.dataCreditTelesale = [];

  $scope.enterispeSeries = ["Gói khám doanh nghiệp", "Đặt khám Ung Bướu","Đặt khám Nhi Đồng"];
  $scope.dataCreditSaleEnterprise = [];
  $scope.dataUserSaleEnterprise = [];

  $scope.optionsUserInstalledApp = {
    title: {
      display: true,
      text: 'NGƯỜI DÙNG ĐĂNG KÝ APP',
      fontSize : 15
    },
    scales: {
      yAxes: [
        { id: 'y-axis-1', type: 'linear', display: true, position: 'left' }, 
        { ticks: { beginAtZero: true, fontSize: 13 } },
      ]
    },
    legend: {
      display: true,
      labels: {
          fontColor: 'rgba(17, 13, 255, 0.5)'
      }
    }
  };
  $scope.optionsAccountApp = {
    title: {
      display: true,
      text: 'TỔNG DOANH THU',
      position : 'top',
      fontSize : 15
    },
    scales: {
      yAxes: [
        { id: 'y-axis-1', type: 'linear', display: true, position: 'left' }, 
        { ticks: { beginAtZero: true, fontSize: 13 } },
      ]
    },
    legend: {
      display: true,
      labels: {
          fontColor: 'rgba(17, 13, 255, 0.5)'
      }
    },
  };
  $scope.optionsRevenue = {
    title: {
      display: true,
      text: 'DOANH THU',
      fontSize : 15
    },
    scales: {
      yAxes: [
        { id: 'y-axis-1', type: 'linear', display: true, position: 'left' }, 
        { ticks: { beginAtZero: true, fontSize: 13 } },
      ]
    },
    legend: {
      display: true,
      labels: {
          fontColor: 'rgba(17, 13, 255, 0.5)'
      }
    },
  };
  $scope.optionsCreatedUserBySale = {
    title: {
      display: true,
      text: 'NGƯỜI DÙNG ĐĂNG KÝ APP',
      fontSize : 15
    },
    scales: {
      yAxes: [
        { id: 'y-axis-1', type: 'linear', display: true, position: 'left' }, 
        { ticks: { beginAtZero: true, fontSize: 13 } },
      ]
    },
    legend: {
      display: true,
      labels: {
          fontColor: 'rgba(17, 13, 255, 0.5)'
      }
    },
  };
  
  /* ---------------------------------- End chart --------------------------------- */
  $scope.init = function () {

    Reset();
    SetDataBySelectedTime({ type : $scope.selectedTime, toDate : $scope.dateTo });
    $q.all([
      getUserCreated(),
      // getUserCreatedByDeviceId(),
      getAccountBalance(),
      getOverAllCod(),
      getAllSheduleAppointmentHongDuc(),
      getOverAllIndividualExamination(), //Individual Examination : Gói khám tổng quát cá nhân
      getOverAllTakeBlood(),
      getOverAllBusinessExamination(),
      getAllSheduleAppointmentUngBuou(),
      getAllSheduleAppointmentNhiDong(),
      getListUserDailyMonth(),
      getCreditPrepayDailyMonth(),
      getCreditPostpayDailyMonth(),
      getCodDailyMonth(),
      getSheduleAppointmentHongDucDailyMonth(),
      getOrderTakeBloodDailyMonth(),
      getOrderIndividualExaminationDailyMonth(),
      getOrderBusinessExaminationDailyMonth(),
      getSheduleAppointmentUngBuouDailyMonth(),
      getSheduleAppointmentNhiDongDailyMonth()
    ]).then(function ([
      getUserCreated, 
      // getUserCreatedByDeviceId,
      getAccountBalance,
      getOverAllCod, getAllSheduleAppointmentHongDuc, getOverAllIndividualExamination, getOverAllTakeBlood, getOverAllBusinessExamination, getAllSheduleAppointmentUngBuou, getAllSheduleAppointmentNhiDong,
      getListUserDailyMonth, 
      getCreditPrepayDailyMonth,
      getCreditPostpayDailyMonth,
      getCodDailyMonth, getSheduleAppointmentHongDucDailyMonth, getOrderTakeBloodDailyMonth, getOrderIndividualExaminationDailyMonth, getOrderBusinessExaminationDailyMonth,getSheduleAppointmentUngBuouDailyMonth, getSheduleAppointmentNhiDongDailyMonth
    ]) {
      
      let dataUserCreated = commonService.Success(getUserCreated);
      // let dataUserCreatedByDeviceId = commonService.Success(getUserCreatedByDeviceId);
      let dataAccountBalance = commonService.Success(getAccountBalance);
      let dataOverAllCod = commonService.Success(getOverAllCod);
      let dataAllSheduleAppointmentHongDuc = commonService.Success(getAllSheduleAppointmentHongDuc);
      let dataIndividualExamination = commonService.Success(getOverAllIndividualExamination);
      let dataTakeBlood = commonService.Success(getOverAllTakeBlood);
      let dataBusinessExamination = commonService.Success(getOverAllBusinessExamination);
      let dataAllSheduleAppointmentUngBuou = commonService.Success(getAllSheduleAppointmentUngBuou);
      let dataAllSheduleAppointmentNhiDong = commonService.Success(getAllSheduleAppointmentNhiDong);
      /* ---------------------------------- Chart --------------------------------- */
      //User
      let dataListUserDailyMonth = commonService.Success(getListUserDailyMonth);
      let dataCreditPrepayDailyMonth = commonService.Success(getCreditPrepayDailyMonth);
      let dataCreditPostpayDailyMonth = commonService.Success(getCreditPostpayDailyMonth);
      //Sale Telesales
      let dataCodDailyMonth = commonService.Success(getCodDailyMonth);
      let dataSheduleAppointmentHongDucDailyMonth = commonService.Success(getSheduleAppointmentHongDucDailyMonth);
      let dataOrderTakeBloodDailyMonth = commonService.Success(getOrderTakeBloodDailyMonth);
      let dataOrderIndividualExaminationDailyMonth = commonService.Success(getOrderIndividualExaminationDailyMonth);
      //Business Examination
      let dataOrderBusinessExaminationDailyMonth = commonService.Success(getOrderBusinessExaminationDailyMonth);
      let dataSheduleAppointmentUngBuouDailyMonth = commonService.Success(getSheduleAppointmentUngBuouDailyMonth);
      let dataSheduleAppointmentNhiDongDailyMonth = commonService.Success(getSheduleAppointmentNhiDongDailyMonth);
      //User
      if (dataUserCreated) {
        let total_user_install_app = dataUserCreated.total_user || 0;
        let total_user_install_app_by_device_id = dataUserCreated.total_user_by_device_id || 0;
        $scope.userInstalledApp = total_user_install_app;
        $scope.dataUserCreatedByDeviceId = total_user_install_app_by_device_id;
        let percent = Number(Number(total_user_install_app_by_device_id/total_user_install_app).toFixed(3) * 100).toFixed(2);
        $scope.percentInstallUser = percent && !isNaN(percent) ? percent : 0 ;
      }

      if (dataAccountBalance.all_balance) {
        $scope.userAccountBalance = dataAccountBalance.all_balance || 0;
      }
      //Sale Telesales
      if (dataOverAllCod) {
        $scope.total_user_cod = dataOverAllCod.total_user || 0;
        $scope.total_credit_cod = dataOverAllCod.total_credit || 0;
        $scope.total_user_cod_device_id = dataOverAllCod.total_user_by_device_id || 0;
      }
      
      if (dataAllSheduleAppointmentHongDuc) {
        $scope.total_user_schedule_appointment = dataAllSheduleAppointmentHongDuc.total_user || 0;
        $scope.total_user_hd_device_id = dataAllSheduleAppointmentHongDuc.total_user_by_device_id || 0;
        $scope.total_credit_schedule_appointment = dataAllSheduleAppointmentHongDuc.total_credit || 0;
      }

      if (dataIndividualExamination) {
        $scope.total_user_individual_examination = dataIndividualExamination.total_user || 0;
        $scope.total_credit_individual_examination = dataIndividualExamination.total_credit || 0;
        $scope.total_user_individual_examination_device_id = dataIndividualExamination.total_user_by_device_id || 0;
      }
      
      if (dataTakeBlood) {
        $scope.total_user_takeblood = dataTakeBlood.total_user || 0;
        $scope.total_credit_takeblood = dataTakeBlood.total_credit || 0;
        $scope.total_user_takeblood_device_id = dataTakeBlood.total_user_by_device_id || 0;
      }

      //Sale Enterispe
      if (dataBusinessExamination) {
        $scope.total_user_business_examination = dataBusinessExamination.total_user || 0;
        $scope.total_credit_business_examination = dataBusinessExamination.total_credit || 0;
        $scope.total_user_business_examination_device_id = dataBusinessExamination.total_user_by_device_id || 0;
      }

      if (dataAllSheduleAppointmentUngBuou) {
        $scope.total_user_ung_buou = dataAllSheduleAppointmentUngBuou.total_user || 0;
        $scope.total_user_ung_buou_device_id = dataAllSheduleAppointmentUngBuou.total_user_by_device_id || 0;
        $scope.total_credit_ung_buou = dataAllSheduleAppointmentUngBuou.total_credit || 0;
      }

      if (dataAllSheduleAppointmentNhiDong) {
        $scope.total_user_nhi_dong = dataAllSheduleAppointmentNhiDong.total_user || 0;
        $scope.total_user_nhi_dong_device_id = dataAllSheduleAppointmentNhiDong.total_user_by_device_id || 0;
        $scope.total_credit_nhi_dong = dataAllSheduleAppointmentNhiDong.total_credit || 0;
      }

      /* ---------------------------------- Chart --------------------------------- */
      //User
      if (dataListUserDailyMonth) {
        $scope.dataUser.push(dataListUserDailyMonth.listUserMonth);
      }
      //Revenue - Doanh thu
      if (dataCreditPrepayDailyMonth) {
        $scope.dataAccount[0]= dataCreditPrepayDailyMonth.listBalanceMonth;
      }

      if (dataCreditPostpayDailyMonth) {
        $scope.dataAccount[1]= dataCreditPostpayDailyMonth.listBalanceMonth;
      }

      //Sale Telesales
      if (dataCodDailyMonth) {
        $scope.dataCreditTelesale[0] = dataCodDailyMonth.list_credit;
        $scope.dataUserTelesale[0] = dataCodDailyMonth.list_user;
      }

      if (dataSheduleAppointmentHongDucDailyMonth) {
        $scope.dataCreditTelesale[1] = dataSheduleAppointmentHongDucDailyMonth.list_credit;
        $scope.dataUserTelesale[1] = dataSheduleAppointmentHongDucDailyMonth.list_user;
      }

      if (dataOrderTakeBloodDailyMonth) {
        $scope.dataCreditTelesale[2] = dataOrderTakeBloodDailyMonth.list_credit;
        $scope.dataUserTelesale[2] = dataOrderTakeBloodDailyMonth.list_user;
      }

      if (dataOrderIndividualExaminationDailyMonth) {
        $scope.dataCreditTelesale[3] = dataOrderIndividualExaminationDailyMonth.list_credit;
        $scope.dataUserTelesale[3] = dataOrderIndividualExaminationDailyMonth.list_user;
      }
      
      //Sale Enterispe
      if (dataOrderBusinessExaminationDailyMonth) {
        $scope.dataCreditSaleEnterprise[0]= dataOrderBusinessExaminationDailyMonth.list_credit;
        $scope.dataUserSaleEnterprise[0]= dataOrderBusinessExaminationDailyMonth.list_user;
      }

      if (dataSheduleAppointmentUngBuouDailyMonth) {
        $scope.dataCreditSaleEnterprise[1]= dataSheduleAppointmentUngBuouDailyMonth.list_credit;
        $scope.dataUserSaleEnterprise[1] = dataSheduleAppointmentUngBuouDailyMonth.list_user;
      }

      if (dataSheduleAppointmentNhiDongDailyMonth) {
        $scope.dataCreditSaleEnterprise[2]= dataSheduleAppointmentNhiDongDailyMonth.list_credit;
        $scope.dataUserSaleEnterprise[2]= dataSheduleAppointmentNhiDongDailyMonth.list_user;
      }
      
    }).catch(error => {
      let errorData = commonService.ErrorHandel(error);
      $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent(errorData).ariaLabel('Cảnh báo').ok('Đóng'))
      return $q.reject(error);
    });

  }

  $scope.Submit = function () {
    $scope.init();
  }

  $scope.$watch('selectedTime', function (selectedTime) {
    if (selectedTime) {
      let fromDate = Helper.ConvertFromDateToDate(selectedTime).from;
      $scope.dateFrom = moment(fromDate).format('DD/MM/YYYY');

      let toDate = Helper.ConvertFromDateToDate(selectedTime).to;
      $scope.dateTo = moment(toDate).format('DD/MM/YYYY');
    }
  })

  function Reset() {
    $scope.dataUser = [];
    $scope.dataCreditTelesale = [];
    $scope.dataCreditSaleEnterprise = [];
    $scope.dataAccount = [];
    $scope.dataUserTelesale = [];
    $scope.labels = [];
    $scope.userInstalledApp = 0;
    $scope.userAccountBalance = 0;
    $scope.total_user_cod = 0;
    $scope.dataUserCreatedByDeviceId = 0;
    $scope.total_credit_cod = 0;
    $scope.number_user_device_id = 0;
    $scope.total_user_schedule_appointment = 0;
    $scope.total_credit_schedule_appointment = 0;
    $scope.total_user_individual_examination = 0;
    $scope.total_credit_individual_examination = 0;
    $scope.total_user_takeblood = 0;
    $scope.total_credit_takeblood = 0;
    $scope.total_user_business_examination = 0;
    $scope.total_credit_business_examination = 0;
    $scope.percentInstallUser = 0;
  }
  //User
  function getUserCreated() {
    let params = paramBuilder();
    return $http({ method: "GET", url: REPORT_USER_INSTALLED, params: params });
  }

  function getUserCreatedByDeviceId() {
    let params = paramBuilder({ device_id : true });
    return $http({ method: "GET", url: REPORT_USER_INSTALLED, params: params });
  }

  function getAccountBalance() {
    let defer = $q.defer();

    let params = paramBuilder({ type: dataConvertTypeOfTime($scope.selectedTime) });
    
    defer.resolve($http({ method: "GET", url: REPORT_ACCOUNT_BALANCE, params: params }));

    return defer.promise;
  }
  //Sale Telesales
  function getOverAllCod() {
    let params = paramBuilder();
    return $http({ method: "GET", url: REPORT_OVER_INVOICE_ALL, params: params });
  }

  function getAllSheduleAppointmentHongDuc() {
    let params = paramBuilder({ source: "hong_duc" });
    return $http({ method: "GET", url: REPORT_OVER_SCHEDULE_APPOINTMENT_ALL, params: params });
  }

  function getAllSheduleAppointmentUngBuou() {
    let params = paramBuilder({ source: "ung_buou" });
    return $http({ method: "GET", url: REPORT_OVER_SCHEDULE_APPOINTMENT_ALL, params: params });
  }

  function getAllSheduleAppointmentNhiDong() {
    let params = paramBuilder({ source: "nhi_dong" });
    return $http({ method: "GET", url: REPORT_OVER_SCHEDULE_APPOINTMENT_ALL, params: params });
  }

  function getOverAllIndividualExamination() {
    let params = paramBuilder({ username: "viettrinh" });
    return $http({ method: "GET", url: REPORT_OVER_ORDER_ALL, params: params });
  }

  function getOverAllTakeBlood() {
    let params = paramBuilder({ username: "bacsitelesales" });
    return $http({ method: "GET", url: REPORT_OVER_ORDER_ALL, params: params });
  }
  //Sale Enterispe
  function getOverAllBusinessExamination() {
    let params = paramBuilder({ username: "bsnhatoi" });
    return $http({ method: "GET", url: REPORT_OVER_ORDER_ALL, params: params });
  }
  //Chart User
  function getListUserDailyMonth() {
    let params = paramBuilder({ type : dataConvertTypeOfTime($scope.selectedTime) });
    return $http({ method: "GET", url: REPORT_USER_INSTALLED_MONTH, params: params });
  }

  function getCreditPrepayDailyMonth() {
    let params = paramBuilder({ payment : "prepay", type : dataConvertTypeOfTime($scope.selectedTime) });
    return $http({ method: "GET", url: REPORT_ACCOUNT_MONTH, params: params });
  }

  function getCreditPostpayDailyMonth() {
    let params = paramBuilder({ payment : "postpaid", type: dataConvertTypeOfTime($scope.selectedTime) });
    return $http({ method: "GET", url: REPORT_ACCOUNT_MONTH, params: params });
  }
  //Chart Sale Telesales
  function getCodDailyMonth() {
    let params = paramBuilder({ type: dataConvertTypeOfTime($scope.selectedTime) });
    return $http({ method: "GET", url: REPORT_OVERALL_INVOICE_DAILY_MONTH, params: params });
  }

  function getSheduleAppointmentHongDucDailyMonth() {
    let params = paramBuilder({ source: "hong_duc", type: dataConvertTypeOfTime($scope.selectedTime) });
    return $http({ method: "GET", url: REPORT_OVER_SCHEDULE_APPOINTMENT_DAILY_MONTH, params: params });
  }

  function getOrderTakeBloodDailyMonth() {
    let params = paramBuilder({ username: "bacsitelesales", type : dataConvertTypeOfTime($scope.selectedTime) });
    return $http({ method: "GET", url: REPORT_OVERALL_ORDER_DAILY_MONTH, params: params });
  }

  function getOrderIndividualExaminationDailyMonth() {
    let params = paramBuilder({ username: "viettrinh", type : dataConvertTypeOfTime($scope.selectedTime) });
    return $http({ method: "GET", url: REPORT_OVERALL_ORDER_DAILY_MONTH, params: params });
  }

  //Chart Sale Enterispe
  function getOrderBusinessExaminationDailyMonth() {
    let params = paramBuilder({ username: "bsnhatoi", type : dataConvertTypeOfTime($scope.selectedTime) });
    return $http({ method: "GET", url: REPORT_OVERALL_ORDER_DAILY_MONTH, params: params });
  }

  function getSheduleAppointmentUngBuouDailyMonth() {
    let params = paramBuilder({ source: "ung_buou", type : dataConvertTypeOfTime($scope.selectedTime) });
    return $http({ method: "GET", url: REPORT_OVER_SCHEDULE_APPOINTMENT_DAILY_MONTH, params: params });
  }

  function getSheduleAppointmentNhiDongDailyMonth() {
    let params = paramBuilder({ source: "nhi_dong", type : dataConvertTypeOfTime($scope.selectedTime) });
    return $http({ method: "GET", url: REPORT_OVER_SCHEDULE_APPOINTMENT_DAILY_MONTH, params: params });
  }

  function paramBuilder(query = {}) {
    let params = {};
    
    if (query.type) { params.type = query.type; }

    // if (!$scope.dateFrom) {
    // }else{
    //   params.from = new Date(moment($scope.dateFrom, 'DD/MM/YYYY') );
    // }

    let fromDate = Helper.ConvertFromDateToDate($scope.selectedTime).from;
    params.from = fromDate;
    $scope.dateFrom = moment(fromDate).format('DD/MM/YYYY');

    // if (!$scope.dateTo) {
    // }else{
    //   params.to = moment($scope.dateTo, 'DD/MM/YYYY');
    // }

    let toDate = Helper.ConvertFromDateToDate($scope.selectedTime).to;
    params.to = toDate;
    $scope.dateTo = moment(toDate).format('DD/MM/YYYY');

    if (query.source) { params.source = query.source; }

    if (query.username) { params.user_confirm = query.username; }

    if (query.device_id) { params.device_id = query.device_id; }

    if (query.payment) { params.payment = query.payment }

    return params;
  }

  function SetDataBySelectedTime(options) {
    
    if (options.type === "this_week" || options.type === "last_week") {
      $scope.labels = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    }

    if (options.type === "this_month" || options.type === "last_month") {
      let numberOfDay = 30;
      if (options.toDate) {
        numberOfDay = Number(options.toDate.substring(0,2))
      }
      for (let i = 1; i <= numberOfDay; i++) {
        $scope.labels.push(i);
      }
    }

    if (options.type === "this_year" || options.type === "last_year") {
      $scope.labels = ["January","February","March","April","May","June","July","Aug","Sep","Oct","Nov","Dec"];
    }

  }

  function dataConvertTypeOfTime(selectedTime) {
    let type = "";
    
    if (selectedTime === "this_week" || selectedTime === "last_week") { type = "week"; }

    if (selectedTime === "this_month" || selectedTime === "last_month") { type = "month"; }

    if (selectedTime === "this_year" || selectedTime === "last_year") { type = "year"; }
    
    return type;
  }


  $scope.printHtmlFile = async function (idName) {
    let printContents = document.getElementById(idName).innerHTML;
    let body = document.getElementsByTagName("BODY")[0];
    let htmlFile = await Helper.PrintHtmlPageSimple(printContents);
    var frame1 = document.createElement("IFRAME");
    frame1.name = "frame1";
    frame1.setAttribute("style", "position:absolute;top:-1000000px");
    body.appendChild(frame1);

    let frameDoc = frame1.contentWindow ? frame1.contentWindow : frame1.contentDocument.document ? frame1.contentDocument.document : frame1.contentDocument;
    frameDoc.document.open();
    
    // frameDoc.document.write('<html><head><title>DIV Contents</title>');
    // frameDoc.document.write('</head><body>');

    //Append the external CSS file.
    frameDoc.document.write(htmlFile);
    frameDoc.document.close();

    $window.setTimeout(function () {
      $window.frames["frame1"].focus();
      $window.frames["frame1"].print();
      body.removeChild(frame1);
    }, 500);

  }

})