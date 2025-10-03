const WithdrawHisModel = require('../schema')['acct_withdraw_his'];
const WithdrawModel = require('../schema')['account_withdraw'];
const InvoiceModel = require('../schema')['invoice'];
const AccountModel = require('../schema')['account'];
const LogDebug = require('../helper/log_debug');
const LogV3 = require('../helper/log_v3');
module.exports = {
    Model : WithdrawModel,
    updateBalanceByInv: async function(inv){
        try{
            //Reload INV
            inv = await InvoiceModel.findById(inv._id);
            if(inv.status != 'paid'){
                throw new Error(`Hoá đơn chưa thanh toán ${inv.code}`);
            }
            let withdrawAcct = await CreateAccount(inv);

            switch(inv.invoiceType){
                case 'top-up':
                    return CashInAccount(inv, withdrawAcct._id).then();
                    break;
                case 'debit':
                    return CashOutAccount(inv, withdrawAcct).then();
                    break;
                case 'his_thuho_ngoaitru':
                    console.log("*************** his_thuho_ngoaitru *************");
                    return PaymentAccount(inv, withdrawAcct).then();
                    break;
                case 'his_tamung_noitru':
                    console.log("*************** his_tamung_noitru *************");
                    return PaymentAccount(inv, withdrawAcct).then();
                    break;
                case 'his_thuho_toathuoc':
                    console.log("*************** his_thuho_toathuoc *************");
                    return PaymentAccount(inv, withdrawAcct).then();
                    break;
                case 'refund_his_tamung_noitru':
                    console.log("*************** refund_his_tamung_noitru *************");
                    return RefundAccountV2(inv, withdrawAcct).then();
                    break;
                case 'refund_his_thuho_ngoaitru':
                    console.log("*************** refund_his_thuho_ngoaitru *************");
                    return RefundAccountV2(inv, withdrawAcct).then();
                    break;
                case 'refund_from_his':
                    console.log("*************** refund_from_his *************");
                    return RefundAccountV2(inv, withdrawAcct).then();
                    break;
                case 'refund_his_thuho_toathuoc':
                    console.log("*************** refund_his_thuho_toathuoc *************");
                    return RefundAccountV2(inv, withdrawAcct).then();
                    break;
                default:
                    console.log(`*************** chưa hỗ trợ invoicetype ${inv.invoiceType}*************`);
                    break;
            }
            return false;
        }catch(ex){
            LogDebug.error(ex);
            LogV3.error(ex);
            throw ex;
        }
    },
    ChangeInvCashInSource: async function(inv, withdrawAcct, money, cash_in_source_before, cash_in_source_after){
        return CashOutAccountInvError(inv, withdrawAcct, money, cash_in_source_before).then(() => {
            CashInAccountInvError(inv, withdrawAcct._id,  money, cash_in_source_after).then();
        });
    }
}

/*
* Tạo tài khoản Withdraw mới
* @Nếu đã tồn tại trả về kết quả
**/
async function CreateAccount(inv){
    try{ 
        let user = inv.user;
        let withdraw = await WithdrawModel.findOne({user});
        if(!withdraw){
            let accountOld = await AccountModel.findOne({user});
            if(!accountOld) throw new Error('Tài khoản ví cũ không tồn tại');

            withdraw = await WithdrawModel.create({user: user, atm :0, visa_master: 0, cash: 0});
            let balance = accountOld.balance;
            if(inv.cashType == "in"){
                balance = balance - inv.totalMoney;
            }else{
                balance = balance + inv.totalMoney;
            }

            let historyData = {
                invoice: {
                    total_inv_money: balance,
                    invoiceType: 'init_from_old_acccount'
                },
                account_withdraw: withdraw._id,
                status: 'draft',
                type: 'cash_in',
                his_info:[{
                    source:'cash',
                    value: balance,
                }]
            }
            await UpdateWithdrawDB(historyData, withdraw._id);
            withdraw.cash = balance;
        }
        return withdraw;
    }catch(ex){
        throw new Error(ex); 
    }
}

