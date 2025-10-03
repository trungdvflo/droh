// controllers/ErrorcodeController
var ErrorcodeModel = require('../models/errorcode');
var errorcode =  {
    add: function(data, successCallback, errorCallback) {
        var data = {
            code: data.code,
            description: data.description
        };
        ErrorcodeModel.get( {code: data.code} , function(result) {
            if(result.length > 0) {
                console.log('This code is existed, try others', result.length);
                errorCallback();
            }
            ErrorcodeModel.add(data, function() {
                ErrorcodeModel.writeFile(function(){
                    successCallback();
                });
            });
        });
    },
    remove: function(data, successCallback, errorCallback) {
        data = {code: data.code};
        ErrorcodeModel.get(data , function(result) {
            if(result.length == 0) {
                successCallback();
                return true;
            }
            ErrorcodeModel.remove(data, function() {
                ErrorcodeModel.writeFile(function(){
                    successCallback();
                });
            });
        });
    },
    update: function(data, callback) {
        data = {
            code: data.code,
            description: data.description
        };
        ErrorcodeModel.update(data, function() {
            ErrorcodeModel.writeFile(function(){
                callback();
            });
        });
    },
    search: function(data, callback) {
        ErrorcodeModel.search( data, function(result) {
            callback(result);
        });
    },
    getItemFromFile: function(data) {
        return ErrorcodeModel.getItemFromFile( {code: data.code} );
    },
    getAllFromFile: function(data) {
        return ErrorcodeModel.getAllFromFile();
    }
}

module.exports = errorcode;
