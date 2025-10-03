try{
    var dice_gift  = require('../schema')['dice_gift'];
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : dice_gift
}