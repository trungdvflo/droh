try{
    var salePres  = require('../schema')['sale_prescription']
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : salePres
}