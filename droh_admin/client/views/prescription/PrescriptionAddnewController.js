/**
 * Created by Admin on 6/30/2017.
 */
angular.module("myApp").controller("PrescriptionAddnewController",function ($scope,$location,$routeParams,PrescriptionService,$mdDialog, commonService) {
    $scope.id = $routeParams.id;
    $scope.orginalPrescriptionStatus = null;
    $scope.patients = {};
    $scope.selectedDrug = {};
    $scope.prescription = {
        created_time: '',
        payment_type : 0,
        type: 1,
        diagnose : '',
        summary_note : '',
        //type : 0,
        status : 1,
        //total_credit : 0,
        delivery_fee : 0,
        order_ticket_id : '',
        money_per_credit : 1000,
        prescription: [],
        icd10: [],
        deleted: 0
    };
    /*{
                drug : {
                    drug_material_id : Number,
                    proprietary_name : String,
                    insurance_name : String,
                    original_name : String,
                    price : Number,
                    code : String,
                    code_insurance : String
                },
                total_quantity : Number,
                days : Number,
                how_use : {
                    morning : {
                        quantity : Number,
                        note : ""
                    },
                    afternoon : {
                        quantity : Number,
                        note : ""
                    },
                    evening : {
                        quantity : Number,
                        note : ""
                    },
                    night : {
                        quantity : Number,
                        note : ""
                    }
                },
                unit : String,
                other_use : String,
                usage : String,
                note : String
            }*/
    $scope.listStatus = [
        {
            key : "Chờ xác nhận",
            value : 1
        },
        {
            key : "Đã nhận",
            value : 2
        },
        {
            key : "Xác nhận thanh toán",
            value : 3
        },
        {
            key : "Xác nhận thanh toán",
            value : 4
        },
        {
            key : "Chờ giao hàng",
            value : 5
        },
        {
            key : "Hoàn thành",
            value : 6
        }
    ]
    
    $scope.payment_types = [
        {
            key : "Trả trước",
            value : 1
        },
        {
            key : "Trả sau",
            value : 2
        },
        {
            key : "Chưa thanh toán",
            value : 3
        }
    ]
    
    $scope.sex = [ 'không xác định', 'nam', 'nữ' ];
    
    $scope.selectPatient = function(item) {
        $scope.selectedPatient = item;
        $scope.prescription.patient = { id : item._id };
    }
    
    $scope.selectDoctor = function(item) {
        $scope.selectedDoctor = item;
        $scope.prescription.doctor = { id : item._id };
    }
    
    $scope.saveSelectedDrug = function() {
        $scope.prescription.prescription.push($scope.selectedDrug);
        $scope.foundDrugs = $scope.foundDrugs.filter(function (obj) {
            return (obj.drug_material_id != $scope.selectedDrug.drug.drug_material_id)
        });
        $scope.toggleTabs('.tab-drug-general', '.tab-content');
        console.log($scope.prescription.prescription);
    }
    
    $scope.saveSelectedIcd10 = function(item) {
        $scope.selectedIcd = {
            code : item.code,
            description : item.description
        }
        $scope.prescription.icd10.push($scope.selectedIcd);
        $scope.foundIcds = $scope.foundIcds.filter(function (obj) {
            return (obj.code != $scope.selectedIcd.code)
        });
        $scope.toggleTabs('.tab-drug-general', '.tab-content');
    }
    
    $scope.unSelectDrug = function(item) {
        var arr = $scope.prescription.prescription;
        arr = arr.filter(function (obj) {
            return (obj.drug.drug_material_id != item.drug.drug_material_id) ? obj : false;
        });
        $scope.prescription.prescription = arr;
    }
    
    $scope.unSelectIcd = function(item) {
        var arr = $scope.prescription.icd10;
        arr = arr.filter(function (obj) {
            return (obj.code != item.code) ? obj : false;
        });
        $scope.prescription.icd10 = arr;
    }
    
    $scope.selectDrug = function(item){
        $scope.selectedDrug = {
            drug : {
                drug_material_id : item.drug_material_id,
                proprietary_name : item.proprietary_name,
                insurance_name : item.original_name,
                original_name : item.original_name,
                price : item.price,
                code : item.code,
                code_insurance : item.code
            },
            total_quantity : parseInt(item.quantity_num || 0),
            //days : 'days content',
            how_use : {
                morning : {
                    quantity : parseInt(item.morning || 0),
                    note : ""
                },
                afternoon : {
                    quantity : parseInt(item.noon || 0),
                    note : ""
                },
                evening : {
                    quantity : parseInt(item.evening || 0),
                    note : ""
                },
                night : {
                    quantity : parseInt(item.night || 0),
                    note : ""
                }
            },
            unit : 'viên',
            other_use : '',
            usage : '',
            note : ''
        }
        $scope.toggleTabs('.tab-drug-dosage', '.tab-content');
        
    }
    
    $scope.searchDrug = function(property, name) {
        var data = {
            one_health_msg : {
                proprietary_name: property,
                original_search: name
            }
        }
        commonService.sendRequestWithPermission('drugs.search', data, 'drugs/find-proprietary-name', 'POST', function (result) {
            if(result.data.one_health_msg.length == 0) 
                return;
            if($scope.prescription.prescription.length==0) {
                $scope.foundDrugs = result.data.one_health_msg;
                return;
            }
            var arr = result.data.one_health_msg;
            var item = {};            
            for(var i=0; i<$scope.prescription.prescription.length; i++) {
                item = $scope.prescription.prescription[i];
                arr = arr.filter(function (obj) {
                    return (obj.drug_material_id != item.drug.drug_material_id)
                });
            }
            $scope.foundDrugs = arr;
        });
    }
    
    $scope.searchICD10 = function(code) {
        var data = {
            one_health_msg : {
                key: code
            }
        }
        commonService.sendRequestWithPermission('medical_support.icd_code.search', data, 'icd/find', 'POST', function (result) {
            if(result.data.one_health_msg.length == 0) 
                return;
            if($scope.prescription.icd10.length==0) {
                $scope.foundIcds = result.data.one_health_msg;
                return;
            }
            var arr = result.data.one_health_msg;
            var item = {};            
            for(var i=0; i<$scope.prescription.icd10.length; i++) {
                item = $scope.prescription.icd10[i];
                arr = arr.filter(function (obj) {
                    return (obj.code != item.code)
                });
            }
            $scope.foundIcds = arr;
        });
    }
    
    $scope.toggleTabs = function(tab, tabs) {
        $(tabs).addClass('no_display');
        $(tab).removeClass('no_display');
    }
    
    function getUsers(type, callback) {
        var data = { type : type }
        commonService.sendRequestWithPermission('userlist', data, 'users', 'GET', function(result){
          callback(result.data.one_health_msg);
        });
    }
    
    function getPatients() {
        return getUsers( 3, function (result) {
            $scope.patients = result;
        });
    }
    
    function getDoctors() {
        return getUsers( 2, function (result) {
            $scope.doctors = result;
        });
    }
    
    $scope.savePrescription = function() {
        var data = {
            one_health_msg: {
                prescription : $scope.prescription
            }
        }
        commonService.sendRequestWithPermission('prescriptions.add', data, 'prescriptions', 'POST', function (result) {
            if(typeof result.data.one_health_msg.doctor != 'undefined') {
                $scope.showSuccessMsg = true;
            }
        });
    }
    
    $("#createdDate").datetimepicker({
        ignoreReadonly: true,
        format: 'MM/DD/YYYY'
    }).on('dp.change', function(e){ 
        $scope.prescription.created_time = e.date.format(e.date._f, 'MM/DD/YYYY');
    })
    
    //execute
    getPatients();
    getDoctors();
})