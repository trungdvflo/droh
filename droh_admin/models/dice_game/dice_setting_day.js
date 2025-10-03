try{
    var dice_setting_day  = require('./../../schema')['dice_setting_day'];
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : dice_setting_day
}