import mongoose from 'mongoose';
import Connection from '../connection';
import Helper from '../util/helper'

const Schema = mongoose.Schema;

const activitySchema = new Schema({
    creator: {
        type: Schema.Types.ObjectId
    },
    post: {
        type: Schema.Types.ObjectId
    },
    media: {
        type: Schema.Types.ObjectId
    },
    comment:{
        type: Schema.Types.ObjectId
    },
    created_time: {
        type: Date,
        default: Date.now,
        required: true
    },
    active: {
        type: Number,
        default: 1
    },
    deleted: {
        type: Number,
        default: 0
    },
    action: {
        type: String,
        enum: ['new post', 'like', 'comment'],
        required: true
    }
}, {
        collection: "activities",
        versionKey: false
    })

activitySchema.index({
    creator: 1,
    post: 1
})


const ActivityModel = Connection.main.model("Activity", activitySchema, "activities");

export default {
    Model: ActivityModel,
    GetList: async (condition, limit, skip, sort, options) => {
        const query = Helper.DefaultQuery(condition, limit, skip, sort, options);
        condition = query.condition;
        limit = query.limit;
        skip = query.skip;
        sort = query.sort;
        options = query.options;

        return await ActivityModel.aggregate({ $match: condition })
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
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .exec()
    },
    FindById: async (id) => {
        let activities = await ActivityModel.aggregate()
            .match({ _id: mongoose.Types.ObjectId(id) })
            .exec();

        let activitiy = {}
        if (activities.length > 0) {
            activitiy = activities[0];
        }

        return activitiy;

    }
}