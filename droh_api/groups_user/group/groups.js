const mongoose = require('mongoose');
const Schema = mongoose.Schema;

async function createCode(self, next) {
    self.code = 'OH';
    var charSet = 'abcdefghijklmnopqrstuvwxyz1234567890'.toLocaleUpperCase();
    for (var i = 0; i < 6; i++)
        self.code += charSet.charAt(Math.floor(Math.random() * charSet.length));
    let check = await self.constructor.findOne({
        code: self.code
    });
    if (!check) {
        self.code;
        next()
    } else
        createCode(self);
}

var groups = new Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    code: {
        type: String,
        unique: true,
        uppercase: true,
        trim: true
    },
    created_time: {
        type: Date,
        default: Date.now
    },
    active: {
        type: Boolean,
        default: false
    },
    delete: {
        type: Boolean,
        default: false
    }
}, {
    versionKey: false,
    collection: 'open_user_groups'
});

groups.pre('save', function (next) {
    var self = this;
    if (self.isNew) {
        createCode(self, next);
    } else
        next()
});

const UserGroupModel = mongoose.model('open_user_groups', groups, 'open_user_groups');

module.exports = {
    Model: UserGroupModel,
    GetList: async (options={},limit=40, skip =0, sort={created_time:-1}) => {
        options['delete'] = false;
        let counts = await UserGroupModel.count(options);
        let data = await UserGroupModel.aggregate()
            .match(options)
            .sort(sort)
            .skip(skip)
            .limit(limit)
        return {
            totals: counts,
            result: data
        }
    }
};