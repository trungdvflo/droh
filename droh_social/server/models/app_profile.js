import mongoose from 'mongoose';
import Connection from '../connection';
import Helper from '../util/helper'

const Schema = mongoose.Schema;

const appProfileSchema = new Schema({
    username: String,
    first_name: {
        type: String,
        default: ""
    },
    last_name: {
        type: String,
        default: ""
    },
    birthday: {
        type: Date
    },
    secret: {
        type: String
    },
    avatar: {
        type: Schema.Types.ObjectId,
        ref: "AppImage"
    },
    status: {
        type: Number
    },
    type: {
        type: Number
    }
})

const AppProfileModel = Connection.app.model("AppProfile", appProfileSchema, "users");
export default {
    Model: AppProfileModel,
    GetList: async (condition, limit, skip, sort, options) => {
        const query = Helper.DefaultQuery(condition, limit, skip, sort, options);
        condition = query.condition;
        limit = query.limit;
        skip = query.skip;
        sort = query.sort;
        options = query.options;

        return await AppProfileModel.aggregate({ $match: condition })
            .sort(sort)
            .limit(limit)
            .skip(skip)
            .exec();
    },
    FindByID: async (id) => {
        let appProfiles = await AppProfileModel.aggregate()
            .match({ _id: mongoose.Types.ObjectId(id) })
            .lookup({
                from: "images",
                localField: "avatar",
                foreignField: "_id",
                as: "avatar"
            })
            .unwind({
                path: "$avatar",
                preserveNullAndEmptyArrays: true
            })
            .exec();

        let appProfile = {}
        if (appProfiles.length > 0) {
            appProfile = appProfiles[0];
        }

        return appProfile;
    }
}