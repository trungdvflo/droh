var mongoose = require('mongoose');
var Connection = require('../connection');
var Helper = require('../helper/helper');

const Schema = mongoose.Schema;

const notificaionSchema = new Schema({
    creator: {
        type: Schema.Types.ObjectId,
    },
    post: {
        type: Schema.Types.ObjectId,
    },
    media: {
        type: Schema.Types.ObjectId
    },
    comment: {
        type: Schema.Types.ObjectId,
    },
    title: {
        type: String
    },
    target: {
        type: Schema.Types.ObjectId
    },
    actionId: {
        type: Schema.Types.ObjectId
    },
    body: {
        type: String
    },
    type: Number,
    extra: {},
    status: {
        type: String,
        enum: ['new', 'sent', 'clicked', 'sent_fail'],
        default: 'new'
    },
    action: {
        type: String,
        default : "",
        required: true
    },
    like: {
        type: Schema.Types.ObjectId,
    },
    created_time: {
        type: Date,
        default: Date.now,
        required: true
    },
    modified_time : {
        type : Date,
        default : Date.now
    },
    deleted: {
        type: Number,
        default: 0
    }
}, { collection: "notifications", versionKey: false })

// notificaionSchema.index({
//     creator: 1,
//     media: 1,
//     post: 1,
//     comment: 1,
//     like: 1
// })

module.exports = notificaionSchema;