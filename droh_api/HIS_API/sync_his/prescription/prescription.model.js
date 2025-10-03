/**
 * Created by Admin on 3/15/2017.
 */
var Helper = require('../../../helper/helper');
var LogDebug = require('../../../helper/log_debug');
var CustomError = require('../../../helper/custom_error');
var mongoose = require('mongoose');
var Config = require('../../../config/config.json')
var limit = (Config.paging_option && Config.paging_option.limit) ? parseInt(Config.paging_option.limit) : 25;
var Schema =  mongoose.Schema;
var PrescriptionSchema = new Schema({
    doctor: {
        type: Schema.Types.ObjectId,
        ref: "user"
    },
    patient: {
        type: Schema.Types.ObjectId,
        ref: 'user',
    },
    profile: {
        type: Schema.Types.ObjectId,
        ref: 'profiles',
    },
    prescription: [new Schema({
        drug: {
            drug_material_id: Number,
            proprietary_name: String,
            original_name: String,
            price: Number,
            code: String,
            insurance_name: String,
            code_insurance: String
        },
        total_quantity: Number,
        days: Number,
        how_use: {
            morning: {
                quantity: Number,
                note: ""
            },
            afternoon: {
                quantity: Number,
                note: ""
            },
            evening: {
                quantity: Number,
                note: ""
            },
            night: {
                quantity: Number,
                note: ""
            }
        },
        unit: String,
        other_use: String,
        usage: String,
        note: String
    })],
    diagnose: String,
    summary_note: String,
    created_time: Date,
    modified_time: Date,
    type: Number,
    status: Number,//1,2 : Mới tạo, 3, 4 => Đã XN, 5 => 'Chờ giao hàng', 6 => 'Thành công', 7 =>  Hủy , 8 => Hoàn thành
    total: Number,
    total_credit: Number,
    delivery_fee: Number,
    money_per_credit: Number,
    icd10: [{
        code: {
            type: String
        },
        description: String
    }],
    room: {
        type: Schema.Types.ObjectId,
        ref: "room-list"
    },
    call_history: {
        type: Schema.Types.ObjectId,
        ref: "call_history"
    },
    order_ticket_id: String,
    order_code: String,
    order_status: String,
    payment_type: {
        type: Number
    },
    refund: [{
        type: Schema.Types.ObjectId,
        ref: "payment_his"
    }],
    deleted: Number,
    seq: Number,
    code: String,
    hasPaidInvoice: {
        type: Boolean,
        default: false
    },
    invoice: {
        type: Schema.Types.ObjectId
    },
    is_sync_by : { 
        type : String,
        enum: ["hong_duc", "dr_khoa"]
    },
    his_created_time: Date,
    is_active: {    
        type: Boolean,
        default: true
    },
    his_prescription_meta: {},
},{ collection : 'prescriptions' });

const Model = mongoose.model(
  "prescriptions",
  PrescriptionSchema
);

module.exports = {
    Model,
    GetAll : function (condition, callback,options) {
    try{
        var limitRecords = limit || 25;
        var offset = 0;
            limitRecords = options.limit ? parseInt(options.limit) : limitRecords;
            offset = (options.page && options.page > 1) ? (parseInt(options.page) - 1) * limitRecords : 0;
        var patient = null;
        var doctor = null;
        if (options){
            if (options.page || options.page > 1){
                offset = (options.page-1)*limitRecords ;
            }

            if(options.patient){
                patient = options.patient;
            }

            if(options.doctor){
                doctor = options.doctor;
            }
        }

        if (patient){
            condition.patient = patient
        }

        if(doctor){
            condition.doctor = mongoose.Types.ObjectId(doctor);
        }

        var query =  Model.find(condition)
        var fieldUser = ["username","last_name","first_name","sex"]
        query.sort({ modified_time : -1 })
        if(options.page){
            query.skip(offset);
        }
        query.limit(limitRecords)
        query.populate([
            { path : "doctor",select : fieldUser },
            { path : "patient",select : fieldUser }
        ])
        query.exec(function (err,result) {
            if (err){
                Helper.ConsoleLog(err);
                logger.error(err,logObj);
                callback(err);
                return;
            }

            callback(null,result);
        })
    }catch (ex){
        Helper.ConsoleLog(ex);
        callback(ex);
    }
},
}