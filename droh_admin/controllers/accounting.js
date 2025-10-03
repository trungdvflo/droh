/**
 * Created by Admin on 4/13/2017.
 */
const Helper = require('../helper/helper');
const Error = require('../helper/error');
const cosntApp = require("../constant");
const AccountingModel = require('../models/accounting');
const request = require("request");
const moment = require('moment');
const logger = require('../helper/logger');
const ErrUtil = require('../error_code');
const UserModel = require('../models/user');
const InvoiceModel = require('../models/invoice');
const logController = { funcName: "", fileName: "account", type: "Controller" };
const Validator = require('../helper/validator');
var logObj = "";
var AccountingController = {
    // GetAll : function (req,res) {
    //     logController.funcName = "getAll";
    //     logObj = Helper.NewObjLogType(logController);
    //     logger.info("call get all!!!",logObj);
    //     Helper.ConsoleLog("getAll - Account Controller", req.headers, req.body);
    //     try{
    //         AccountingModel.GetAll(function (err,result) {
    //             if (err){ return Helper.ResponseFormat(res,false,{},Error.GetError("002","problem with data")); }
    //             Helper.ResponseFormat(res,true,result);
    //         })
    //     }catch (ex){
    //         logger.error(ex,logObj);
    //         Helper.ResponseFormat(res,false,{},Error.GetError("003","Unknown error"));
    //     }
    // },
    CreateMany: async function (req, res) {
        try {
            logController.funcName = "InsertMany";
            logObj = Helper.NewObjLogType(logController);
            logger.info("call InsertMany!!!", logObj);
            Helper.ConsoleLog("InsertMany - Accounting Controller", req.headers, req.body);
            let data = req.body.one_health_msg;
            if (!data || !Array.isArray(data.invoices)) { return Helper.ResponseFormat(res, false, {}, Error.GetError("010", "Invalid Format")); }
            let newAccounting = new AccountingModel.Model(data);

            let accountingCreated = await newAccounting.save();

            if (accountingCreated && accountingCreated.invoices && accountingCreated.invoices.length !== 0) {
                let resultInvoices = accountingCreated.invoices;
                let bulkInvoice = InvoiceModel.Model.collection.initializeUnorderedBulkOp();
                for (let i = 0; i < resultInvoices.length; i++) {
                    const invoice = resultInvoices[i];
                    bulkInvoice.find({ _id: invoice._id }).update({ $set: { isAccounting: true, accounting: accountingCreated._id } });
                }
                bulkInvoice.execute();
            }
            Helper.ResponseFormat(res, true, accountingCreated || {});
        } catch (error) {
            logger.error(error, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    UpdateByID: async function (req, res) {
        logController.funcName = "UpdateById";
        logObj = Helper.NewObjLogType(logController);
        logger.info("call UpdateById!!!", logObj);
        Helper.ConsoleLog("UpdateById - Accounting Controller", req.headers, req.body);
        try {
            let id = req.param("id");
            let data = req.body.one_health_msg;
            if (!Validator.isMongoID((id))) { return Helper.ResponseFormat(res, false, {}, Error.GetError("004", "ID invalid")); }
            let dataUpdated = {}
            dataUpdated = { ...data };
            if (dataUpdated.isExport) {
                dataUpdated.export_time = new Date();
                delete dataUpdated.isExport;
            }
            let result = await AccountingModel.Model.findOneAndUpdate({ _id: id }, { $set: dataUpdated })

            Helper.ResponseFormat(res, true, result || {});
        } catch (ex) {
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    ExportTopUpPDF: async function (req, res) {
        try {
            logController.funcName = "ExportTopUpPDF";
            logObj = Helper.NewObjLogType(logController);
            logger.info("call ExportTopUpPDF!!!", logObj);
            Helper.ConsoleLog("ExportTopUpPDF - Accounting Controller", req.headers, req.body);
            let data = req.query || {};
            if (!data) { return Helper.ResponseFormat(res, false, {}, Error.GetError("010", "Invalid Format")); }
            let dateHourFormat = "DD/MM/YYYY HH:mm";
            let dateFormat = "DD/MM/YYYY";
            data.code = data.code;
            data.date = moment(new Date().getTime()).format(dateHourFormat);
            data.birthday = data.birthday ? moment(new Date(data.birthday).getTime()).format(dateFormat) : '';
            
            if (data.ammount) {
                data.ammount = Number(data.ammount).toLocaleString(undefined, { maximumFractionDigits: 0 })    
            }
            // if (data.type === "Rút tiền") {
            //     data.isWithdraw = true;
            // }

            // if (data.paymentMethod == "visa_payment" || data.payment_method_vi == "visa_payment") {
                
            // }

            if (data.patient_code && data.render_qr){
                let strQRHIS = `QRC|${data.patient_code}|~||||`
                data.qrcode_data = await Helper.GenQRCode(strQRHIS)
            }

            if (data.paymentMethod) {
                if (data.paymentMethod === "atm" || data.paymentMethod === "visa_payment") {
                    data.isBanking = true;
                    data.paymentMethod = "visa/master";
                    data.payment_method_vi = "Visa/Master"
                }
                data.payment_method = Helper.convertPaymentMethod(data.paymentMethod);
                data.payment_method_vi = Helper.convertPaymentMethod(data.paymentMethod);
            }

            // res.setHeader('Content-Type', 'application/vnd.ms-excel');   
            // res.setHeader('Content-disposition', 'attachment; filename=response.xls');
            delete data.oh_token;
            return request({ url: cosntApp.SERVER_REPORT + "/pdf?", method: 'POST', body: { template: "revenue_pdf_topup", data: data }, timeout: 240000, json: true }).pipe(res);
        } catch (error) {
            logger.error(error, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"));
        }
    },
    NumOfInvoiceInDay: function(){
        let num = 0;
        let now = new Date().getTime();
        let startTime = new Date().setDate(0,0,0,0).getTime();

        if (now === startTime) { num = 0; }
        return num++;
    }
}

module.exports = AccountingController;