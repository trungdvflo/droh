import mongoose from 'mongoose';
import Connection from '../connection';
import Helper from '../util/helper';
import * as Utils from '../util/utils';
import { _ } from 'underscore';




const Schema = mongoose.Schema;

const profileSocialSchema = new Schema({
    _id: {
        type: Schema.Types.ObjectId
    },
    seq: {
        type: Number
    },
    code: {
        type: String,
        default: '1234'
    },
    first_name: {
        type: String,
        default: ""
    },
    last_name: {
        type: String,
        default: ""
    },
    username: {
        type: String,
        default: ""
    },
    avatar: {
        url: {
            type: String,
            default: ""
        }
    },
    following: [{
        type: Schema.Types.ObjectId
    }],
    type: {
        type: Number,
        enum: ['doctor', 'patient']
    },
    active: {
        type: Number,
        default: 1
    },
    keywords: {
        type: Array
    },
    removeDiacriticsArray: {
        type: Array
    },
    removeDiacriticsFirstname: {
        type: String
    },
    removeDiacriticsLastname: {
        type: String
    },
    deleted: {
        type: Number,
        default: 0
    },
    app_profile: {
        type: Schema.Types.ObjectId,
        required: true
    },
    facebook_token: String,
    google_token: String,
    token: String,
    is_login: Number,
    is_online: Number,
    created_time: {
        type: Date,
        default: Date.now,
        required: true
    },
    modified_time: {
        type: Date,
        default: Date.now,
        required: true
    },
    type: {
        type: Number
    }
}, { collection: "profile_social" })

profileSocialSchema.index({
    app_profile: 1
}, {
        unique: true
    })



profileSocialSchema.pre('save', function (next) {

    let self = this;
    if (self.first_name || self.last_name) {
        updateSearchName(self)

        next()
    } else
        next()


})

profileSocialSchema.pre('update', function (next) {
    let self = this;
    if (self.first_name || self.last_name) {
        updateSearchName(self)

        next()
    } else
        next()

})

profileSocialSchema.pre('findByIdAndUpdate', function (next) {

    let self = this;
    if (self.first_name || self.last_name) {
        updateSearchName(self)

        next()
    } else
        next()


})


function updateSearchName(self) {

    var first_name = self.first_name && self.first_name.toLowerCase() || '';
    var last_name = self.last_name && self.last_name.toLowerCase() || '';
    self.removeDiacriticsFirstname = Utils.removeDiacritics(first_name) || '';
    self.removeDiacriticsLastname = Utils.removeDiacritics(last_name) || '';

    console.log('??', first_name, last_name, self.removeDiacriticsFirstname, self.removeDiacriticsLastname)
    let removeDiacriticsArray = [...self.removeDiacriticsFirstname.split(' '), ...self.removeDiacriticsLastname.split(' ')];
    let keywords = [...first_name.split(' '), ...last_name.split(' ')];
    let keys = [];

    keys = [...revestTagname(keywords), ...revestTagname(removeDiacriticsArray)];

    self.keywords = _.uniq([...keywords, ...keys])
}


function revestTagname(params = []) {
    var length = params.length, i = 0, keys = [];
    if (!length) return keys;

    for (i; i < length; ++i) {

        const chars = params[i];
        var j = 0, lengthChar = chars.length, key = '';


        while (j < lengthChar) {
            if (j == 0)
                key = chars.charAt(j);
            else
                key += chars.charAt(j)
            keys.push(key);
            j++;
        };

        if (i == length - 1)
            return keys
    }

}





//const ProfileSocialModel = Connection.main.model("ProfileSocial",profileSocialSchema,"profiles_social");

const ProfileSocialModel = Connection.main.model("ProfileSocial", profileSocialSchema, "profiles_social");

export default {
    Model: ProfileSocialModel,
    GetList: async (condition, limit, skip, sort, options) => {
        const query = Helper.DefaultQuery(condition, limit, skip, sort, options);
        condition = query.condition;
        limit = query.limit;
        skip = query.skip;
        sort = query.sort;
        options = query.options;
        let fields = {
            seq: 0
        }
        if (options.fields) {
            fields = options.fields;
        }
        condition.active = 1;
        let owner = options && options.owner || null;
        let data = await ProfileSocialModel.aggregate({ $match: condition }).lookup({
            from: 'profiles_social',
            localField: 'following',
            foreignField: '_id',
            as: 'following'
        })
            .lookup({
                from: 'notifications',
                localField: 'notifications',
                foreignField: '_id',
                as: 'notifications'
            })
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .project(fields)
            .exec();

        if (owner && data.length) {
            let detail_owner = ProfileSocialModel.findById(owner);
            if (detail_owner && detail_owner.following.length) {
                data.forEach(function (element) {
                    if (detail_owner.following.indexOf(element._id) > -1) {
                        element.followed = 1;
                    }
                }, this);
            }
        }

        return data;

    },
    FindByID: async (id, options) => {
        try {
            let fields = { modified_time: 0 }
            if (options) {
                if (options.fields) {
                    fields = options.fields;
                }
            }
            let profiles = await ProfileSocialModel.aggregate()
                .match({ _id: mongoose.Types.ObjectId(id), active: 1 })
                .lookup({
                    from: 'profiles_social',
                    localField: 'following',
                    foreignField: '_id',
                    as: 'following'
                })
                .lookup({
                    from: 'notifications',
                    localField: 'notifications',
                    foreignField: '_id',
                    as: 'notifications'
                })
                .project(fields)
                .exec().catch((err) => {
                    Helper.ConsoleLog(err);
                });

            let result = {}
            if (profiles.length > 0) {
                result = profiles[0];
            }



            return result;



        } catch (ex) {
            Helper.ConsoleLog(ex);
        }
    },
    PushFollowing: async (id, pushinfo) => {
        return await ProfileSocialModel.update({ _id: id }, { $addToSet: pushinfo }).catch((ex) => {
            console.log(ex);
        });
    },
    FindByAppID: async (appId) => {
        try {
            let profiles = await ProfileSocialModel.aggregate()
                .match({ app_profile: mongoose.Types.ObjectId(appId) })
                .lookup({
                    from: 'profiles_social',
                    localField: 'following',
                    foreignField: '_id',
                    as: 'following'
                })
                .lookup({
                    from: 'notifications',
                    localField: 'notifications',
                    foreignField: '_id',
                    as: 'notifications'
                })
                .exec().catch((err) => {
                    Helper.ConsoleLog(err);
                });

            let result = {}
            if (profiles.length > 0) {
                result = profiles[0];
            }

            return result;
        } catch (ex) {
            Helper.ConsoleLog(ex);
        }
    },
    SuggestUser: async (condition, limit, skip, sort, options) => {
        const query = Helper.DefaultQuery(condition, limit, skip, sort, options);
        condition = query.condition;
        limit = query.limit;
        skip = query.skip;
        sort = query.sort;
        options = query.options;
        console.log("limit ,skip ", limit, skip);
        let data = await ProfileSocialModel.aggregate(
            [
                {
                    $match: condition
                }
            ])
            .sort(sort)
            //.skip(skip)
            .sample(limit)
            //.limit(limit)
            .exec();


        return data;
    }
}
