// models/permissionsModel
var mongoose = require('mongoose');
var Helper = require("../helper/helper")
var db = require("./db");
var nconf = require("nconf");
nconf.argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });
var limit = 25;
if (nconf.get('paging_option')) {
    var paging_option = nconf.get('paging_option');
    if (paging_option.limit) {
        limit = paging_option.limit
    }
}

var Schema = mongoose.Schema;
var ObjectId = mongoose.Schema.Types.ObjectId;

var userSchema = new Schema({
    username: String,
    connections: [{
        kind: String,
        item: { type: ObjectId, refPath: 'connections.kind' }
    }]
});

var groupSchema = new Schema(
    {
        name: String,
        connections: [{
            kind: String,
            item: { type: ObjectId, refPath: 'connections.kind' }
        }]
    }
);

var roleSchema = new Schema(
    {
        name: String,
        connections: [{
            kind: String,
            item: { type: ObjectId, refPath: 'connections.kind' }
        }]
    }
);

var permissionSchema = new Schema({
    alias: String,
    description: String
});

var User = mongoose.model('modelUser', userSchema, 'users');
var Group = mongoose.model('modelGroup', groupSchema, 'group_users');
var Role = mongoose.model('modelRole', roleSchema, 'roles');
var Permission = mongoose.model('modelPermission', permissionSchema, 'permissions');

module.exports = {
    getPermissions: function (user) {
        return User.findOne({ _id: user.id }).
            populate({
                path: 'connections.item',
                populate: {
                    path: 'connections.item',
                    populate: {
                        path: 'connections.item'
                    }
                }
            }).
            exec();
    },
   
}
