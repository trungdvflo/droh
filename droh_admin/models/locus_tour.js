/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
try{
    var TourModel = require('../schema')['locus_tour']
}catch(ex){
    console.log(ex);
}

var Tour = {
    Model : TourModel,
    GetAll : async () => {
    	return "TEST";
    },
}

module.exports = Tour