/*
* Nạp tiền vào tài khoản 
* @Topup
**/
async function CashInAccount(inv, withdrawId){
    if(inv.totalMoney == 0) throw new Error("Số tiền withdraw không hợp lệ");

    let historyData = {
        invoice: {
            invoice: inv._id,
            total_inv_money: inv.totalMoney,
            invoiceType: inv.invoiceType
        },
        account_withdraw: withdrawId,
        status: 'draft',
        type: 'cash_in',
        his_info:[{
            source:inv.cash_in_source,
            value: inv.totalMoney
        }]
    }
    try{
       return await UpdateWithdrawDB(historyData, withdrawId);
    }catch(ex){
        throw new Error(ex); 
    }
}

/*
* Nạp tiền vào tài khoản 
* @Áp dụng cho việc nạp nhầm phương thức
**/
async function CashInAccountInvError(inv, withdrawId, money, cash_in_source_after){
    if(money == 0) throw new Error("Số tiền withdraw không hợp lệ");

    let historyData = {
        invoice: {
            invoice: inv._id,
            total_inv_money: money,
            invoiceType: 'exchange_cash_in_source'
        },
        account_withdraw: withdrawId,
        status: 'draft',
        type: 'cash_in',
        his_info:[{
            source: cash_in_source_after,
            value: money
        }]
    }
    try{
       return await UpdateWithdrawDB(historyData, withdrawId);
    }catch(ex){
        throw new Error(ex); 
    }
}

/*
* Rút tiền từ tài khoản 
* @debit 
**/
async function CashOutAccount(inv, accountWithdraw){
    try{
        let {totalMoney, _id} = inv;
        let {cash, visa_master, atm} = accountWithdraw;
        if(!inv.debit_info || !inv.debit_info.payment_method) throw new Error("Phương thức thanh toán không hợp lệ");

        if(inv.totalMoney == 0) throw new Error("Số tiền withdraw không hợp lệ");

        let historyData = {
            invoice: {
                invoice: inv._id,
                total_inv_money: inv.totalMoney,
                invoiceType: inv.invoiceType
            },
            account_withdraw: accountWithdraw._id,
            status: 'draft',
            type: 'cash_out',
            his_info:[{
                source: inv.debit_info.payment_method,
                value: totalMoney
            }]
        }
        if(inv.debit_info && inv.debit_info.bank_info){
            let bank_info = inv.debit_info.bank_info;
                bank_info.cardType = inv.debit_info.payment_method;
            UpdateBankList(accountWithdraw._id, bank_info).then().catch(err=>{ throw new Error(err) });
        }

        return await UpdateWithdrawDB(historyData, accountWithdraw._id);
    }catch(ex){
        throw new Error(ex); 
    }
}

/*
* Rút tiền từ tài khoản
* Áp dụng cho các hóa đơn nạp tiền bị sai phương thức
**/
async function CashOutAccountInvError(inv, accountWithdraw, money, cash_in_source_before){
    try{
        let {totalMoney, _id} = inv;
        let {cash, visa_master, atm} = accountWithdraw;
        if(!cash_in_source_before) throw new Error("Phương thức thanh toán không hợp lệ");

        if(money == 0) throw new Error("Số tiền withdraw không hợp lệ");

        let historyData = {
            invoice: {
                invoice: inv._id,
                total_inv_money: money,
                invoiceType: 'exchange_cash_in_source'
            },
            account_withdraw: accountWithdraw._id,
            status: 'draft',
            type: 'cash_out',
            his_info:[{
                source: cash_in_source_before,
                value: money
            }]
        }
        return await UpdateWithdrawDB(historyData, accountWithdraw._id);
    }catch(ex){
        throw new Error(ex); 
    }
}

async function UpdateBankList(accountWithdrawId, bank_info){
    try{
        if(!bank_info.accountNumber && !bank_info.cardNumber) return false;
        let condition = {_id: accountWithdrawId}
        if(bank_info.accountNumber){
            condition['bank_list.accountNumber'] = bank_info.accountNumber;
        }

        if(bank_info.cardNumber){
            condition['bank_list.cardNumber'] = bank_info.cardNumber;
        }
        let findOne = await WithdrawModel.findOne(condition);
        //Update
        if(findOne){
            let test = await WithdrawModel.update(condition, {
                $set:{
                    "bank_list.$.bankName": bank_info.bankName,
                    "bank_list.$.branchName": bank_info.branchName,
                    "bank_list.$.customerName": bank_info.customerName,
                    "bank_list.$.accountNumber": bank_info.accountNumber,
                    "bank_list.$.cardNumber": bank_info.cardNumber,
                    "bank_list.$.cardType": bank_info.cardType,
                }
            });
        }else{
            //New
            WithdrawModel.update({ _id: accountWithdrawId }, { $push: { bank_list: bank_info } }).then();
        }
        return  true;
    }catch(ex){
        throw new Error(ex); 
    }
}

