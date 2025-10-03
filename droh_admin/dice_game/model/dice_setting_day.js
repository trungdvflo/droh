// var Config                     = require('./config');
// var {Helper, OhCard:OHHelper} = require(Config.helper);
var mongoose                   = require('mongoose');
var Schema                     =  mongoose.Schema;
var DiceSettingDay = new Schema({
    date: {type: String, required: true, unique: true},
    hour: [{
        time: {
            type: Number,
            required: true,
            min: 0,
            max: 24
        },
        rate: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },
        total_redeem_gift: Number
    }],
    level: {
        CHUOT_XAM: {type: Number, min: 0, max: 100, default: 0},
        CHUOT_DONG: {type: Number, min: 0, max: 100, default: 0},
        CHUOT_BAC: {type: Number, min: 0, max: 100, default: 0},
        CHUOT_VANG: {type: Number, min: 0, max: 100, default: 0},
        CHUOT_KIM_CUONG: {type: Number, min: 0, max: 100, default: 0},
    },
    active: Boolean,
    total_gift: Number,
    created_time : {
        type : Date,
        default : new Date()
    },
    modified_time : {
        type : Date,
        default : new Date()
    },
    setting : {
        type : Schema.Types.ObjectId,
    },
    active : {
        type : Boolean,
        default : true
    }
},{ collection : 'dice_setting_day' });


module.exports = mongoose.model('dice_setting_day',DiceSettingDay);
