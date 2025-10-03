try{
    var acctWithdrawHisModel = require('../schema')['acct_withdraw_his'];
}catch(ex){
    console.log(ex);
}

module.exports = {
    Model : acctWithdrawHisModel,
}

