try{
    var dice_gift_history  = require('./../../schema')['dice_gift_history'];
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : dice_gift_history
}