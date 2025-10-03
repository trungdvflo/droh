var InvoiceModel = require('../../models/invoice')
module.exports = {
    CreateInvoice :async function (creator,user,tran_code,amount){
        var newInv = new InvoiceModel.Model();
        newInv.invoiceType = "oh_foundation";
        newInv.cashType = "out";
        newInv.oh_foundation_tran_code  = tran_code ,
        newInv.originCredit = amount;
        newInv.totalCredit = amount;
        newInv.originMoney = amount;
        newInv.totalMoney = amount;
        newInv.user = user;
        newInv.creator = creator;
        newInv.payment = 'prepay';
        return await InvoiceModel.Model.create(newInv);
    }
}


