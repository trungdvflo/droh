/**
 * Created by Admin on 8/23/2017.
 */
var mongoose = require('mongoose');
var Helper = require('./helper');
var logger = require('./logger');
var logHelper = {
    funcName : "",
    fileName : "google-map",
    type : "google_map"
}
var logObj = "";
var request = require('request');
var googleKey = "AIzaSyBfffObrlkCBqISCrfXMo6zQJgNXgoJd7I"

var NodeGeocoder = require('node-geocoder');

var options = {
    provider: 'google',

    // Optional depending on the providers
    httpAdapter: 'https', // Default
    apiKey: 'AIzaSyBfffObrlkCBqISCrfXMo6zQJgNXgoJd7I', // for Mapquest, OpenCage, Google Premier
    formatter: null         // 'gpx', 'string', ...
};

var geocoder = NodeGeocoder(options);
var geolib = require("geolib");

var GoogleMap = {
    ChangeLatLntToDistrictFromGoogle : function (lat,lng,callback) {
        logHelper.funcName = "ChangeLatLntToAddress";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("call ChangeLatLntToAddress!!!",logObj);
        try{
            var url = "https://maps.googleapis.com/maps/api/geocode/json?latlng="+ lat+","+lng+"&key="+ googleKey
            request({
                url:url,
                method : "GET"
            },function (err, httpResponse, body) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                if(!body){
                    callback("Request google map fail!!!");
                    logger.error("Request google map fail!!!",logObj);
                    Helper.ConsoleLog("Request google map fail!!!");
                    return;
                }

                var result = JSON.parse(body);
                if(result.status != "OK"){
                    callback("Request google map fail!!!");
                    logger.error("Request google map fail!!!",logObj);
                    Helper.ConsoleLog("Request google map fail!!!");
                    return;
                }


                if (result.results[0].address_components[3].types[0] =="administrative_area_level_2") {
                    callback(result.results[0].address_components[3].long_name)
                }else{
                    callback(result.results[0].address_components[3])
                }

            })

        }catch (ex){
            callback(ex,null);
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    ChangeLatLntToDistrict : function (lat,lng,callback) {
        logHelper.funcName = "ChangeLatLntToDistrict";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("call ChangeLatLntToDistrict!!!",logObj);
        try{
            geocoder.reverse({lat:lat, lon:lng}, function(err, result) {
                if(err){
                    callback(err);
                    logger.error(err,logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(null,result);
            });
        }catch (ex){
                callback(ex,null);
                Helper.ConsoleLog(ex);
                logger.error(ex,logObj);
        }
    },
    DistanceBetween : function (latlng1,latlng2) {
        logHelper.funcName = "ChangeLatLntToDistrict";
        logObj = Helper.NewObjLogType(logHelper);
        logger.info("call ChangeLatLntToDistrict!!!",logObj);
        try{
            return geolib.getDistance(
                {latitude: latlng2.lat, longitude:latlng2.lng},
                {latitude: latlng1.lat, longitude: latlng1.lng}
            );
           /* var dX =  - latlng1.lng;
            var dY = latlng2.lat - latlng1.lat;

            var distance = Math.sqrt( Math.pow( dX,2 ) + Math.pow( dY,2 ) )
            return distance*/
        }catch (ex){
            return false;
            Helper.ConsoleLog(ex);
            logger.error(ex,logObj);
        }
    },
    ConvertAdressToLongAndLat: function (adress, country = null, zipcode = null) {
        return new Promise(async (relsove,reject)=>{
            try{
                let geoPosiotion = await geocoder.geocode({address: adress, country: country, zipcode: zipcode});
                let result = { lat : 0, long : 0 };
                if (geoPosiotion && geoPosiotion.length !== 0) {
                    result.lat = geoPosiotion[0].latitude;
                    result.long = geoPosiotion[0].longitude;
                }
                relsove(result);
            }catch (ex){
                Helper.ConsoleLog(ex);
                logger.error(ex,logObj);
                return reject(ex);
            }
        });
    }
}

module.exports = GoogleMap;