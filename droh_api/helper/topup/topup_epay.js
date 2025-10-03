var crypto = require('crypto');
var soap = require('soap');
var fs = require('fs');
var request = require('request');

const URL_Connect= 'http://itopup-test.megapay.net.vn:8086/CDV_Partner_Services/services/Interfaces?wsdl'
const URL_CheckDES3 = "http://192.168.3.238:4000/api.php";
var paramTopup = {
    requestId: "",
    partnerName :'partnerTest_PHP',
    provider : "VMS",
    target : "0904531347",
    //account : "0904531347",
    amount : 20000,
    sign : ""
}


/*
    Viettel - VTT
    Mobifone - VMS
    Mobifone Data - VMSDATA
    Vinaphone - VNP
    Vietnamobile - VNM
*/


//console.log(paramTopup);

function TopUp(paramTopup){
    paramTopup.requestId = paramTopup.partnerName + "_TOPUP_" + (new Date).getTime()
    var str = paramTopup.requestId 
    + paramTopup.partnerName 
    + paramTopup.provider
    + paramTopup.target
    + paramTopup.amount;
    paramTopup.sign = Sign(str)
    
    soap.createClient(URL_Connect, function (error, success) {
        //console.log(success)
        if (error)
            return //console.log(error);
        success.topup(paramTopup, function (error, results) {
            //console.log('?? ebay ', error, results) ;
            //reponse code + trainID + status
            if (error) {
                return;
            }
            //console.log('?? ebay ', results)
            if (results.topupReturn.errorCode['$value'] == 0) {
                console.log("Nạp tiền thành công !!!");
            }
            //console.log('?? ebay ', results)
            //var msg = results.responsecode + results.tranid + results.status
            //var Reponse_DEMAS = URL_DEMAS + `${Merchant_recieve_key}&msg=` + msg;
        })
    })
}


const KEY_SOFPIN =  '123456abc';
var paramDownLoadPin = {
    requestId: "",
    partnerName :'partnerTest_PHP',
    provider : "VMS",
    amount : 20000,
    quantity : 1,
    sign : ""
}

function DownloadPin(param){
    param.requestId = param.partnerName + "_BUY_PIN_" + (new Date).getTime()
    var str = param.requestId 
    + param.partnerName 
    + param.provider
    + param.amount
    + param.quantity;
    param.sign = Sign(str)
    
    soap.createClient(URL_Connect, function (error, success) {  
       success.downloadSoftpin(param, function (error, results) {
          if(error)
            return; 

            //console.log("result == ", JSON.stringify(results))
            if (results.downloadSoftpinReturn.errorCode['$value'] == 0) {
                // Check Data 
                request({
                    method: "GET",
                    url : URL_CheckDES3,
                    json : true,
                    qs : {
                        mode : "decrypt",
                        key : KEY_SOFPIN,
                        msg :  encodeURI(results.downloadSoftpinReturn.listCards.$value)
                    }
                },function(err,res,body){
                    if (err)
                        return console.log(err);

                    //console.log("body ==", body.result);
                    if (body.result){
                        // Success 
                        var data = body.one_health_msg;
                        // Access with key
                        console.log("data == ",data);
                    }
                })

            }
       })
    })
}

function Sign(str){
    var private_key = fs.readFileSync('./private_key.pem', 'utf8')
    var creatSign = crypto.createSign('sha1').update(str);
    var signed = creatSign.sign(private_key);
    return signed.toString('base64');
}

function GenerratDes3WithMd5(key){
    var hashed = crypto.createHash('md5').update(key).digest("hex");
    while(hashed.length < 24);
        hashed += "0";
        
    hashed = hashed.substr(0,24);
    console.log(hashed.length);
    return hashed;
}

//TopUp(paramTopup);

DownloadPin(paramDownLoadPin)

