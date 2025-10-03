try{
    var dice_wishes  = require('./../../schema')['dice_wishes'];
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : dice_wishes
}