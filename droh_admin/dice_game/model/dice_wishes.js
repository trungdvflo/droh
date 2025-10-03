// var Config                     = require('./config');
// var {Helper, OhCard:OHHelper} = require(Config.helper);
var mongoose                   = require('mongoose');
var Schema                     =  mongoose.Schema;
var DiceWhishesSchema = new Schema({
    name : {
        type : String,
        required : true
    },
    face:{
        type : String,
        enum : [ 'face_one', 'face_two', 'face_three', 'face_four', 'face_five', 'face_six'],
        required: true
    },
    image: {type: Schema.Types.ObjectId, ref: 'images'},
    active: {type: Boolean, default: true},
    created_time : {
        type : Date,
        default : new Date()
    },
    modified_time : {
        type : Date,
        default : new Date()
    }
},{ collection : 'dice_wishes' });


module.exports = mongoose.model('dice_wishes',DiceWhishesSchema);


