
import mongoose from 'mongoose';
import Connection from '../connection';
import Helper from '../util/helper'

const Schema = mongoose.Schema;

const ObjectId = Schema.Types.ObjectId;
const report = new Schema({
    creator: {
        type: ObjectId,
        required: true
    },
    post: {
        type: ObjectId
    },
    media: {
        type: ObjectId
    },
    comment: {
        type: ObjectId
    },
    deleted: {
        type: Number,
        default: 0
    },
    type: {
        type: String,
        enum: ['comment', 'post', 'media'],
        lowercase: true,
        required: true
    },
    reason: {
        type: String,
        enum: ['spam', 'terrorism', 'reactionary', 'sensitive'],
        lowercase: true,
        required: true
    },
    note: {
        type: String
    },
    created_time: {
        type: Date,
        default: Date.now,
        required: true
    }
}, { collection: "reports", versionKey: false })

report.index({
    creator: 1
});

const ReportModel = Connection.main.model("Report", report, "reports");

export default {
    Model: ReportModel,
    GetList: async (condition, limit, skip, sort, options) => {
        try {
            let reports = await ReportModel.aggregate()
                .match(condition)
                .lookup({
                    from: "profiles_social",
                    localField: "creator",
                    foreignField: "_id",
                    as: "creator"
                })
                .unwind({
                    path: "$creator",
                    preserveNullAndEmptyArrays: true
                })
                .lookup({
                    from: "posts",
                    localField: "post",
                    foreignField: "_id",
                    as: "post"
                })
                .unwind({
                    path: "$post",
                    preserveNullAndEmptyArrays: true
                })
                .lookup({
                    from: "medias",
                    localField: "media",
                    foreignField: "_id",
                    as: "media"
                })
                .unwind({
                    path: "$media",
                    preserveNullAndEmptyArrays: true
                })
                .lookup({
                    from: "comments",
                    localField: "comment",
                    foreignField: "_id",
                    as: "comment"
                })
                .unwind({
                    path: "$comment",
                    preserveNullAndEmptyArrays: true
                })
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .exec()
            return reports;
        } catch (ex) {
            Helper.ConsoleLog(ex);
        }
    },
    FindById: async (id) => {
        let reports = await ReportModel.aggregate()
            .match({ _id: mongoose.Types.ObjectId(id) })
            .lookup({
                from: "profiles_social",
                localField: "creator",
                foreignField: "_id",
                as: "creator"
            })
            .unwind({
                path: "$creator",
                preserveNullAndEmptyArrays: true
            })
            .lookup({
                from: "posts",
                localField: "post",
                foreignField: "_id",
                as: "post"
            })
            .unwind({
                path: "$post",
                preserveNullAndEmptyArrays: true
            })
            .lookup({
                from: "medias",
                localField: "media",
                foreignField: "_id",
                as: "media"
            })
            .unwind({
                path: "$media",
                preserveNullAndEmptyArrays: true
            })

            .lookup({
                from: "comments",
                localField: "comment",
                foreignField: "_id",
                as: "comment"
            })
            .unwind({
                path: "$comment",
                preserveNullAndEmptyArrays: true
            })
            .exec()

        let report = {}
        if (reports.length > 0) {
            report = reports[0];
        }

        return report;
    }
}
