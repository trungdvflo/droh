var mongoose = require('mongoose');
var WithdrawSchema = require('./account_withdraw');
var Schema = mongoose.Schema;
var WithdrawHistorySchema = new Schema({
    invoice: {
        invoice: { type: Schema.Types.ObjectId, ref: "invoice" },
        total_inv_money: Number,
        invoiceType: String,
        invoiceRefund: { type: Schema.Types.ObjectId, ref: "invoice" },
    },
    account_withdraw: { type: Schema.Types.ObjectId, ref: "account_withdraw" },
    status: {
        type: String,
        enum: ['draft', 'completed']
    },
    type: {
        type: String,
        enum: ['cash_in', 'cash_out']
    },
    his_info:[{
        source: {
            type: String,
            enum:['cash', 'visa/master', 'atm']
        },
        value_before: Number,
        value_after: Number,
        value: Number
    }],
    refund_meta: {
        total_inv_money: Number,
        cash: Number,
        atm: Number,
        visa_master: Number,    
        childs: [{
            _id: { type: Schema.Types.ObjectId, ref: "account_withdraw_his" },
            his_info: [{
                source: {
                    type: String,
                    enum:['cash', 'visa/master', 'atm']
                },
                value_before: Number,
                value_after: Number,
                value: Number
            }],
            status: {
                type: String,
                enum: ['draft', 'completed']
            },
            type: {
                type: String,
                enum: ['cash_in', 'cash_out']
            }
        }]
    },
    created_time: { type : Date , default : Date.now },
    modified_time: { type : Date },
}, { collection: 'account_withdraw_his' });

WithdrawHistorySchema.pre("save", async function(next) {
    try{
        var doc = this;
        if (!doc.isNew) {
            return next();
        }
        let withdraw  = await mongoose.model("account_withdraw", WithdrawSchema).findById(doc.account_withdraw);
        if(!withdraw) next(new Error('Account Withdraw not exits'));
        let {atm, visa_master, cash} = withdraw;

        for (var i = 0; i < doc.his_info.length; i++) {
            if(['cash', 'visa/master', 'atm'].indexOf(doc.his_info[i].source) == -1)
                next(new Error('Invalid source'));

            doc.his_info[i] = getAfterValue(doc.his_info[i], withdraw, doc.type);
        }

        next();
    }catch(ex){
        next(new Error(ex));
    }
});


WithdrawHistorySchema.post("save", async function(doc, next) {
    try{
        if(!doc.invoice || !doc.invoice.invoiceRefund || doc.type != "cash_in") return next();
        let WithdrawHistoryModel = await mongoose.model("account_withdraw_his", WithdrawHistorySchema);
        let withdrawHistoryInit  = await WithdrawHistoryModel.findOne({
            "invoice.invoice": doc.invoice.invoiceRefund, 
            type: "cash_out", 
            account_withdraw: doc.account_withdraw
        });

        if(!withdrawHistoryInit) return next();
        let his_info = doc.his_info;
        let out_cash = 0;
        let out_atm = 0;
        let out_visa_master = 0;

        for (var i = 0; i < his_info.length; i++) {
            if(his_info[i].source == 'cash'){
                out_cash = his_info[i].value;
            }

            if(his_info[i].source == 'atm'){
                out_atm = his_info[i].value;
            }

            if(his_info[i].source == 'visa/master'){
                out_visa_master = his_info[i].value;
            }
        }
        let historyData = {
            _id: doc._id,
            his_info: doc.his_info,
            status: doc.status,
            type: doc.type,
        }

        let refund_meta = {
            total_inv_money: doc.invoice.total_inv_money,
            cash: out_cash,
            atm: out_atm,
            visa_master: out_visa_master,
            childs: [historyData]
        };

        if(withdrawHistoryInit.refund_meta 
            && withdrawHistoryInit.refund_meta.childs 
            && withdrawHistoryInit.refund_meta.childs.length >0){
            refund_meta = withdrawHistoryInit.refund_meta;
            refund_meta.total_inv_money += doc.invoice.total_inv_money;
            refund_meta.cash += out_cash;
            refund_meta.atm += out_atm;
            refund_meta.visa_master += out_visa_master;
            refund_meta.childs.push(historyData);
        }
        console.log("refund_meta *****", refund_meta);
        await WithdrawHistoryModel.updateOne({_id: withdrawHistoryInit._id}, {refund_meta});
        next();
    }catch(ex){
        next(new Error(ex));
    }
});


function getAfterValue(payItem, withdraw, type){
    let {atm, visa_master, cash} = withdraw;
    if(payItem.source == 'cash') payItem.value_before = cash;
    if(payItem.source == 'visa/master') payItem.value_before = visa_master;
    if(payItem.source == 'atm') payItem.value_before = atm;

    //In
    if(type == 'cash_in'){
        payItem.value_after  = payItem.value_before + payItem.value;
        return payItem;
    }
    //Out
    if(payItem.value_before == 0 || payItem.value == 0) throw new Error('Số dư hoặc số tiền cash_out không hợp lệ');
    if(payItem.value_before < payItem.value) throw new Error('Số tiền cash_out nhiều hơn số tiền đang có');
    payItem.value_after  = payItem.value_before - payItem.value;
    return payItem;
}

module.exports = WithdrawHistorySchema;