/**
 * Created by Admin on 4/13/2017.
 */
/**
 * Created by Admin on 4/13/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var paymentHisSchema = new Schema({
    transaction : String,
    user : {
        type : Schema.Types.ObjectId,
        ref : "user"
    } ,
    in_out : Number,
    cash_in : new Schema({
        type : String,
        call_history:{
            type : Schema.Types.ObjectId,
            ref : 'call_history'
        },
        room_chat :{
            type : Schema.Types.ObjectId,
            ref : 'room-list'
        },
        prescription : {
            type : Schema.Types.ObjectId,
            ref : 'prescription'
        },
        napas : {
            type : Schema.Types.ObjectId,
            ref : 'napas'
        },
        one_pay : {
            type : Schema.Types.ObjectId,
            ref : '1pay_payment'
        },
        promotion_code : String,
        serial : String,
        delivery_fee : Number,
        appointment : {
            type : Schema.Types.ObjectId,
            ref : 'appointment'
        },
        order : {
            type : Schema.Types.ObjectId,
            ref : 'order'
        },
        invoice : {
            type : Schema.Types.ObjectId,
            ref : "invoice"
        }
    },{_id : false}),
    cash_out :new Schema({
        type : String,
        call_history:{
            type : Schema.Types.ObjectId,
            ref : 'call_history'
        },
        room_chat :{
            type : Schema.Types.ObjectId,
            ref : 'room-list'
        },
        prescription : {
            type : Schema.Types.ObjectId,
            ref : 'prescription'
        },
        appointment : {
            type : Schema.Types.ObjectId,
            ref : 'appointment'
        },
        order : {
            type : Schema.Types.ObjectId,
            ref : 'order'
        },
        invoice : {
            type : Schema.Types.ObjectId,
            ref : "invoice"
        }
    },{_id : false}),
    status : Number,
    balance_before : Number,
    value : Number,
    balance_after : Number,
    state : String,
    created_time : {
        type : Date,
        default : Date.now
    },
    modified_time : Date,
    deleted : Number,
    seq : Number,
    code : {
        type : String,
        //required : true,
        uppercase : true,
        trim : true,
        //unique: true
    }, 
    updateScript : {
        before : Number,
        after : Number,
        value : Number,
        timeUpdate : Date
    }
},{
   collection : 'payment_his'  
});

module.exports = paymentHisSchema;