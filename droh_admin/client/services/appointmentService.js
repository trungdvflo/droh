/**
 * Created by Admin on 5/31/2017.
 */
angular.module("myApp").factory ('AppointmentService',function (commonService) {
    var GetList = function (callback,options){
        try{
            var url = "/appointments?";
            var symbol = "";
            if(options){
                if(options.page){
                    url += symbol + "page=" + options.page;
                    symbol = "&"
                }

                if(options.status){
                    url += symbol + "status=" + options.status;
                    symbol = "&"
                }

                if(options.from){
                    url += symbol + "from=" + options.from;
                    symbol = "&"
                }

                if(options.to){
                    url += symbol + "to=" + options.to;
                    symbol = "&"
                }

                if(options.search){
                    url += symbol + "search=" + options.search;
                    symbol = "&"
                }
            }
            commonService.sendDataWithPermission('manage_appointment.list',{}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var FindByID = function (id,callback) {
        try{
            var url = "/appointments/" + id + "?";
            commonService.sendDataWithPermission('manage_appointment.detail',{}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
            console.log(ex);
        }
    }

    var GetPageCount = function (callback,options) {
        try{
            var url = "/appointments/page?";
            var symbol = "";
            if(options){
                if(options.status){
                    url += symbol + "status=" + options.status;
                    symbol = "&"
                }

                if(options.group){
                    url += symbol + "group=" + options.group;
                    symbol = "&"
                }

                if(options.from){
                    url += symbol + "from=" + options.from;
                    symbol = "&"
                }

                if(options.to){
                    url += symbol + "to=" + options.to;
                    symbol = "&"
                }

                if(options.search){
                    url += symbol + "search=" + options.search;
                    symbol = "&"
                }
            }
            commonService.sendDataWithPermission('manage_appointment.list',{}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
            console.log(ex);
        }
    }
    
    var GetListAndCount = function (callback,options){
        try{
            var url = "/appointments?";
            var symbol = "";
            if(options){
                if(options.page){
                    url += symbol + "page=" + options.page;
                    symbol = "&"
                }

                if(options.status){
                    url += symbol + "status=" + options.status;
                    symbol = "&"
                }

                if(options.from){
                    url += symbol + "from=" + options.from;
                    symbol = "&"
                }

                if(options.to){
                    url += symbol + "to=" + options.to;
                    symbol = "&"
                }

                if(options.name){
                    url += symbol + "search=" + options.name;
                    symbol = "&"
                }
            }
            commonService.sendDataWithPermission('appointments.list',{}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }
    
    var Print = function (callback, options) {
        try{
            var url = "/appointments/print?";
            var symbol = "";
            if(options){
                if(options.page){
                    url += symbol + "page=" + options.page;
                    symbol = "&"
                }

                if(options.status){
                    url += symbol + "status=" + options.status;
                    symbol = "&"
                }

                if(options.from){
                    url += symbol + "from=" + options.from;
                    symbol = "&"
                }

                if(options.to){
                    url += symbol + "to=" + options.to;
                    symbol = "&"
                }

                if(options.name){
                    url += symbol + "search=" + options.name;
                    symbol = "&"
                }
            }
            commonService.sendDataWithPermission('appointments.print',{}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }
    
    var Export = function (callback, options) {
        var url = "/appointments/export?"
        var symbol = ""
        if(options){
            if(options.page){
                url += symbol + "page=" + options.page
                symbol = "&"
            }

            if(options.status){
                url += symbol + "status=" + options.status
                symbol = "&"
            }

            if(options.from){
                url += symbol + "from=" + options.from
                symbol = "&"
            }

            if(options.to){
                url += symbol + "to=" + options.to
                symbol = "&"
            }

            if(options.name){
                url += symbol + "search=" + options.name
                symbol = "&"
            }
        }
        commonService.sendDataWithPermission('appointments.export',{}, url, 'GET', callback)
    }

    return {
        GetList : GetList,
        FindByID : FindByID,
        GetPageCount : GetPageCount,
        GetListAndCount : GetListAndCount,
        Print : Print,
        Export : Export
    }
})