try{
    var hisUserModel  = require('../schema')['his_user'];
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : hisUserModel
}