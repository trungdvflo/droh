/**
 * Created by Admin on 5/22/2017.
 */
angular.module("myApp").factory ('ProvinceService',function (commonService) {
    var GetList = function (callback,options) {
        try{
            var url  = "/provinces";
            commonService.sendDataWithPermission('provinces.list', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }

    var FindByID = function (id,callback,options) {
        try{
            var url  = "/provinces/" + id;
            commonService.sendDataWithPermission('provinces.detail', {}, url, 'GET', callback);
        }catch (ex){
            callback(ex);
        }
    }
    
    var assignControlValues = function(control, values, value) {
        $(control).select2({data:values}).val(value).trigger('change.select2')
    }

    var assignProvinceDistrictToControl = function(controlProvince, province_id, district_id, provinces, callback) {
        var data = ( !(provinces || null) ) ? {province_id:province_id,do_get_province:true} : {province_id:province_id}
        commonService.sendRequestWithPermission('provinces.get-province-district', data, 'provinces/get-province-district', 'GET', function(result) {
            var provinceData = (result.data.one_health_msg.provinces || provinces)
            var districtData = result.data.one_health_msg.districts || []
            // province
            if(provinces) {
                provinceData = provinces
            } else {
                provinceData = provinceData.map(function(obj) {
                    return { id : obj.province_id, text: obj.vi_name }
                })
            }
            
            assignControlValues(controlProvince, provinceData, province_id)
            // district
            var districtControl = $(controlProvince).attr('district')
            if(typeof districtControl != 'undefined') {
                districtData = districtData.map(function(obj) {
                    return { id : obj.district_id, text: obj.vi_name }
                })
                assignControlValues(districtControl, districtData, district_id)
            }
            if(typeof callback == 'function')
                callback(provinceData)
       })
    }
    
    var assignProvinceDistrictWardToControl = function(controlProvince, province_id, district_id, ward_id, provinces, callback) {
        var data = ( !(provinces || null) ) ? 
            {province_id:province_id, district_id:district_id, do_get_province:true} : 
            {province_id:province_id, district_id:district_id}
        commonService.sendRequestWithPermission('provinces.get-province-district', data, 'provinces/get-province-district-ward', 'GET', function(result) {
            var provinceData = (result.data.one_health_msg.provinces || provinces)
            var districtData = result.data.one_health_msg.districts || []
            var wardData = result.data.one_health_msg.wards || []
            // province
            if(provinces) {
                provinceData = provinces
            } else {
                provinceData = provinceData.map(function(obj) {
                    return { id : obj.province_id, text: obj.vi_name }
                })
            }
            assignControlValues(controlProvince, provinceData, province_id)
            // district
            var districtControl = $(controlProvince).attr('district')
            if(typeof districtControl != 'undefined') {
                districtData = districtData.map(function(obj) {
                    return { id : obj.district_id, text: obj.vi_name }
                })
                assignControlValues(districtControl, districtData, district_id)
                // ward
                var wardControl = $(districtControl).attr('ward')
                if(typeof wardControl != 'undefined') {
                    wardData = wardData.map(function(obj) {
                        return { id : obj.ward_id, text: obj.vi_name }
                    })
                    assignControlValues(wardControl, wardData, ward_id)
                }
            }
            
            if(typeof callback == 'function')
                callback(provinceData)
       })
    }
    
    return {
        GetList : GetList,
        FindByID : FindByID,
        assignProvinceDistrictToControl: assignProvinceDistrictToControl,
        assignProvinceDistrictWardToControl: assignProvinceDistrictWardToControl
    }
})