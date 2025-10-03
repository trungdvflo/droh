module.exports = {
    Account : {
        List : '/api/accounts',
        Detail : '/api/accounts/:id',
        Deposit : '/api/accounts/:id/deposit'
    },
    Event : {
        List : '/api/events',
        Detail : '/api/events/:id',
        CREATE : '/api/events'
    },
    History :{
        List : '/api/histories',
        Detail : '/api/histories/:id',
        FindTranCode : '/api/histories/tran_code/:tran_code'
    }
}