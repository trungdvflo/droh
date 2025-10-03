var OTHER_SERVER = "";
var INVOICE_DETAIL = "/invoices/:id"; // Get method
var SAVE_INVOICE = "/invoices/:id" // PUT method
angular.module("myApp").controller("InvoiceFormController", function ($scope, $sessionStorage, $http, $location, $cookies, $routeParams, $mdDialog, $storageService) {
    $scope.id = $routeParams.id;
    $scope.invoice = {}
    $scope.saveSuccess = false;

    function Init () {
        var url = INVOICE_DETAIL.replace(":id",$scope.id);
        $http({
            url:url,
            method: "GET",
        }).then(function (result) {
            console.log("result == ",result)
            if(result.data.result == "true"){
                $scope.invoice = result.data.one_health_msg;
                $scope.accountantVerify = $scope.invoice.accountant_verify || false;
            }
        })
    }

    $scope.init = Init();
    
    $scope.ShowDetailInvoice = function(invoice){
        console.log(invoice);
        switch (invoice.invoiceType){
            case "prescription":
                var id = typeof invoice.prescription == 'object'? invoice.prescription._id : invoice.prescription
                $location.path("/prescription-detail/"+ id);
                break;
            case "service":
                var id = typeof invoice.order == 'object'? invoice.order._id : invoice.order;
                $location.path("/order-detail/"+ id);
                break;
            case "paraclinical":
                var id = typeof invoice.paraclinical == 'object'? invoice.paraclinical._id : invoice.paraclinical;
                $location.path("/paraclinical-detail/"+ id )
                break;
            case "appointment":
                var id = typeof invoice.appointment == 'object'? invoice.appointment._id : invoice.appointment;
                $location.path("/appointment-detail/"+ id )
                break;
            case "chat":
                break;
            case "call_his":
                break
            case "napas":
                break;
            case "one_pay":
                break;
            case "top_up":
                break;
            case "oh_card":
                break;
        }
    }

    $scope.Save = function(invoice){
        SAVE_INVOICE =  SAVE_INVOICE.replace(":id",$scope.id);
        $http({
            url :  SAVE_INVOICE,
            method : "PUT",
            data : {
                accountant_verify : $scope.accountantVerify || false 
            }
        }).then(function(success){
            if(success.data.result == "false"){
                throw success.data.error;
                return
            }

            if(success.data.result == "true"){
                $scope.saveSuccess = true;
                Init();
            }
        }).catch(function(error){
            $scope.saveSuccess = false;
            $scope.errorMsg = error.message
        })

    }   
});