/*
* Thanh toán dịch vụ (Cũng là trừ tiền từ tài khoản)
* @payment
**/

async function PaymentAccount(inv, accountWithdraw){
    try{
        let {totalMoney, _id} = inv;
        let {cash, visa_master, atm} = accountWithdraw;
        if(inv.totalMoney == 0) throw new Error("Số tiền withdraw không hợp lệ");

        let out_cash = totalMoney;
        let out_visa_master = 0;
        let out_atm = 0;

        //Calculate money per payment type
        if(totalMoney > cash){
            out_cash = cash;
            totalMoney = totalMoney - cash;
            out_atm = totalMoney;

            if(totalMoney > atm){
                out_atm = atm;
                totalMoney = totalMoney - atm;
                out_visa_master = totalMoney;

                if(totalMoney > visa_master){
                    throw new Error("Số dư tài khoản bạn không đủ tiền");
                }
            }
        }

        let historyData = {
            invoice: {
                invoice: inv._id,
                total_inv_money: inv.totalMoney,
                invoiceType: inv.invoiceType
            },
            account_withdraw: accountWithdraw._id,
            status: 'draft',
            type: 'cash_out',
            his_info:[]
        }

        if(out_cash > 0){
            historyData.his_info.push({source: "cash", value: out_cash});
        }

        if(out_atm > 0){
            historyData.his_info.push({source: "atm", value: out_atm});
        }

        if(out_visa_master > 0){
            historyData.his_info.push({source: "visa/master", value: out_visa_master});
        }

        return await UpdateWithdrawDB(historyData, accountWithdraw._id);
    }catch(ex){
        throw new Error(ex); 
    }
}

/*
* Hoàn tiền (Cũng tính là nạp tiền)
* @payment
* @Nếu hoàn tiền từng phần lần 2 sẽ như thế nào?
* @@Lưu 1 mảng các refund từng phần vào cash_in chính.
* @@Mỗi khi có hàm refund lấy danh sách mảng này ra tính lại để đẩy về đúng nguồn tiền
**/

