angular.module("myApp").factory("Helper",function($http, $q, $localStorage) {
    return {
        ConvertFromDateToDate(key){
            let date = { from : new Date(), to : new Date() };
            switch (key) {
                case "this_week":
                    date.from = moment().startOf('week');
                    date.to = moment().endOf('week');
                    break;
                case "this_month":
                    date.from = moment().startOf('month');
                    date.to = moment().endOf('month');
                    break;
                case "this_year":
                    date.from = moment().startOf('year');
                    date.to = moment().endOf('year');
                    break;
                case "last_week":
                    date.from = moment().week(moment().week() - 1).startOf('week');
                    date.to = moment().week(moment().week() - 1).endOf('week');
                    break;
                case "last_month":
                    date.from = moment().month(moment().month() - 1).startOf('month');
                    date.to = moment().month(moment().month() - 1).endOf('month');
                    break;
                case "last_year":
                    date.from = moment().year(moment().year() - 1).startOf('year');
                    date.to = moment().year(moment().year() - 1).endOf('year');
                    break;
                default:
                    break;
            }
            date.from = new Date(date.from);
            date.to = new Date(date.to);
            return date;
        },
        PrintHtmlPage(printContents){
            return new Promise( (resolve, reject) =>{
                const PATH_PRINT_FILE = "../views/layout/printPage.html";
                $http({ url: PATH_PRINT_FILE, method: "GET" }).then(success => {
                    let htmlFile = success.data.replace('[[ABC]]', printContents);
                    resolve(htmlFile);
                }).catch(err => {
                    reject(err);
                });
            })
        },
        PrintHtmlPageSimple(printContents){
            const PATH_PRINT_FILE = "../views/layout/printPage.html";
            return $http.get(PATH_PRINT_FILE).then(function(success) {
                let htmlFile = success.data.replace('[[ABC]]', printContents);
                return htmlFile;
            });
        },
        ConvertCurrency(params, options = { maximumFractionDigits: 0 }) {
            if (params && !isNaN(params)) {
                return params.toLocaleString(undefined, options);
            }
        },
        ConvertPaymentMethodVisa(value){
            if (value && value.match(/visa\/master/i)) {
                return "visa_payment";
            }
            
            return value;
        },
        ConvertValueMethod(value) {
            if (typeof(value) == "string") {
                if (value.match(/visa\/master/i)) {
                    return "visa_payment";
                }
            }
            return value;
        },
        GetInfoUserLogin(){
            if ($localStorage["userInfo"]) { return $localStorage["userInfo"]; }
            return "";
        },
        AllReplace(stringOrigin, obj) {
            if (typeof(stringOrigin) !== 'string' || typeof(obj) !== 'object') { return false; }
            var retStr = stringOrigin;
            for (var x in obj) {
                retStr = retStr.replace(new RegExp(x, 'g'), obj[x]);
            }
            return retStr;
        },
        GetTimeRemain(from, to = new Date()){
            if (!moment.isDate(from) || !moment.isDate(to)) { return false; }
            let timeString = moment(from).from(to,true);
            return this.AllReplace(timeString,{ 'minutes': 'phút', 'hours': 'giờ', 'seconds': 'giây', 'days': 'ngày' });
        },        
    }
});
