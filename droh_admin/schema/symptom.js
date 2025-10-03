/**
 * Created by Admin on 5/29/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "symptom",
    type : "model"
}
var logObj = "";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var symptomSchema = new Schema({
    name : String,
    description : String,
    group : Number,
    status : {
        type : Number,
        default : 2,
    },
    created_time : Date,
    modified_time : Date,
    deleted : Number,
    seq : Number,
    code : {
        type : String,
        //required : true,
        uppercase : true,
        trim : true,
        //unique: true
    }
},{ collection : 'symptoms' })

var nconf = require('nconf');
nconf.argv()
    .env()
    .file({file: appRoot + '/config/config.json'});
var limit = 25;
if (nconf.get('paging_option')){
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit){
        limit = paging_option.limit
    }
}


module.exports =symptomSchema;