async function RefundAccount(inv, accountWithdraw){
    try{
        let {totalMoney, _id} = inv;
        let {cash, visa_master, atm} = accountWithdraw;
        if(!inv.invoiceRefund) throw new Error('Không tồn tại hoá đơn Refund');
        if(inv.totalMoney == 0) throw new Error("Số tiền withdraw không hợp lệ");

        let withdrawHistoryInit = await WithdrawHisModel.findOne({"invoice.invoice": inv.invoiceRefund, type: "cash_out"});
        if(!withdrawHistoryInit) throw new Error('Không tồn tại lịch sử thanh toán trước đó');
        //--- old refund ---
        let refundHistories = await WithdrawHisModel.find({"invoice.invoiceRefund": inv.invoiceRefund, type: "cash_in"});
        let refundMoney = 0;
        if(refundHistories.length > 0){
            for (var i = 0; i < refundHistories.length; i++) {
                refundMoney += refundHistories[i].invoice.total_inv_money;
            }
            
        }
        //--- end old refund ---

        let historyData = {
            invoice: {
                invoice: inv._id,
                total_inv_money: inv.totalMoney,
                invoiceType: inv.invoiceType, 
                invoiceRefund:inv.invoiceRefund
            },
            account_withdraw: accountWithdraw._id,
            status: 'draft',
            type: 'cash_in',
            his_info:[]
        }
        console.log("****total_inv_money ===", withdrawHistoryInit.invoice.total_inv_money);
        console.log("****refundMoney ===", refundMoney);
        console.log("****totalMoney ===", totalMoney);

        if(totalMoney > (withdrawHistoryInit.invoice.total_inv_money - refundMoney))
            throw new Error('Số tiền hoàn không hợp lệ');

        //Hoàn toàn bộ
        if(totalMoney == withdrawHistoryInit.invoice.total_inv_money){
            historyData.his_info = withdrawHistoryInit.his_info;
            return await UpdateWithdrawDB(historyData, accountWithdraw._id);
        }

        //------ Hoàn 1 phần ----
        let his_info = withdrawHistoryInit.his_info;
        let cashInit = false;
        let atmInit = false;
        let visaMasterInit = false;

        for (var i = 0; i < his_info.length; i++) {
            if(his_info[i].source == 'cash') cashInit = his_info[i];
            if(his_info[i].source == 'atm') atmInit = his_info[i];
            if(his_info[i].source == 'visa/master') visaMasterInit = his_info[i];
        }

        //Số tiền nhỏ hơn Cash
        if(cashInit && totalMoney <= cashInit.value){
            historyData.his_info.push({source: "cash", value: totalMoney});
            return await UpdateWithdrawDB(historyData, accountWithdraw._id);
        }

        //Số tiền lớn hơn cash
        //Bao gồm cash và  atm
        let out_cash = cashInit.value;
            totalMoney = totalMoney - out_cash;
        let out_atm = totalMoney;
        let out_visa_master = 0;

        if(!atmInit) throw new Error('Số tiền hoàn không hợp lệ');
        //Bao gồm cash và  atm và visa/master
        if(totalMoney > atmInit.value){
            out_atm = atmInit.value;
            totalMoney = totalMoney - out_atm;
            if(!visaMasterInit) throw new Error('Số tiền hoàn không hợp lệ');
            out_visa_master = totalMoney;
        }

        //------- End hoàn 1 phần -----

        if(out_cash > 0){
            historyData.his_info.push({source: "cash", value: out_cash});
        }

        if(out_atm > 0){
            historyData.his_info.push({source: "atm", value: out_atm});
        }

        if(out_visa_master > 0){
            historyData.his_info.push({source: "visa/master", value: out_visa_master});
        }

        return await UpdateWithdrawDB(historyData, accountWithdraw._id);
    }catch(ex){
        throw new Error(ex); 
    }
}

/*
* Hoàn tiền (Cũng tính là nạp tiền)
* @payment
* @Nếu hoàn tiền từng phần lần 2 sẽ như thế nào?
* @@Lưu 1 mảng các refund từng phần vào cash_in chính.
* @@Mỗi khi có hàm refund lấy danh sách mảng này ra tính lại để đẩy về đúng nguồn tiền
**/

async function RefundAccountV2(inv, accountWithdraw){
    try{
        let {totalMoney, _id} = inv;
        let {cash, visa_master, atm} = accountWithdraw;
        if(!inv.invoiceRefund) throw new Error('Không tồn tại hoá đơn Refund');
        if(inv.totalMoney == 0) throw new Error("Số tiền withdraw không hợp lệ");

        let withdrawHistoryInit = await WithdrawHisModel.findOne({"invoice.invoice": inv.invoiceRefund, type: "cash_out"});
        if(!withdrawHistoryInit) throw new Error('Không tồn tại lịch sử thanh toán trước đó');

        /*@total_remain
         *@cash_remain
         *@atm_remain
         *@visa_master_remain
        */
        let remainResult = await RemainRefundByInvChilds(withdrawHistoryInit);
        console.log("remainResult ********", remainResult);

        let historyData = {
            invoice: {
                invoice: inv._id,
                total_inv_money: inv.totalMoney,
                invoiceType: inv.invoiceType, 
                invoiceRefund:inv.invoiceRefund
            },
            account_withdraw: accountWithdraw._id,
            status: 'draft',
            type: 'cash_in',
            his_info:[]
        }
        console.log("****total_inv_money ===", withdrawHistoryInit.invoice.total_inv_money);
        console.log("****doingMoney ===", totalMoney);

        if(totalMoney > remainResult.total_remain)
            throw new Error('Số tiền hoàn không hợp lệ');

        //Hoàn toàn bộ
        if(totalMoney == withdrawHistoryInit.invoice.total_inv_money){
            historyData.his_info = withdrawHistoryInit.his_info;
            return await UpdateWithdrawDB(historyData, accountWithdraw._id);
        }

        //------ Hoàn 1 phần ----

        //Số tiền nhỏ hơn Cash còn lại
        if(remainResult.cash_remain > 0 && totalMoney <= remainResult.cash_remain){
            historyData.his_info.push({source: "cash", value: totalMoney});
            return await UpdateWithdrawDB(historyData, accountWithdraw._id);
        }

        //Số tiền lớn hơn cash
        //Bao gồm cash và  atm
        let out_cash = remainResult.cash_remain;
            totalMoney = totalMoney - out_cash;
        let out_atm = totalMoney;
        let out_visa_master = 0;

        if(remainResult.atm_remain == 0) throw new Error('Số tiền hoàn không hợp lệ');

        //Bao gồm cash và  atm và visa/master
        if(totalMoney > remainResult.atm_remain){
            out_atm = remainResult.atm_remain;
            totalMoney = totalMoney - out_atm;
            if(remainResult.visa_master_remain == 0) throw new Error('Số tiền hoàn không hợp lệ');
            out_visa_master = totalMoney;
        }

        //------- End hoàn 1 phần -----

        if(out_cash > 0){
            historyData.his_info.push({source: "cash", value: out_cash});
        }

        if(out_atm > 0){
            historyData.his_info.push({source: "atm", value: out_atm});
        }

        if(out_visa_master > 0){
            historyData.his_info.push({source: "visa/master", value: out_visa_master});
        }
        //Update History
        let test = await UpdateWithdrawDB(historyData, accountWithdraw._id);

    }catch(ex){
        console.error(ex);
        throw new Error(ex); 
    }
}

