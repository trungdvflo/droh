/**
 * Created by Admin on 5/22/2017.
 */
angular.module("myApp").factory ('DistrictService',function (commonService) {
    var GetList = function (callback,options) {
        try{
            var url  = "/districts"
            commonService.sendDataWithPermission('districts.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var FindByID = function (id,callback,options) {
        try{
            var url  = "/districts/" + id;
            commonService.sendDataWithPermission('districts.detail', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }
    
    var FindByProvince  = function (province,callback,options) {
        try{
            var url  = "/districts/find/province"
            var data = {
                one_health_msg : {
                    data : {
                        province :{
                            id : province
                        }
                    }
                }
            }
            commonService.sendDataWithPermission('districts.list', data, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }
    }
    
    var FindByDistrict  = function (district,callback,options) {
        try{
            var url  = "/wards/find/district"
            var data = {
                one_health_msg : {
                    data : {
                        district :{
                            id : district
                        }
                    }
                }
            }
            commonService.sendDataWithPermission('wards.list', data, url, 'POST', callback);
        }catch (ex){
            callback(ex);
        }
    }
    
    function setControlValue(control, values, value, callback) {
        $(control).empty().select2({ data : values }).val(value).trigger('change.select2')
        if(typeof callback == 'function')
            callback(values)
    }
    
    function setDistrictDataByProvince(province_id, control, current_value, values, callback) {
        if( !(values || null) && province_id )
            return FindByProvince(province_id, function(err, result) {
                if(err || !result)
                    return
                var data = result.data.one_health_msg
                if($.isEmptyObject(data))
                    return
                data = data.map(function(obj) {
                    return { id : obj.district_id, text: obj.vi_name }
                })
                setControlValue(control, data, current_value, callback)
            })
        setControlValue(control, values, current_value, callback)
    }
    
    function setWardDataByDistrict(district_id, control, current_value, values, callback) {
        if( !(values || null) && district_id )
            return FindByDistrict(district_id, function(err, result) {
                if(err || !result)
                    return
                var data = result.data.one_health_msg
                if($.isEmptyObject(data))
                    return
                data = data.map(function(obj) {
                    return { id : obj.ward_id, text: obj.vi_name }
                })
                setControlValue(control, data, current_value, callback)
            })
        setControlValue(control, values, current_value, callback) 
    }
    
    return {
        GetList : GetList,
        FindByID : FindByID,
        FindByProvince : FindByProvince,
        FindByDistrict : FindByDistrict,
        setDistrictDataByProvince: setDistrictDataByProvince,
        setWardDataByDistrict: setWardDataByDistrict
    }
})