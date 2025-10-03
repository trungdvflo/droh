const mongoose = require('mongoose');
const Schema = mongoose.Schema;
let HisUserSchema = new Schema({
    // _id: { type: Schema.Types.ObjectId },
    active: { type: Boolean, default : true },
    his_user: { type: String, default: "" },
    created_time: { type: Date, default: Date.now },
    modified_time: { type: Date, default: Date.now }
}, { collection: 'his_user' })

// let HisUser = mongoose.model('his_user',HisUserSchema, 'his_user');

module.exports = HisUserSchema;
