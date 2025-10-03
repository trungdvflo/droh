try{
    var exchangeVoucher  = require('../schema')['exchangeVoucher']
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : exchangeVoucher
}