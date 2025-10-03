// var {Helper, OhCard:OHHelper} = require(Config.helper);
var mongoose                   = require('mongoose');
var Schema                     =  mongoose.Schema;
var DickGameSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId, 
        ref: 'user', 
        required : true
    },
    user_info: {
        name: String,
        phone: String,
        birthday: {
          type: Date
        },
        sex: {
          type: Number
        },
        avatar: {
            type: Schema.Types.ObjectId,
            ref: "image"
        }
    },     
    banned: {
        type: Boolean, 
        default: false
    },
    played_turn: {
        type: Number,
        default: 0
    },
    current_turn: {
        type: Number,
        default: 0
    },
    reset_turn: {
        type: Number,
        default: 0
    },
    total_turn: {
        type: Number,
        default: 0
    },
    gifts: [{ 
        gift: {type: Schema.Types.ObjectId, ref: 'dice_gift'},
        code: String,
        exchangeVoucher: {type: Schema.Types.ObjectId, ref: 'exchangeVoucher'},
        created_time: {
            type : Date,
            default : new Date()
        },
        received_time: {
            type : Date
        }
    }],
    created_time : {
        type : Date,
        default : new Date()
    },
    modified_time : {
        type : Date,
        default : new Date()
    }
},{ collection : 'dice_gamer' });


module.exports = mongoose.model('dice_gamer',DickGameSchema);


