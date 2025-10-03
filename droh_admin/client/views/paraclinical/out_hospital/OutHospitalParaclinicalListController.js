var GETLIST_PARACLINICAL = "/paraclinical/v1";
var SEND_RESULT_ALL = "/paraclinical/send-patient";
var UPDATE_PARA = "/paraclinical/v1/:id";

angular.module("myApp").controller("OutHospitalParaclinicalListController", function ($scope,$http, $timeout,$mdDialog, $window, $location, ParaclinicalService, commonService) {
    $scope.search_speciality =  ""
    $scope.current_page = 1
    $scope.total_page = 1
    $scope.isSearch = false
    $scope.limit = 25;
    $scope.pages  = []
    $scope.typeSearchText = 'keyword';
    $scope.selectedResultFull = "";
    $scope.listSearchType =[
        {
            key : "Từ Khóa",
            value : 'keyword'
        },
        {
            key : "Mã dịch vụ",
            value : 'service_code'
        }
    ]
    $scope.btnCustom = {
        text : "Gữi kết quả",
        click : function(){
            $http({
                url : SEND_RESULT_ALL,
                method : "PUT",
                data : {
                    one_health_msg : {}
                }
            }).then(success =>{
                if(!success || !success.data || !success.data.result || success.data.result =="false" )
                    alert("Gữi kết quả thất bại")
                
                alert("Gữi kết quả thành công")
                $scope.Search(null,1);
            },err=>{
                console.log(err);
                alert("Gữi kết quả thất bại")
            })
        }
    }

    var status = [
        { id : 1, text : "Chờ xác nhận" },
        { id : 2, text : "Chờ đến bênh viện" },
        { id : 4, text : "Chờ kết quả" },
        { id : 5, text : "Hoàn thành" },
        { id : 5, text : "Hủy"}
    ]

    $scope.listStatus = [
        { value : 'draft', key : 'Chờ xác nhận' },
        { value : 'wait_regis', key : 'Chờ đến bệnh viện' },
        { value : 'registed', key : 'Chờ kết quả' },
        { value : 'cancel' , key : 'Đã hủy' },
        { value : 'refund' , key : 'Đã hoàn tiền' },
        { value : 'done' , key : 'Hoàn thành' }
    ]
    
    var options = {
        page : 1
    }
    
    $scope.ShowDetail = function (paraclinical) {
        $location.path("/paraclinical-detail/"+ paraclinical._id);
    }

    $scope.Edit = function (paraclinical) {
        $location.path("/paraclinical-edit/"+ paraclinical._id);
    }
    
    function GetListAndCount() {
        ParaclinicalService.GetListAndCount(function (err, result) {
            if(!result.data || !result.data.one_health_msg || result.data.result == "false")
                return console.log('error')
            var data = result.data.one_health_msg
            $scope.total_page =  data.pages
            var pages  = []
            for (var i = 1; i <= data.pages;i++ ){
                pages.push(i)
            }
            $scope.pages = pages
            $scope.paraclinicals = data.list
        }, options)
    }

    $scope.Search  = function (evt,page){
        var params = {
            limit : $scope.limit,
            page : page || 1,
            stat : true
        }

        if($scope.status){
            params.status = $scope.status;
            //alert($scope.status);
        }

        if ($scope.username && $scope.username.trim() != ""){
            params.username = $scope.username;
        }


        if ($scope.typeSearchText){
            if ($scope.typeSearchText  == 'service_code'){
                if($scope.search_value)
                    params.service_code = $scope.search_value
            }
                
            if ($scope.typeSearchText == 'keyword')
                if($scope.search_value && $scope.search_value.trim() != "")
                params.code = $scope.search_value
            
        }else{
            if($scope.search_value)
                params.search = $scope.search_value
        }
     
        if($scope.from)
            params.from = new Date($scope.from).toISOString();
        if($scope.to)
            params.to = new Date($scope.to).toISOString();
        

        if ($scope.selectedResultFull && $scope.selectedResultFull.trim() != ""){
            params.result_filter = $scope.selectedResultFull;
        }

        if ($scope.patient_code && $scope.patient_code != ""){
            params.patient_code = $scope.patient_code;
        }
        
        params.categoryType = "out_hospital";

        $http({
            url : GETLIST_PARACLINICAL,
            method : 'GET',
            params : params
        }).then(success=>{
            if (!success.data){
                throw new Error("problem with data")
                return;
            }

            var data = success.data;
            if(data.result == "true"){
                $scope.paraclinicals = data.one_health_msg.list;
                $scope.report = data.one_health_msg.report
                CallPage(data.one_health_msg.count,$scope.limit)
            }
        })
    }


    $scope.Search(null,1);

    function CallPage(total,limit){
        $scope.total_page = Math.ceil(total/limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
        console.log($scope.paging);
    }
    
    function getOptions() {
        return {
            searchvalue : $scope.search_value,
            from : $scope.from_date,
            to : $scope.to_date,
            status : $('#status').select2().val()
        }
    }
    

    
    $scope.printElement = function(obj) {
        ParaclinicalService.GetListAndPrint(function (err, result) {
            if(!result.data || !result.data.one_health_msg || result.data.result == "false")
                return console.log('error')
            var data = result.data.one_health_msg
            $scope.paraclinicals_print = data.list
            $timeout(function(){
                commonService.printElement(obj)
            }, 150)
        }, options)
    }
    
    $scope.ExportExcel = function() {
        options = getOptions()
        ParaclinicalService.GetListAndExportExcel(function(){
            $window.open('/file/danhsach_cls.xlsx', '_blank', '')
        }, options)
    }

    $scope.Detail = function(para){
        try{
            return $mdDialog.show({
                templateUrl: 'client/views/paraclinical/popup_detail.html',
                locals: {
                   paraclinical : para
                },
                controller: function (scope, locals) {
                    scope.paraclinical = locals.paraclinical;
                    
                    scope.list_status = [
                        {
                            key : "draft",
                            name : "Chờ xác nhận"
                        },
                        {
                            key : "wait_regis",
                            name : "Chờ đăng kí HIS"
                        },
                        {
                            key : "registed",
                            name : "Chờ kết quả"
                        },
                        {
                            key : "done",
                            name : "Hoàn thành"
                        },
                        {
                            key : "cancel",
                            name : "Đã hủy"
                        },
                        {
                            key : "refund",
                            name : "Hoàn tiền"
                        },
                    ]
                    scope.init = function () {
                        scope.selectedStatus = scope.paraclinical.paraclinical_status;
                    }
             
                    scope.close = function () {
                        $mdDialog.hide();
                    }

                    scope.update = function(){
                        var data = {
                            one_health_msg : { 
                                paraclinical_status :  scope.selectedStatus
                            }
                        }

                        $http({
                            url : UPDATE_PARA.replace(':id',scope.paraclinical._id),
                            method : 'PUT',
                            data : data
                        }).then(suc =>{
                            var data = commonService.Success(suc,true);
                            if (!suc.data)
                                return scope.errorHandle = {
                                    type : 'error',
                                    message : "Không thể kết nối hệ thống"
                                }

                            if (suc.data.result == 'false')
                                return scope.errorHandle = {
                                    type : 'error',
                                    message : suc.data.error.message
                                }

                            scope.close()
                        })

                    }
                }
            }).finally(function () {
                $scope.Search(null,1);
            })
        }catch(ex){
            console.error(ex);
            return false;
        }
    }
    
    function assignEvent() {
        $('#status').select2({data:status}).on('change',function(){
            $scope.status = $(this).select2('data')[0].id
        })
        $('#date_start').datetimepicker({
            format:'MM/DD/YYYY',
            ignoreReadonly:true
        }).on("dp.change", function (e) {
            $('#date_end').data("DateTimePicker").minDate(e.date)
            $scope.from_date = $(this).val()
        })
        $('#date_end').datetimepicker({
            format:'MM/DD/YYYY',
            ignoreReadonly:true,
            useCurrent: false
        }).on("dp.change", function (e) {
            $('#date_start').data("DateTimePicker").maxDate(e.date)
            $scope.to_date = $(this).val()
        })
    }
    
    assignEvent()
})
