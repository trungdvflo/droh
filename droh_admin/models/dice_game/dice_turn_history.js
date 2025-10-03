try{
    var dice_turn_history  = require('./../../schema')['dice_turn_history'];
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : dice_turn_history
}