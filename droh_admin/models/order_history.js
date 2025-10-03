/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
try{
    var OrderHistorySchema = require('../schema')['order_history']
}catch(ex){
    console.log(ex);
}

var OrderHistory = {
    Model : OrderHistorySchema,
    GetAll : async () => {
        return "TEST";
    },
}

module.exports = OrderHistory