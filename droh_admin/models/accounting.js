try{
    var accounting  = require('../schema')['accounting'];
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : accounting
}