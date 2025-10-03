// controllers/VersionController
var VersionModel = require('../models/version');
var RedisService = require('../service/redis');
var versionObj =  {
    getAll: function(callback) {
        return VersionModel.get({}, callback);
    },
    add: function(data, successCallback, errorCallback) {
        var data = {
            app_code: data.app_code,
            app_version: data.app_version,
            platform: data.platform,
            type: data.type,
            code: data.code,
            force: data.force,
            url: data.url,
            lastest: data.lastest
        };
        VersionModel.getItem( 
            {
                app_code: data.app_code,
                platform: data.platform,
                type: data.type
            }, 
            function(result) {
                if(result.length > 0) {
                    errorCallback();
                    return false;
                }
                VersionModel.addAttr(data, function() {
                    successCallback();
                });

                ClearCacheConfig().then(suc => { console.log(suc) })
            }
        );
    },
    remove: function(data, successCallback) {
        data = {
            app_code: data.app_code,
            platform: data.platform
        };
        VersionModel.removeAttr(data, function() {
            successCallback();
             ClearCacheConfig().then(suc => { console.log(suc) })
        });
    },
    update: function(data, callback) {
        var findObj = {
            app_code: data.finditem.app_code,
            platform: data.finditem.platform,
            type: data.finditem.type
        }
        var updateObj = {
            app_code: data.updateitem.app_code,
            app_version: data.updateitem.app_version,
            platform: data.updateitem.platform,
            type: data.updateitem.type,
            code: data.updateitem.code,
            force: data.updateitem.force,
            url: data.updateitem.url,
            lastest: data.updateitem.lastest
        }
        VersionModel.updateAttr(findObj, updateObj, callback);
        ClearCacheConfig().then(suc => { console.log(suc) })
    },
    search: function(data, callback) {
        var searchvalue = data.searchvalue || {};
        VersionModel.search( searchvalue, function(result) {
            var items = result[0].versions;
            function searchContent(item) {
                var appCode = item.app_code.toString();
                var appVersion = item.app_version.toString();
                var platform = item.platform || '';
                var code = item.code.toString();
                var url = item.url.toString();
                
                if ( appCode.indexOf(searchvalue) !== -1 )
                    return true;
                if ( appVersion.indexOf(searchvalue) !== -1 )
                    return true;
                if ( platform.indexOf(searchvalue) !== -1 )
                    return true;
                if ( code.indexOf(searchvalue) !== -1 )
                    return true;
                if ( url.indexOf(searchvalue) !== -1 )
                    return true;
                return false;
            }
            var arr = items.filter(searchContent);
            callback(arr);
        });
    }
}

async function ClearCacheConfig(){
    return new Promise(async (resolve,reject)=>{
        try{
            var result = await RedisService.RemoveCache('oh_config');
        }catch(ex){
            console.error(ex)
            reject(ex);
        }
    })
   
}

module.exports = versionObj;