import mongoose from 'mongoose';
import Connection from '../connection';
import Helper from '../util/helper';
import profileModel from '../models/profile_social';
import firebaseModel from '../models/firebase';
import PushNotification from '../util/push-notification';

import moment from 'moment'
import { fail } from 'assert';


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
        enum: ['post', 'like', 'comment', 'info', 'call', 'cancel-call', 'chat', 'new-prescription',
            'napas', 'promotion', 'new-paraclinical', 'active-doctor',
            'new-question', 'new-answer', 'cash-in-doctor', 'pay-prescription',
            'pay-paraclinical', 'logout', 'result-paraclinical', 'oh-card',
            'rating-doctor', 'request-callback', 'new-paraclinical', 'topup',
            'new-appointment', 'confirm-appointment', 'cancel-appointment',
            'cash-in-appointment', 'refund-appointment', 'payment-refund', 'doctor-close-chat',
            'pay-service-success', 'confirm-service-admin', 'cancel-service-admin',
            'success-service', 'remind-online', 'remind-missed-cal', 'refer-speciality',
            'refer-speciality', 'cancel-prescription'],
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
    deleted: {
        type: Number,
        default: 0
    },
    clicked: {
        type: Number,
        default: 0
    },
    badge: {
        type: String
    },
    updated_time: {
        type: Date,
        default: Date.now
    },
    clearBadge: {
        type: Boolean
    },
    sound: {
        type: String
    },
    regesToken: String
}, { collection: "notifications", versionKey: false });



notificaionSchema.index({
    creator: 1,
    media: 1,
    post: 1,
    comment: 1,
    like: 1
})

notificaionSchema.pre("save", function (next) {
    var self = this;
    // console.log('self notification', self)
    if (!self.target)
        self.target = self.extra && self.extra.postId || self.extra.profileId || self.commentId

    next();
})

notificaionSchema.post("save", async (doc, next) => {
    // Get profile Appid
    if (doc.action !== 'logout') {
        let newTimeClearBadge = await doc.constructor.find({ creator: doc.creator, clearBadge: true, action: { $nin: ['logout'] } }).sort({ updated_time: -1 }).limit(1).exec();
        let badge = 0;
        if (newTimeClearBadge && newTimeClearBadge.length) {

            badge = await doc.constructor.count({
                $and: [
                    { action: { $nin: ['logout'] } },
                    { creator: doc.creator },
                    { clicked: 0 },
                    {
                        updated_time: { $gt: newTimeClearBadge[0].updated_time }
                    }
                ]
            }).exec()

        } else {

            badge = await doc.constructor.count({ creator: doc.creator, clicked: 0, action: { $nin: ['logout'] } }).exec()
        }
        console.log('bagde ====>>>>>>>>', badge);


        let update = await doc.constructor.update({ _id: doc._id }, { $set: { badge: (badge).toString(), 'extra.badge': (badge).toString() } }, { new: true })

        doc.extra.badge = doc.badge = (badge).toString();
    }


    // console.log('check', doc.badge, update)

    let extra = doc.extra;
    let propId;
    let fieldSearch = '';
    for (var key in extra) {
        if (extra.hasOwnProperty(key)) {
            if (key == 'postId') {
                propId = extra[key]
                fieldSearch = 'postId';
            }
            if (key == 'profileId') {
                propId = extra[key]
                fieldSearch = 'profileId'

            }

        }
    }
    // console.log('data noti', extra, doc, fieldSearch)



    if (propId && doc.action !== 'comment') {



        doc.constructor.find({ type: doc.type, action: doc.action, creator: doc.creator, actionId: doc.actionId, target: doc.target }).sort({ created_time: -1 }).limit(10).exec(function (err, data) {


            if (data.length == 0 || data.length == 1)
                pushNoti(doc)
            else {
                let sentNotiIntime = true;
                data.forEach(element => {

                    if (element && element.status == 'sent') {
                        if (moment().diff(element.created_time, 'minutes') < 60)
                            sentNotiIntime = false
                    }

                }, this);


                if (sentNotiIntime)
                    pushNoti(doc)


            }

        })

    } else
        pushNoti(doc)



    function pushNoti(doc) {

        profileModel.FindByID(doc.creator).then((profile) => {
            // Get firebase 
            if (profile.app_profile)
                firebaseModel.FindByUserID(profile.app_profile).then(async (firebaseData) => {
                    let notiData = {
                        title: doc.title,
                        body: doc.body,
                        extra: doc.extra,
                        type: doc.type,
                        os: firebaseData && firebaseData.os || 'ios',
                        sound: doc.sound
                    }
                    if (firebaseData)
                        firebaseData.token = doc.regesToken ? doc.regesToken : firebaseData.token ? firebaseData.token : null




                    var result = await PushNotification.SendNotification(notiData, firebaseData);
                    //console.log(doc._id)
                    //console.log("Send Notification result ",result);   
                    let updateResult = null;
                    if (!result) {
                        updateResult = await NotificationModel.update({ _id: doc._id }, { $set: { status: "sent_fail" } }).then()
                    } else
                        if (result.success && result.success == 1) {
                            updateResult = await NotificationModel.update({ _id: doc._id }, { $set: { status: "sent" } }).then()
                        } else {
                            updateResult = await NotificationModel.update({ _id: doc._id }, { $set: { status: "sent_fail" } }).then()
                        }
                })
        });
    }




    next();
})

const NotificationModel = Connection.main.model("Notification", notificaionSchema, "notifications");

export default {
    Model: NotificationModel,
    GetList: async (condition, limit, skip, sort, options) => {
        const query = Helper.DefaultQuery(condition, limit, skip, sort, options);
        condition = query.condition;
        limit = query.limit;
        skip = query.skip;
        sort = query.sort;
        options = query.options;
        let fields = {
            creator: 1
        };
        if (options.fields)
            fields = options.fields;
        // condition.status = 'sent'
        console.log(query);
        const result = await NotificationModel.aggregate({ $match: condition })


            .project(fields)
            .sort({ created_time: -1 })
            .skip(skip)
            .limit(limit)
            .exec()

        console.log(result);
        return result;
    },
    GetByID: async (id) => {
        let notifications = await NotificationModel.aggregate()
            .match({ _id: mongoose.Types.ObjectId(id) })
            .aggregate({ $match: condition })
            .lookup({
                from: 'profiles_social',
                localField: 'creator',
                foreignField: '_id',
                as: 'creator'
            })
            .unwind({
                path: "$creator",
                preserveNullAndEmptyArrays: true
            })
            .lookup({
                from: 'posts',
                localField: 'post',
                foreignField: '_id',
                as: 'post'
            })
            .unwind({
                path: "$post",
                preserveNullAndEmptyArrays: true
            })
            .lookup({
                from: 'medias',
                localField: 'media',
                foreignField: '_id',
                as: 'media'
            })
            .unwind({
                path: "$media",
                preserveNullAndEmptyArrays: true
            })
            .exec();
        let notification = {}
        if (notifications.length > 0) {
            notification = notifications[0];
        }

        return notification;
    },
    Create: async (newNotification) => {
        console.log('newNotification', newNotification)
        let newNoti = new NotificationModel();
        newNoti = newNotification;
        return await NotificationModel.create(newNoti);
    }
}

