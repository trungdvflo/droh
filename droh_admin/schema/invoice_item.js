var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var InvoiceItemSchema = new Schema({
    invoice : {
        type : Schema.Types.ObjectId
    },
    status : {
        type : String,
        enum : ['paid','unpay','cancel'],
        default : 'unpay'
    },
    itemType : {
        type : String,
        enum : [
            'prescription',
            'paraclinical',
            'service',
            'promotion',
            'call_his',
            'chat',
            'appointment',
            'refund_prescription',
            'refund_appointment',
            'refund_paraclinical',
            'refund_service',
            'refund_other',
            'napas',
            'one_pay',
            'top-up',
            'oh_card',
        ]
    },
    cashType : {
        type : String,
        enum :['in','out'] 
    },
    prescription: {
        type: Schema.Types.ObjectId
    },
    paraclinical: {
        type: Schema.Types.ObjectId
    },
    service: {
        type: Schema.Types.ObjectId
    },
    order: {
        type: Schema.Types.ObjectId
    },
    callHistory: {
        type: Schema.Types.ObjectId
    },
    chat: {
        type: Schema.Types.ObjectId
    },
    appointment: {
        type: Schema.Types.ObjectId
    },
    napas: {
        type: Schema.Types.ObjectId
    },
    onePay: {
        type: Schema.Types.ObjectId
    },
    ohSerial: {
        type: String
    },
    topUpBy: {
        type: Schema.Types.ObjectId,
    },
    amount_origin : {
        type : Number,
        default : 0
    },
    amount_discount : {
        type : Number,
        default : 0
    },
    amount_total : {
        type : Number,
        default : 0
    },
    currency :{
        type : String,
        enum : 'vnd',
        default : 'vnd'
    },
    created_time : {
        type : Date,
        default : Date.now
    },
    modified_time : {
        type : Date,
        default : Date.now
    },
    update : [ new Schema({
            updateBy : Schema.Types.ObjectId,
            time : Date
        },{ id : false})
    ],
    seq : {
        type : Number
    },
    code : {
        type : String
    },
    discount_promo : {
        // ref Promotion
       id :  Schema.Types.ObjectId,
       amount_discount : {
           type : Number,
           default : 0
       }
    },
    discount_exam : {
        // ref Service Discount Policy
        id :  Schema.Types.ObjectId,
        amount_discount : {
            type : Number,
            default : 0
        }
    },
},{ collection : "invoice_items" })


module.exports = InvoiceItemSchema;