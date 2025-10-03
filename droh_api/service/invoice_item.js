var InvoiceItemModel = require('../models/invoice_item');
var InvoiceModel = require('../models/invoice');
var InvoiceService = {
    AutoSync : async function () {
        var items =  await InvoiceItemModel.find({ status : 'unpay' , select : '_id' })
        if(items && items.length > 0){
            items.forEach(item => {
                var result =  await InvoiceModel.findOne({_id : item.invoice });
                if (result && result.status == 'paid' && item.status == 'unpay'){
                    item.status = 'paid'
                    item.save();
                }
            });
        }
    }
}

module.exports =  InvoiceService;
