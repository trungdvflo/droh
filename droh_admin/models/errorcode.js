// models/ErrorcodeModel
var mongoose = require('mongoose');
var fs = require('fs');
var db = require("./db");

if(!fs.existsSync( __dirname +  '/../multidata')){
    fs.mkdirSync( __dirname + '/../multidata');
}

if(!fs.existsSync( __dirname + '/../multidata/errorcode.json')){
    var emptyArray = [];
    fs.writeFileSync( __dirname + '/../multidata/errorcode.json',"[]");
}
var filePath =  __dirname + '/../multidata/errorcode.json';
var errorContent = require("../multidata/errorcode.json");

var Schema = mongoose.Schema;
var table = new Schema({
    code: String,
    description: String,
    created_time: Date,
    modified_time: Date
});

db.modifyParams(table);

var errorModel = mongoose.model('errorModel', table, "errorcode");
module.exports = {
    fileName: __dirname + '/../multidata/errorcode.json',
    add: function (data, callback) {
        db.addItem(errorModel, data, callback);
    },
    remove: function (data, callback) {
        db.deleteItem(errorModel, data, callback);
    },
    update: function (data, callback) {
        db.updateItem(errorModel, {code: data.code}, data, callback);
    },
    get: function (data, callback) {
        db.findItem(errorModel, data, callback);
    },
    search: function (data, callback) {
        db.simpleSearchItem(errorModel, data, callback);
    },
    writeFile: function (callback) {
        var me = this;
        db.findItem(errorModel, {}, function(result){
            result = JSON.stringify(result);
            //console.log(result);
            console.log(me.fileName);
            fs.writeFileSync(me.fileName,result,'utf8');
            /*fs.writeFile(me.fileName, result, 'utf8', function(err) {
                if(err){
                    console.log(err);
                    callback(err);
                    return;
                }

                if(typeof callback === 'function')
                    callback(result);
                console.log('Wrote');
            });*/
        });
    },
    /*
       Get content from file
       @returns properties = {code:'012345'}
    */
    getItemFromFile: function (properties) {
        //var item = _.findWhere(errorContent, properties);
        var item = [];
        for(var i=0; i<errorContent.length; i++) {
            if(errorContent[i].code == properties.code) {
                item = errorContent[i];
                break;
            }
        }
        //return (typeof item == 'undefined') ? [] : { code: item.code, description: item.description };
        return (item.length == 0) ? [] : { code: item.code, description: item.description };
    },
    
    getAllFromFile: function () {
        return errorContent;
    }
}