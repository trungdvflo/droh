// Script sync data with fail 
// Auto work with 5 min
var request = require('request');
var cron = require('node-cron');
// Service
var Helper = require('./helper/helper');
var PrescriptionService = require('./service/prescription');
var PrescriptionModel = require('./models/prescription');
var ConfigModel = require('./models/config');
var ListModel = require('./schema/index');
var ParaclinicalService = require('./service/paraclinical')
var ParaclinicalModel = require('./models/paraclinical');
// Model 
var DeliveryModel = require('./models/delivery_info');

var SyncData = function () {
    // Sysn Prescription 
    //console.log("hello");
    PrescriptionCheckOrder();
}


var PrescriptionCheckOrder = function () {
    try {
        var query = PrescriptionModel.Model.find({
            $or: [{
                status: 3
            },
            {
                status: 4
            }
            ]
        })
        query.limit(1)
        query.exec(function (err, result) {
            if (err) {
                console.log(err);
                return;
            }

            if (result && result.length > 0) {
                console.log("prescription count ", result.length)
                var prescriptions = result;
                // Find Deliever version
                prescriptions.forEach(element => {
                    DeliveryModel.FindByPrescription(element._id, function (err, result) {
                        if (err) {
                            console.log(err);
                            return;
                        }

                        console.log("delivery info ", result.length)
                        if (result && result.length > 0) {
                            var delivery_info = result[0]
                            var data = {
                                prescription: {
                                    id: element.id
                                },
                                delivery_info: {
                                    id: delivery_info._id
                                }
                            }

                            PrescriptionService.PostToHis(data, function (err, result) {
                                if (err) {
                                    console.log(err);
                                    return;
                                }

                                console.log(result);
                            })
                        } else {

                        }
                    })
                });
            }
        })
    } catch (ex) {
        console.error(ex)
    }

}


