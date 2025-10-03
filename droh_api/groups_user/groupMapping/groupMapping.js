const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const UserModel = require('../../models/user');
const GroupModel = require('../group/groups');

const groupMapping = new Schema({
    user: {
        type: Schema.Types.ObjectId
    },
    created_time: {
        type: Date,
        default: Date.now
    },
    delete: {
        type: Boolean,
        default: false
    },
    groups: [
        Schema.Types.ObjectId
    ]
}, {
    versionKey: false,
    collection: 'open_groupMapping'
});


const GroupMappingModel = mongoose.model('open_groupMapping', groupMapping, 'open_groupMapping');

module.exports = {
    Model: GroupMappingModel,
    GetList: async (groupId, limit = 40, skip = 0, sort = {
        created_time: -1
    }) => {
        let options = {
            groups: mongoose.Types.ObjectId(groupId)
        };
        let info = await GroupModel.Model.findById(mongoose.Types.ObjectId(groupId));
        let counts = await GroupMappingModel.count(options);
        let data = await GroupMappingModel.aggregate()
            .match(options)
            .lookup({
                from: 'users',
                localField: 'user',
                foreignField: '_id',
                as: 'user'
            })
            .unwind({
                path: '$user',
                preserveNullAndEmptyArrays: true
            })
            .sort(sort)
            .skip(skip)
            .limit(limit);

        return {
            totals: counts,
            result: data,
            info: info
        }
    },
    AddGroupUser: async (groupId, username) => {
        let user = await UserModel.Model.findOne({
            username: username,
            status: 2
        });

        if (user) {
            return await GroupMappingModel.findOneAndUpdate({
                user: user._id
            }, {
                $addToSet: {
                    groups: groupId
                },
                $set: {
                    user: user._id,
                    delete: false,
                    created_time: new Date()
                }
            }, {
                upsert: true
            })
        }
    },
    CheckUserInGroup: async (groupIds, userId) => {
        let data = await GroupMappingModel.findOne({
            user: userId,
            groups: {
                $in: groupIds
            }
        });
        if (data)
            return true
        else return false
    },
    GetGroupUserExit: async (userId) => {
        let data = await GroupMappingModel.findOne({
            user: userId
        });
        if (data)
            return data.groups
        else return []
    }
};