angular.module("myApp").controller("ExaminationReportController", function ($scope,$localStorage, $http, $mdDialog, commonService) {
    var format = "DD/MM/YYYY";
    $scope.totalDisplayed = 0;
    $scope.export_template = null;
    $scope.permission = commonService.getPermission() || [];
   
    var SEARCH_EXAM = "/order/examination/report";
    const SEARCH_HEALTH_SERVICE = "/healthService/search-text";

    function Search(exportType) {
        var params = {}
        var dateFrom = angular.element("#dateFrom").val();
        var dateTo = angular.element("#dateTo").val();
        if (dateFrom && dateFrom != "")
            params.from = new Date(moment(dateFrom,format)).toISOString()
        if (dateTo && dateTo != "")
            params.to =new Date(moment(dateTo,format).add(1439,'minutes')).toISOString()
        if ($scope.searchText && $scope.searchText != "") {
            var option = $scope.rdOtpSearch;
            if (option)
                params[option] = $scope.searchText;
        }

        if ($scope.selectedCategory){
            params.category = $scope.selectedCategory;
        }

        if ($scope.selectedPaymentType && $scope.selectedPaymentType != ""){
            params.payment = $scope.selectedPaymentType
        }

        if ($scope.export_template){
            params.export_template = $scope.export_template;
        }

        if ($scope.healthService) {
            params['healthService'] = $scope.healthService._id;
        }

        if ($scope.selectedSource) {
            params['source'] = $scope.selectedSource;
        }
        
        if (exportType){
            params.export = exportType;
            var exportURL =  SEARCH_EXAM + '?'
            var symbol = ""
            for (var key in params){
                exportURL += symbol + key + '='+ params[key]
                symbol = "&"
            }

            exportURL += symbol + 'oh_token='+ $localStorage.token;
            window.open(exportURL)
            return
        }

        console.log("params =", params)

        $http({
            url: SEARCH_EXAM,
            method: "GET",
            params: params,
            timeout : 60 * 60*1000
        }).then(success => {
            var data = commonService.Success(success);
            //console.log("data == ", JSON.stringify(data));
            $scope.total = 0;
            $scope.count = 0;
            $scope.count_done = 0;
            $scope.count_sent = 0;
            
            if (data && data.length) {
                data.forEach(item => {
                    for (var i = 0; i < item.services.length; i++) {
                        $scope.count++;
                    }
    
                    $scope.count_done += item.count_done;
                    $scope.count_sent += item.count_sent;
                    $scope.total += item.total;
                });
            }
           
            $scope.records = data
            if ( $scope.records.length > 20)
                $scope.totalDisplayed = 20
            else
                $scope.totalDisplayed =  $scope.records .length;
            })
    }

    $scope.templates = [
        {
            name : 'Báo cáo gói khám',
            value : 'examination'
        },
        {
            name : 'Chỉ định dịch vụ',
            value : 'request_paraclinical'
        },
        {
            name : 'Tất cả',
            value : 'all'
        }
    ]
    $scope.paymentTypes = [ 
        {
            name : 'Tiền mặt',
            value : 'postpaid'
        },
        {
            name : 'Credit DrOH',
            value : 'prepay'
        },
        {
            name : 'Tất cả',
            value : ''
        }
    ]
    $scope.sources = [
        {
            name : 'Hồng Đức',
            value : 'hong_duc'
        },
        {
            name : 'Dr Khoa',
            value : 'drkhoa'
        },
        {
            name : 'Tất cả',
            value : ''
        }
    ];
    $scope.exportData = function (tableId) {
        var blob = new Blob([document.getElementById(tableId).innerHTML], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8"
        });
        saveAs(blob, "Report.xls");
    };
    
    $scope.chooseFile = function () {
        $('input[type=file]').click();
    };


    $scope.Compare = function(){
        var difRecord = []
        var data = $scope.importData;
        var localData = $scope.records
        data.forEach(item =>{
            for (var i =0;i < localData.length;i++){
                var lcItem = localData[i];

                if (lcItem.patient_code == item.patient_code){
                    if (lcItem.total != item.total){
                        item["description"] = "Khác tổng tiền"
                        return difRecord.push(item);
                    }

                    return;
                }

                if (lcItem.patient_code !== item.patient_code && i == localData.length - 1 ){
                    item["description"] = "Không tồn tại"
                    return difRecord.push(item);
                }
            }
        })

        var notExsit =  localData.filter(item =>{
           for (var i=0;i <  data.length;i++){
               if (data[i].patient_code == item.patient_code)
                   return false;
           }

           return true;
        })

        if( notExsit &&  notExsit.length > 0){
            notExsit.forEach(item => {
                item["description"] = "Chưa thanh toán bên HIS";
                return difRecord.push(item);
            })
        }

        $scope.diffRecords = difRecord;
        console.log("diffRecords ",$scope.diffRecords);
    }

    $scope.importFile = function (result) {
        console.log("result ==",result);
        $scope.importData = [];
        $scope.importCount = 0;
        if (result){
            console.log("result import === ", result);
            if (result.data) {
                result.data.map(function (item) {
                    console.log("item ==",item);
                    var inputData = {}

                    if (item['patient_code'] && item['patient_code'] != ""){
                        inputData.patient_code = parseInt(item["patient_code"])
                    }
                    if (item['total'] && item['total'] != ""){
                        inputData.total = parseInt(item["total"])
                    }

                    $scope.importData.push(inputData)
                   
                });
                $scope.importCount = $scope.importData.length;
            }
        }

        $scope.Compare() 
    };


    $scope.init = function () {
        $scope.rdOtpSearch = "patient_code"
        $scope.selectedCategory = "all";
        $scope.selectedPaymentType = "";
        $scope.selectedSource = "";
        Search()
    }

    $scope.Export = function (tableid) {
        var wb = XLSX.utils.table_to_book(document.getElementById(tableid));
        //XLSX.writeFile(wb, "export.xlsx");
        Search('excel');
        //Search('pdf');
    }

    $scope.ExportUitl = function(type){
        var dateFrom = angular.element("#dateFrom").val();
        var dateTo = angular.element("#dateTo").val();

        if (!dateFrom  || dateFrom .trim() == "" || !dateTo || dateTo.trim() == '' )
            return $mdDialog.show($mdDialog.alert()
            .clickOutsideToClose(true)
            .title('Thông báo')
            .textContent('Bạn phải chọn ngày bắt đầu và kết thúc để xuất báo cáo.')
            .ariaLabel('Cảnh báo')
            .ok('Đóng'));
            
        if(type == 'excel'){
            return $mdDialog.show({
                templateUrl: '/client/views/manage_report/popupExport.html',
                locals : {},
                controller: function (scope, locals) {
                    scope.list_template = [
                        {
                            name : 'Danh sách theo mã bệnh nhân',
                            key : 'exam_report'
                        },
                        {
                            name : 'Chi tiết dich vụ bệnh viện',
                            key : 'oh_order_excel_2'
                        }
                    ]
                    scope.init = function (scope) {
                     
                    }

                    scope.selectTemplate = function(item){
                        scope.export_template = item.key;
                        scope.close();
                    }

                    scope.close = function(){
                        if (scope.export_template){
                            $mdDialog.hide(scope.export_template);
                        }else{
                            $mdDialog.hide();
                        }
                       
                    }

                }
            }).then(function (template) {
                // locals
                  $scope.export_template = template
                  Search('excel')
            })
        }
        else if (type == 'pdf')
            Search('pdf');
    }

    $scope.Clear = function(){
        $scope.importData = [];
        $scope.diffRecords = [];
        $scope.importCount = 0;
    }

    $scope.Submit = function (evt) {
        evt.preventDefault();
        Search()
    }

    $scope.Detail = function (index) {
        if (index == $scope.selectedIndex) {
            $scope.selectedIndex = null;
        } else
            $scope.selectedIndex = index;
    }

    $scope.LoadMore = function(){
        $scope.totalDisplayed += 20;    
    }

    $scope.SearchService = function (params) {
        var params = { name : params }
        return $http({
            url: SEARCH_HEALTH_SERVICE,
            params: params,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            console.log("data ", data)
            return data;
        })
    }

})
