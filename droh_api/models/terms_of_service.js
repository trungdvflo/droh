var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "terms_of_service",
    type : "model"
}
var logObj = "";

var Model = require('../schema')['terms_of_service'];

module.exports = {
    Model : Model
}