/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
try{
    var PlanModel = require('../schema')['locus_plan']
}catch(ex){
    console.log(ex);
}

var Plan = {
    Model : PlanModel,
    GetAll : async () => {
    	return "TEST";
    },
}

module.exports = Plan