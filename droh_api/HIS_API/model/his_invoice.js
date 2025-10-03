var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var hisInvoiceSchema = new Schema({
    order : {
        type : Schema.Types.ObjectId
    },
    code : {
        type : String,
        default : ""
    },
    amount_origin : {
        type : Number,
        default : 0
    },
    amount_tax : {
        type : Number,
        default : 0
    },
    amount_discount : {
        type : Number,
        default : 0
    },
    amount_unpay : {
        type : Number,
        default : 0
    },
    amount_paid : {
        type : Number,
        default : 0
    },
    created_time : {
        type : Date,
        default : Date.now()
    }
},{
    collection : "his_invoices"
})

hisInvoiceSchema.index({
    code : 1
},{
    unique : true
})

module.exports = mongoose.model("his_invoice",hisInvoiceSchema)