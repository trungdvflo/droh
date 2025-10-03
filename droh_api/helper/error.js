/**
 * Created by Admin on 3/16/2017.
 */
var fs = require('fs');
var xmlreader = require('xmlreader');
var builder = require('xmlbuilder');
var logger = require('./logger');
var Helper = require('./helper');
var logError = {
    funcName : "",
    fileName : "error",
    type : "helper"
}
var logObj = "";
var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var separateFolder = '\\';
if (nconf.get('separateFolder')){
    separateFolder = nconf.get('separateFolder');
}
var GetError = function(errorCode,errorDes)
{
    logError.funcName = "GetError";
    logObj = Helper.NewObjLogType(logError);
    logger.info("call GetError!!!",logObj);
    errorCode == undefined ? '' : errorCode;
    errorDes == undefined ? '' : errorDes;
    var errorObj = {
        code : errorCode,
        description : errorDes
    };
    try{
        var errorDesReturn
        var path = "multidata" + separateFolder;
        var create = false;
        var doc = builder.create('error');
        if (!fs.existsSync(path)){
            fs.mkdirSync(path);
        }

        var fileXml = path + 'error.xml';
        if (fs.existsSync(fileXml) == false ){
            fs.createWriteStream(fileXml);
        }

        var  xmlContent =  fs.readFileSync(fileXml,'UTF-8');
        if (xmlContent > ""){
            xmlreader.read(xmlContent.toString(), function (err, data){
                if (err){
                    logger.error(err,logObj);
                }else{
                    if (data === undefined){
                        logger.error("data is undefined",logObj);
                    }else{
                        var root = data.error;
                        if (root != undefined){
                            var add = root.add;
                            for (var i =0; i < add.count();i++){
                                if(add.at(i).attributes().key == errorCode){
                                    errorObj.code = add.at(i).attributes().key;
                                    errorObj.description = add.at(i).attributes().value;
                                    return errorObj;
                                }
                                doc.ele('add')
                                    .att('key',add.at(i).attributes().key)
                                    .att('value',add.at(i).attributes().value)
                                    .up();
                            }
                        }
                    }
                }
                // Crete Error;
                doc.ele('add')
                    .att('key',errorCode)
                    .att('value',errorDes)
                    .up();
                fs.writeFileSync(fileXml,doc.toString({ pretty: true }));
            });
        }else{
            if (errorDes != '' && errorCode != ''){
                doc.ele('add')
                    .att('key',errorCode)
                    .att('value',errorDes)
                    .up();
                fs.writeFileSync(fileXml,doc.toString({ pretty: true }));
            }
        }

    }catch(ex){
       logger.error(ex,logObj);
    }
    return errorObj;
}

module.exports.GetError = GetError;