'use strict'
const Helper         = require('./../helper/helper');
const Config         = require('./../config/config.json')
const moment         = require('moment');
const formatCurrency = require("format-currency");
const Constant       = require('./../constant');
const ErrUtil        = require('./../error_code');
const limit          = Config.paging_option.limit || 25;
const LogDebug       = require('./../helper/log_debug');
const CustomError    = require('./../helper/custom_error');
const request        = require("request");
const cosntApp       = require("./../constant");
//Model
const WithdrawModel  = require('./../models/account_withdraw');
const UserModel      = require('./../models/user');
const InvoiceModel   = require('./../models/invoice');

let WithrawController = {
    Detail: async (req, res) => {
		try{
            let {id} = req.params || {};

            if(!id){
                throw new CustomError('InvalidFormat', 'vi');
            }
            let result = await WithdrawModel.Model.findOne({user: id});
			return Helper.successHandler(res, true, 200, result);
		}catch(ex){
			LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
		}
	},
	GetByPhone: async (req, res) => {
		try{
            let query = req.query || {};
                query = Helper.DefaultListOption(query);
            let condition = {};

            if(!query.phone){
                throw new CustomError('InvalidFormat', 'vi');
            }

            let user = await UserModel.Model.findOne({username: query.phone});
            if(!user){
                throw new CustomError('ProblemData', 'vi', 'Số điện thoại này không tồn tại');
            }

            let withdraw = await WithdrawModel.Model.findOne({user: user._id});
			return Helper.successHandler(res, true, 200, {
                user: user,
                acct_withdraw: withdraw
            });
		}catch(ex){
			LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
		}
	},
    Update: async (req, res) => {
        try{
            let {id} = req.params;
            let {bank_list} = req.body;

            if(!id || !bank_list){
                throw new CustomError('InvalidFormat', 'vi');
            }

            let acct_withdraw = await WithdrawModel.Model.findById(id);
            if(!acct_withdraw){
                throw new CustomError('ProblemData', 'vi', 'Không tìm thấy tài khoản này');
            }
            acct_withdraw.bank_list = bank_list;
            let updated = await WithdrawModel.Model.updateOne({_id: acct_withdraw._id}, {bank_list});
            return Helper.successHandler(res, true, 200, updated);
        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
    ExchangeCashInSource:  async (req, res) => {
        try{
            let {cash_in_source_before, cash_in_source_after, invoice_id, reason} = req.body.one_health_msg;
            let user = req.user;
            if(!cash_in_source_before || !cash_in_source_after || !invoice_id || !reason || !user){
                throw new CustomError('InvalidFormat', 'vi');
            }
            let invoice = await InvoiceModel.Model.findById(invoice_id);
            if(!invoice){
                throw new CustomError('ProblemData', 'vi', 'Hoá đơn không tồn tại');
            }
            let acct_withdraw = await WithdrawModel.Model.findOne({user: invoice.user});
            if(!acct_withdraw) 
                throw new CustomError('ProblemData', 'vi', 'Tài khoản ví không tồn tại');

            let {money, new_acct_withdraw} = GetNewAcctWithdraw(acct_withdraw, invoice, cash_in_source_before, cash_in_source_after);

            invoice.cash_in_source = cash_in_source_after;
            invoice.history_in_source.push({
                reason: reason, 
                before: {
                    cash_in_source: cash_in_source_before,
                    cash: acct_withdraw.cash,
                    atm: acct_withdraw.atm,
                    visa_master: acct_withdraw.visa_master,
                }, 
                after: {
                    cash_in_source: cash_in_source_after,
                    cash: new_acct_withdraw.cash,
                    atm: new_acct_withdraw.atm,
                    visa_master: new_acct_withdraw.visa_master,
                },
                user: user._id,
                value: money
            });

            //Update withdraw 
            await WithdrawModel.ChangeInvCashInSource(
                invoice, 
                acct_withdraw, 
                money, 
                cash_in_source_before, 
                cash_in_source_after
            );

            //Update invoice 
            InvoiceModel.Model.update({_id: invoice._id}, invoice).then();
            return Helper.successHandler(res, true, 200, invoice);
        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
        }
    },
}


function GetNewAcctWithdraw(acct_withdraw, invoice, cash_in_source_before, cash_in_source_after){
    let {cash, visa_master, atm} = acct_withdraw;
    let new_acct_withdraw = JSON.parse(JSON.stringify(acct_withdraw));

    let oldSource = cash_in_source_before;
    let newSource = cash_in_source_after;
    let totalCredit = invoice.totalCredit;

    if(oldSource == 'visa/master') oldSource = 'visa_master';
    if(newSource == 'visa/master') newSource = 'visa_master';

    let money = GetTranferMoneyBySource(totalCredit, acct_withdraw[oldSource]);
    console.log("oldSource  ****", oldSource);
    console.log("newSource  ****", newSource);
    console.log("money *****", money);
    new_acct_withdraw[oldSource] = acct_withdraw[oldSource] - money;
    new_acct_withdraw[newSource] = acct_withdraw[newSource] + money;
    return {money, new_acct_withdraw};
}

function GetTranferMoneyBySource(totalCredit, acctMoney){
    if(totalCredit > acctMoney){
        return acctMoney;
    }
    return totalCredit;
}

module.exports = WithrawController;