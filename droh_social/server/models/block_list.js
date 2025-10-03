
import mongoose from 'mongoose';
import Connection from '../connection';
import Helper from '../util/helper'

const Schema = mongoose.Schema;

const ObjectId = Schema.Types.ObjectId;
const block = new Schema({
    creator: {
        type: ObjectId,
        required: true
    },
    profile: [
        {
            type: Schema.Types.ObjectId
        }
    ],
    type: {
        type: String,
        enum: ['skip', 'block'],
        default: 'skip',
        lowercase: true,
        required: true
    },
    created_time: {
        type: Date,
        default: Date.now,
        required: true
    }
}, { collection: "blocks", versionKey: false })

block.index({
    creator: 1
});

const BlockModel = Connection.main.model("Block", block, "blocks");

export default {
    Model: BlockModel,
    GetList: async (condition, limit, skip, sort, options) => {
        try {
            let blocks = await BlockModel.aggregate()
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
                    from: "profiles_social",
                    localField: "profiles",
                    foreignField: "_id",
                    as: "profiles"
                })
                .unwind({
                    path: "$profiles",
                    preserveNullAndEmptyArrays: true
                })

                .sort(sort)
                .skip(skip)
                .limit(limit)
                .exec()
            return blocks;
        } catch (ex) {
            Helper.ConsoleLog(ex);
        }
    },
    FindById: async (id) => {
        let blocks = await BlockModel.aggregate()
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
                from: "profiles_social",
                localField: "profiles",
                foreignField: "_id",
                as: "profiles"
            })
            .unwind({
                path: "$profiles",
                preserveNullAndEmptyArrays: true
            })
            .exec()

        let Block = {}
        if (blocks.length > 0) {
            Block = blocks[0];
        }

        return Block;
    },

    GetBlockProfile: async (owner) => {
        console.log('her', owner, typeof owner)

        try {

            let blocks = await BlockModel.find({ creator: owner })
            let profiles = [];
            blocks.forEach(function (element) {
                if (element.profile)
                    profiles = profiles.concat(element.profile)
            }, this);

            // console.log('profiles', blocks, profiles)


            return profiles


        } catch (error) {
            Helper.ConsoleLog(error);
        }
    }
}
