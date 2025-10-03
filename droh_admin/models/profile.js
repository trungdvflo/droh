var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "profile",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;

var ProfileModel = require('../schema')["profile"];
//console.log(ProfileModel)
module.exports = {
    Model : ProfileModel
}