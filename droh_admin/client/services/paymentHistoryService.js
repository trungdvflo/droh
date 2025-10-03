/**
 * Created by Admin on 5/22/2017.
 */
angular.module("myApp").factory ('PaymentHistoryService',function (commonService) {
    var TotalCashIn = function (type,callback,options) {
        try{
            var url  = "/payment-his/cash-in/total?"
            var splitSymbol = "";
            if(type){
                url += splitSymbol + "type=" + type;
                splitSymbol = "&"
            }

            if (options){
                // if set cashIn = 1 --> thong ke tất cả cash in từ thẻ cào và thẻ ngân hàng.
                url += splitSymbol + "cashIn=" + options.cashIn;
            }
            commonService.sendDataWithPermission('payment.his.cashin.total', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var CashInStat = function (callback) {
        try{
            var url  = "/payment-his/cash-in/stat?";
            commonService.sendDataWithPermission('payment.his.cashin.stat', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }


    var CashInStatMonthsInYear = function (year,callback) {
        if(!year  ){
            callback("Year is null");
            return;
        }
        var url  = "/payment-his/cash-in/stat/inYear?year=" + year
        commonService.sendDataWithPermission('payment.his.cashin.stat.inyear', {}, url, 'GET', callback);
    }

    var GetPaymentHistoryByUserID = function (userId,dateFrom,dateTo,callback,options) {
        try{
            var url = "/payment-his/user/" + userId
            url += "?"
            var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }

            if (options){
                if(options.page){
                    url += symbolSplit + "page=" + options.page;
                }
            }
            
            commonService.sendDataWithPermission('payment.his.user.detail', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var TotalPaymentHistoryByUserID = function (userId,dateFrom,dateTo,callback,options) {
        try{
            var url = "/payment-his/user/" + userId +"/count"
            url += "?"
            var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }
            commonService.sendDataWithPermission('payment.his.user.count', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var CountPageByUserIDAndDateRange = function (userId,dateFrom,dateTo,callback,options) {
        try{
            var url = "/payment-his/user/" + userId +"/page"
            url += "?"
            var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }
            commonService.sendDataWithPermission('payment.his.user.page', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var ExportExcelByUserIDAndDateRange =function (userId,dateFrom,dateTo,callback,options) {
        try{
            var url = "/payment-his/user/" + userId +"/export"
            url += "?"
            var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }
            
            commonService.sendDataWithPermission('manage_system.payment_method.deatail', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }


    /*
     * Report Revenue
     */
    //var ReportRevenue = function (dateFrom,dateTo,callback) {
    var ReportRevenue = function (callback,options) {
        try{
            var url = "/payment-his/cash-in/report"
            /*var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }*/

            var strParam = commonService.genParamsURL(options);
            url += strParam

            commonService.sendDataWithPermission('payment.his.cashin.report', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    //var ReportRevenueTransaction  = function (dateFrom,dateTo,callback,options) {
    var ReportRevenueTransaction  = function (callback,options) {
        try{
            var url = "/payment-his/cash-in/report/transaction"
            /*var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }

            if(options){
                if(options.page){
                    url += symbolSplit + "page=" + options.page;
                    symbolSplit = "&";
                }
            }*/

            var strParam = commonService.genParamsURL(options);
            url += strParam

            commonService.sendDataWithPermission('payment.his.cashin.report.transaction', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }
    
    //var CountRevenueTransactionByDateRange = function (dateFrom,dateTo,callback) {
    var CountRevenueTransactionByDateRange = function (callback,options) {
        try{
            var url = "/payment-his/cash-in/report/transaction/paging"
            /*var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }*/

            var strParam = commonService.genParamsURL(options);
            url += strParam

            commonService.sendDataWithPermission('payment.his.cashin.report.transaction.page', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    //var ExportExcelRevenueTransactionByDateRange = function (dateFrom,dateTo,callback) {
    var ExportExcelRevenueTransactionByDateRange = function (options) {
        try {
            var url = "/payment-his/cash-in/report/transaction/excel"
            /*var symbolSplit = "";
            if (dateFrom) {
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if (dateTo) {
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }*/

            var strParam = commonService.genParamsURL(options);
            url += strParam

            return url


            //commonService.sendDataWithPermission('payment.his.cashin.report.transaction.excel', {}, url, 'GET', callback);
        } catch (ex) {
            callback(ex);
            console.log(ex);
        }
    }

            /*
             * Report Service
             */


    var ReportServiceByDateRange = function (callback,options) {
        try{
            var url = "/payment-his/services/report"
            /*var url = "/payment-his/services/report?"
            var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }*/

            var strParam = commonService.genParamsURL(options);
            url += strParam

            commonService.sendDataWithPermission('payment.his.services.report', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var ReportServiceTransaction  = function (callback,options) {
        try{
            var url = "/payment-his/services/report/transaction"
            /*var url = "/payment-his/services/report/transaction?"
            var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }

            if(options){
                if(options.page){
                    url += symbolSplit + "page=" + options.page;
                    symbolSplit = "&";
                }
            }*/

            var strParam = commonService.genParamsURL(options);
            url += strParam

            commonService.sendDataWithPermission('payment.his.services.report.transaction', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var CountServiceTransactionByDateRange = function (callback,options) {
        try{
            var url = "/payment-his/services/report/transaction/paging"
            /*var url = "/payment-his/services/report/transaction/paging?"
            var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }*/

            var strParam = commonService.genParamsURL(options);
            url += strParam

            commonService.sendDataWithPermission('payment.his.services.report.transaction.paging', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var ExportExcelServiceTransactionByDateRange = function (options) {
        try{
            var url = "/payment-his/services/report/transaction/excel"
            /*var url = "/payment-his/services/report/transaction/excel?"
            var symbolSplit = "";
            if(dateFrom){
                url += symbolSplit + "fromDate=" + dateFrom;
                symbolSplit = "&";
            }

            if(dateTo){
                url += symbolSplit + "toDate=" + dateTo;
                symbolSplit = "&";
            }*/

            var strParam = commonService.genParamsURL(options);
            url += strParam

            //commonService.sendDataWithPermission('payment.his.services.report.transaction.excel', {}, url, 'GET', callback);

          
            return url

        }catch (ex){
            callback(ex);
        }
    }

    var AccountantCheckReceived = function(paymentId,isCheck,userId,callback){
        var url = "/payment-his/" + paymentId + "/accountant-receive";
        var data = {
            one_health_msg : {
                user : userId,
                check : isCheck
            }
        }
        commonService.sendDataWithPermission('payment.his.account.check_receive', data, url, 'POST', callback);
    }

    return {
        TotalCashIn : TotalCashIn,
        CashInStat : CashInStat,
        CashInStatMonthsInYear : CashInStatMonthsInYear,
        GetPaymentHistoryByUserID : GetPaymentHistoryByUserID,
        TotalPaymentHistoryByUserID : TotalPaymentHistoryByUserID,
        CountPageByUserIDAndDateRange : CountPageByUserIDAndDateRange,
        ExportExcelByUserIDAndDateRange : ExportExcelByUserIDAndDateRange,
        ReportRevenue : ReportRevenue,
        ReportRevenueTransaction : ReportRevenueTransaction,
        CountRevenueTransactionByDateRange : CountRevenueTransactionByDateRange,
        ExportExcelRevenueTransactionByDateRange : ExportExcelRevenueTransactionByDateRange,
        ReportServiceByDateRange : ReportServiceByDateRange,
        ReportServiceTransaction : ReportServiceTransaction,
        CountServiceTransactionByDateRange  : CountServiceTransactionByDateRange,
        ExportExcelServiceTransactionByDateRange : ExportExcelServiceTransactionByDateRange,
        AccountantCheckReceived : AccountantCheckReceived
    }
})