/**
 * Created by Admin on 6/8/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var configSchema = new Schema({
    notification_message : {
    },
    cash_info : {},
    pac_server : {},
    his_server : {},
    drfitness : {},
    versions :{},
    created_time : Date,
    modified_time : Date,
    deleted : Number,
    video_call_schedule:{
      block_time: Number,
      block_price: Number
    }
},{ collection : 'config' })

module.exports = configSchema;