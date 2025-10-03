var mongoose = require('mongoose');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName: "",
    fileName: "invoice_item",
    type: "model"
}
var Config = require('../config/config.json');
var InvoiceModel = require('../schema')['invoice_item'];
module.exports = {
    Model : InvoiceModel
}
