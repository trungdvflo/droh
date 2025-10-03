try{
    var dice_setting  = require('./../../schema')['dice_setting'];
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : dice_setting
}