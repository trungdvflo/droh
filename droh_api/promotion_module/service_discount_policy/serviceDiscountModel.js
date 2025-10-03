var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var SchemaMiddleware = require("../../helper/schema_middleware");
var serviceDiscountSchema = new Schema({
    title : {
        type : String,
        default : ""
    },
    promo_category : {
        type : String,
        enum : ['all','special','phone_list']
    },
    phones : [],
    promotion : {
        // Check promotion -> event promotion
        type : Schema.Types.ObjectId,
        required(){
            if(this.promo_type == 'special')
                return true

            return false;
        }
    },
    service_examination: {
        type: Schema.Types.ObjectId,
        /* 
            ID examination service
        */
        required : true
    },
    category: {
        type: String,
        enum: ['default', 'quantity', 'special', 'select_all'],
        required : true
    },
    count_reg_service: {
        type: Number,
        default: 0
    },
    service_ids_ref: [
        Number //id sql
    ],
    apply: {
        // Apply for service 
        apply_type: {
            type: String,
            enum: ['all', 'custom'],
            default: 'all'
        },
        // ID service in examination will discount if category = 'custom'
        service_ids_discount: [
            Number
        ],
        // ID service in examination will exclude not discount 
        service_ids_exclude: [
            Number
        ],
        // Apply all service of examination 
        all_exam : {
            type : Boolean,
            default : false
        }
    },
    discount_type: {
        type: String,
        enum: ['percent', 'amount'],
        default: 'amount'
    },
    value: {
        type: Number,
        default: 0
    },
    start_time: {
        type: Date,
        default: Date.now
    },
    expire_time: {
        type: Date
    },
    active: {
        type: Boolean,
        default: true
    },
    update: [
        {
            time: {
                type: Date,
                default: Date.now
            },
            update_by: {
                type: Schema.Types.ObjectId
            }
        }
    ],
    created_time: {
        type: Date,
        default: Date.now
    },
    modified_time: { type: Date, default: Date.now },
    delete : { type : Boolean , default : false}
},{ collection : 'service_discount_policies' })

//Middle ware
SchemaMiddleware.pre(serviceDiscountSchema);

var serviceDiscountModel = mongoose.model('ServiceDiscountPolicies',serviceDiscountSchema);
module.exports = serviceDiscountModel;