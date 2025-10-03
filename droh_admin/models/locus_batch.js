/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
try{
    var BatchModel = require('../schema')['locus_batch']
}catch(ex){
    console.log(ex);
}

var Batch = {
    Model : BatchModel,
    GetAll : async () => {
    	return "TEST";
    },
}

module.exports = Batch