var RecalResultParaclinical = function () {
    console.log("Sync paraclinical ========")
    var ConfigModelDB = ListModel["config"];
    ConfigModelDB.find()
        .limit(1)
        .exec(function (err, result) {
            if (err) {
                return console.log(err);
            }

            if (result.length > 0) {
                //console.log("Have Config");
                var pac_server = result[0].pac_server;
                if (!pac_server) return console.log("Config not found");

                var url = pac_server.url
                // var path = "/api/getOrderInfo?"
                // version 2
                var path = "/api/getOrderByMobile?"
                var key = pac_server.key
                var secret = pac_server.secret
                var full_url = url + path + "key=" + key + "&" + "secret=" + secret


                var arrServiceID = [];
                var ParaclinicalModelDB = ListModel["paraclinical"];
                ParaclinicalModelDB.find({
                    'services.status_pac': 4,
                    'services.pac_result': {
                        $eq: null
                    }
                })
                    .exec(function (err, result) {
                        if (err) return console.log(err);

                        for (var i = 0; i < result.length; i++) {
                            var paraclinical = result[i];
                            if (result[i].services[0]._id)
                                arrServiceID.push(result[i].services[0])
                        }
                        console.log("will update ", result.length)



                        for (var i = 0; i < arrServiceID.length; i++) {
                            //var servicePath = "&ids=" + arrServiceID[i]._id;
                            //version 2 
                            var servicePath = "&id=" + arrServiceID[i]._id;
                            var url_service = full_url + servicePath;
                            Helper.ConsoleLog(url_service);
                            //Helper.ConsoleLog(full_url);
                            request({
                                url: url_service,
                                method: 'GET',
                                json: true
                            }, function (err, res, body) {
                                if (err) {
                                    return console.log(err);
                                }

                                var result = JSON.parse(body)

                                //Helper.ConsoleLog(result);
                                if (!result || !result.status !== 'OK' || !result.data) {
                                    return console.log("Fail request pac");
                                }

                                if (result.status != "OK") {
                                    return console.log("result.message ", result.message);
                                }

                                for (var i = 0; i < result.data.length; i++) {
                                    var clsFromPac = result.data[i];
                                    // test
                                    if (arrServiceID[i]) {
                                        for (var j = 0; j < arrServiceID.length; j++) {
                                            if (clsFromPac.mobileId == arrServiceID[j]._id) {
                                                if (clsFromPac.risData) {
                                                    if (clsFromPac.risData.reportUrl) {
                                                        var currentTime = Helper.GetCurrentDate().getTime()
                                                        clsFromPac.risData.reportUrl = {
                                                            url: clsFromPac.risData.reportUrl,
                                                            id: currentTime,
                                                            url_mobile: "paraclinical/pac/result/report/" + currentTime
                                                        }
                                                    }

                                                    if (clsFromPac.risData.images) {
                                                        var imageList = []
                                                        for (var k = 0; k < clsFromPac.risData.images.length; k++) {
                                                            var currentTime = Helper.GetCurrentDate().getTime()
                                                            var imageObj = {
                                                                url: clsFromPac.risData.images[k],
                                                                id: currentTime,
                                                                url_mobile: "paraclinical/pac/result/url/" + currentTime
                                                            }
                                                            imageList.push(imageObj)
                                                        }
                                                        clsFromPac.risData.images = imageList;
                                                    }
                                                }

                                                if (clsFromPac.labData) {
                                                    console.log(" Result Lab ")
                                                    if (clsFromPac.labData.reportUrl) {
                                                        var currentTime = Helper.GetCurrentDate().getTime()
                                                        clsFromPac.labData.reportUrl = {
                                                            url: clsFromPac.labData.reportUrl,
                                                            id: currentTime,
                                                            url_mobile: "paraclinical/pac/result/report/" + currentTime
                                                        }
                                                    }

                                                }

                                                if (arrServiceID[j] && arrServiceID[j]._id) {
                                                    ParaclinicalService.UpdateResultAndSendNoti(arrServiceID[j], clsFromPac, function (err, result) {
                                                        if (err) {
                                                            return console.log("error ", err);
                                                        }

                                                        console.log("result update ", result);
                                                    })


                                                }



                                            }
                                        }
                                    }


                                }

                            })
                        }

                    })


            }
        })
}

var RecalResultParaclinicalV2 = async function () {
    try {
        var result = await ConfigModel.Model.find().limit(1)
        var paras = await ParaclinicalModel.Model.find({
            // _id : "5bd28bbd8589db4973f44d8a",
            status: 5,
            'services.status_pac': 4,
            'pac_result_v2' : null,
            'services.item_type' : { $ne : 'consultation' }  
        },{
            _id : 1,
            code : 1,
            status : 1,
            services : 1,
            source : 1 
        }).sort({ created_time : -1 })
        console.log('DEBUT RecalResultParaclinicalV2 Length  ',paras ? paras.length : 0 ) 
        //console.log(paras);
        for (var i = 0; i < paras.length; i++) {
            let para = paras[i];
            var result = await ParaclinicalService.GetResultParaclinicalFromPacV2([{
                _id: para.services[0]._id,
                source :  para.source || 'hong_duc'
            }])
            console.log('DEBUT END  ', result)
        }



    } catch (ex) {
        console.error(ex)
    }
}


// setTimeout(function () {
//     console.log("RecalResultParaclinicalV2 calling")
//     console.log("global.isMaster ",global.isMaster)
//     // RecalResultParaclinical();
//     if (global && global.isMaster) {
//         //SyncData();
//         console.log("Running .... ")
//         RecalResultParaclinicalV2().then(suc => { })
//     }
// }, 1000 * 10); // 5 min request

cron.schedule('1,10,15,20,25,33,39,40,49,5,54,59 * * * *', () => {
    console.log("Running sync paraclinical....")
    //if (global && global.isMaster) {
       // SyncData();
       RecalResultParaclinicalV2().then(suc => { })
    // }
});
