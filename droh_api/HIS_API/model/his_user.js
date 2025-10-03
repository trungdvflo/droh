var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var HisUserSchema = new Schema({
    _id: { type: Schema.Types.ObjectId },
    active: { type: Boolean, default : true },
    his_user: { type: String, default: "" },
    created_time: { type: Date, default: Date.now },
    modified_time: { type: Date, default: Date.now }
}, { collection: 'his_user' })

module.exports = mongoose.model('his_user',HisUserSchema,'his_user');