/*
* Cập nhật withdraw balance 
* Cập nhật lịch sử giao dịch
**/
async function UpdateWithdrawDB(historyData, withdrawId){
    try{
        console.log("****** Cash Data ********")
        console.log(historyData);
        console.log("****** End Cash  Data ********")

        //update history
        let withdrawHistory = await WithdrawHisModel.create(historyData);
        let his_info = withdrawHistory.his_info;

        let withdrawData = {}

        for (var i = 0; i < his_info.length; i++) {
            let item = his_info[i];
            if(item.source == 'cash'){
                withdrawData.cash = item.value_after;
            }

            if(item.source == 'visa/master'){
                withdrawData.visa_master = item.value_after;
            }

            if(item.source == 'atm'){
                withdrawData.atm = item.value_after;
            }
        }

        //Update withdraw
        let accountWithdraw = await WithdrawModel.updateOne({_id: withdrawId}, {$set: withdrawData});

        //Update Complete
        WithdrawHisModel.updateOne({_id: withdrawHistory}, {status: 'completed'}).then();  
        return true;
    }catch(ex){
        throw new Error(ex);  
    }
}

/*
* Hàm tính lại số tiền hoàn còn lại
* @total_remain
* @cash_remain
* @atm_remain
* @visa_master_remain
**/
async function RemainRefundByInvChilds(inv){
    try{
        let result = {
            total_remain: 0,
            cash_remain: 0,
            atm_remain: 0,
            visa_master_remain: 0
        };

        //---- Parent ---
        let parent = {
            total_money: inv.invoice.total_inv_money,
            cash: 0,
            atm: 0,
            visa_master: 0
        }
        let {his_info} = inv;

        for (var i = 0; i < his_info.length; i++) {
            if(his_info[i].source == 'cash'){
                parent.cash = his_info[i].value;
            }

            if(his_info[i].source == 'atm'){
                parent.atm = his_info[i].value;
            }

            if(his_info[i].visa_master == 'visa_master'){
                parent.visa_master = his_info[i].value;
            }
        }
        //---- Parent ---

        //---- Childs ---
        let childs = {
            total_money: 0,
            cash: 0,
            atm: 0,
            visa_master: 0
        }

        if(inv.refund_meta && inv.refund_meta.childs && inv.refund_meta.childs.length > 0){
            childs.total_money = inv.refund_meta.total_inv_money;
            childs.cash = inv.refund_meta.cash;
            childs.atm = inv.refund_meta.atm;
            childs.visa_master = inv.refund_meta.visa_master;
        }
        //---- End Childs ---

        result.total_remain = parent.total_money - childs.total_money;
        result.cash_remain = parent.cash - childs.cash;
        result.atm_remain = parent.atm - childs.atm;
        result.visa_master_remain = parent.visa_master - childs.visa_master;

        return result;
    }catch(ex){
        throw new Error(ex);  
    }
}