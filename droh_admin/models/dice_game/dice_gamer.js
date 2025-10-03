try{
    var dice_gamer  = require('../../schema')['dice_gamer'];
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : dice_gamer
}