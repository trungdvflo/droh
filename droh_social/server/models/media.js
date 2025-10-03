
import mongoose from 'mongoose';
import Connection from '../connection';
import Helper from '../util/helper'

const Schema = mongoose.Schema;

const ObjectId = Schema.Types.ObjectId;
const mediaSchema = new Schema({
    creator: {
        type: Schema.Types.ObjectId,
        required: true
    },
    url: String,
    nameCDN: String,
    thumbnail: String,
    post: {
        type: Schema.Types.ObjectId
    },
    deleted: {
        type: Number,
        default: 0
    },
    active: {
        type: Number,
        default: 1
    },
    type: {
        type: String,
        required: true,
        enum: ['image', 'video']
    },
    status: {
        type: String,
        enum: ['public', 'friends', 'private'],
        default: 'public',
        lowercase: true,
        required: true
    },

    likes: [
        {
            type: Schema.Types.ObjectId
        }
    ],
    comments: [
        {
            type: Schema.Types.ObjectId
        }
    ],
    created_time: {
        type: Date,
        default: Date.now,
        required: true
    }
}, { collection: "multimedia" })

mediaSchema.index({
    creator: 1,
    post: 1,
    comments: 1,
    likes: 1
})

const MediaModel = Connection.main.model("Media", mediaSchema, "multimedia");

export default {
    Model: MediaModel,
    GetList: async (condition, limit, skip, sort, options) => {
        const query = Helper.DefaultQuery(condition, limit, skip, sort, options);
        condition = query.condition;
        limit = query.limit;
        skip = query.skip;
        sort = query.sort;
        options = query.options;

        return await MediaModel.aggregate({ $match: condition })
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
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .exec();
    },
    FindById: async (id) => {
        let multimedia = await MediaModel.aggregate()
            .match({ _id: mongoose.Types.ObjectId(id) })
            .exec();

        let media = {}
        if (multimedia.length > 0) {
            media = multimedia[0];
        }

        return media;
    }
}
