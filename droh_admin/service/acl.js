// service/acl
var session = require('node-session');
var mongoose = require('mongoose');
var db = require("../models/db");

var Schema = mongoose.Schema;
var ObjectId = mongoose.Schema.Types.ObjectId;

session = new session({
    secret: 'Q3UBzdH9GEfiRCTKbi5MTPyChpzXLsTD'
});

var userSchema = new Schema({
    username: String,
    connections: [{
        kind: String,
        item: {
            type: ObjectId,
            refPath: 'connections.kind'
        }
    }]
});

var groupSchema = new Schema({
    name: String,
    connections: [{
        kind: String,
        item: {
            type: ObjectId,
            refPath: 'connections.kind'
        }
    }]
});

var roleSchema = new Schema({
    name: String,
    description: String,
    type: Number,
    status: Number,
    deleted: Number,
    connections: [{
        kind: String,
        item: {
            type: ObjectId,
            refPath: 'connections.kind'
        }
    }],
    created_time: Date,
    modified_time: Date
});

var permissionSchema = new Schema({
    alias: String,
    name: String,
    route: String,
    method: String,
    description: String
});

var User = mongoose.model('modelUser', userSchema, 'users');
var Group = mongoose.model('modelGroup', groupSchema, 'group_users');
var Role = mongoose.model('modelRole', roleSchema, 'roles');
var Permission = mongoose.model('modelPermission', permissionSchema, 'permissions');

module.exports = {
    getPermissions: function (user, callback) {
        var query = this.getPermissionByUser({
            id: user.id
        });
        query.then(function (result) {
            var permissions = result.connections[0].item.connections[0].item.connections;
            callback(permissions);
        });
    },
    roleAttachPermissions: function (role, permissions) {
        role.connections = [];
        for (var i = 0; i < permissions.length; i++) {
            var item = {
                kind: "modelPermission",
                item: permissions[i]
            }
            role.connections.push(item);
        }
        return role;
    },
    hasPermission: function (permission, user, successCallback, failCallback) {
        if (permission == '') {
            failCallback();
            return;
        }
        this.getPermissionByUser({
            id: user.id
        }, function (permissions) {
            var have = false;
            for (var i = 0; i < permissions.length; i++) {
                if (permissions[i] == permission) {
                    have = true;
                    break;
                }
            }
            return have ? successCallback() : failCallback();
        })
    },
    getRouteAlias: function (url) {
        return 'admin.edit';
    },
    setPermissionByUserSession: function (user, req, res, value) {
        session.startSession(req, res, function () {});
        req.session.put('user_' + user.id, value);
    },
    getPermissionByUserSession: function (user, req, res) {
        session.startSession(req, res, function () {});
        var permissions = req.session.get('user_' + user.id);
        return (permissions == undefined) ? [] : permissions;
    },
    checkPermissionByUserSession: function (user, req, res, callback) {
        session.startSession(req, res, function () {});
        var permissions = req.session.get('user_' + user.id);
        return (typeof permissions == 'undefined') ? [] : permissions;
    },
    getPermissionByUser: function (user, callback) {
        //this.getPermissionByGroupname(user, callback);
        return User.findOne({
            _id: user.id,
            deleted: {
                $ne: 1
            }
        }).select('connections.item').exec(function (err, item) {
            Group.findOne({
                _id: item.connections[0].item,
                deleted: {
                    $ne: 1
                }
            }).select('connections.item').exec(function (err, item) {
                var roles = item.connections.map(function (obj) {
                    return obj.item;
                })
                Role.find({
                    _id: {
                        $in: roles
                    },
                    deleted: {
                        $ne: 1
                    }
                }).select('connections.item').exec(function (err, items) {
                    var permissions = [];
                    for (var i = 0; i < items.length; i++) {
                        items[i].connections.map(function (permission) {
                            var item = permission.item.toString();
                            if (permissions.indexOf(item) == -1)
                                permissions.push(item);
                        });
                    }
                    //console.log('ROLE==================', items)
                    Permission.find({
                        _id: {
                            $in: permissions
                        },
                        deleted: {
                            $ne: 1
                        }
                    }).exec(function (err, items) {
                        //console.log('PERMISSION==================', items)
                        var arr = [];
                        for (var i = 0; i < items.length; i++) {
                            if (typeof items[i].alias != 'undefined')
                                arr.push(items[i].alias)
                            // if( items[i].alias == 'acl.get-permissions-by-user')
                            //     console.log('Have alias==================', items[i])
                        }
                        callback(arr)
                        // console.log('permissions length==================', arr.length)
                    });
                });

            })
        })
    },
    getPermissionItemsByUser: function (user, req, res, callback) {
        /* 
            // use this to save permissions in session
            var me = this;
            var permissions = this.getPermissionByUserSession(user, req, res, callback);
            if(permissions.length)
                return callback(permissions);
        */
        return User.findOne({
            _id: user.id,
            deleted: {
                $ne: 1
            }
        }).select('connections.item').exec(function (err, item) {
            Group.findOne({
                _id: item.connections[0].item,
                deleted: {
                    $ne: 1
                }
            }).select('connections.item').exec(function (err, item) {
                var roles = item.connections.map(function (obj) {
                    return obj.item;
                })
                Role.find({
                    _id: {
                        $in: roles
                    },
                    deleted: {
                        $ne: 1
                    }
                }).select('connections.item').exec(function (err, items) {
                    var permissions = [];
                    for (var i = 0; i < items.length; i++) {
                        items[i].connections.map(function (permission) {
                            var item = permission.item.toString();
                            if (permissions.indexOf(item) == -1)
                                permissions.push(item);
                        });
                    }
                    Permission.find({
                        _id: {
                            $in: permissions
                        },
                        deleted: {
                            $ne: 1
                        }
                    }).exec(function (err, items) {
                        var arr = [];
                        for (var i = 0; i < items.length; i++) {
                            if (typeof items[i].alias != 'undefined')
                                arr.push(items[i]);
                        }
                        callback(arr);
                    });
                });
            })
        })
    },
    getAllPermissions: function (callback) {
        Permission.find({
            deleted: {
                $ne: 1
            }
        }, function (result) {
            callback(result);
        })
    },
    getPermissionByRole: function (role, callback) {
        return Role.findOne({
            _id: role.id
        }).
        populate({
            path: 'connections.item'
        }).exec(function (err, result) {
            if (result)
                callback(result.connections);
        });
    },
    attachPermissionToRole: function (role, permission, callback) {
        var item = {
            kind: "modelPermission",
            item: permission
        };
        return db.updateAttr(Role, {
            _id: role
        }, {
            $push: {
                connections: item
            }
        }, function (result) {
            callback(result)
        });
    },
    detachPermissionFromRole: function (role, permission, callback) {
        var item = {
            kind: "modelPermission",
            item: permission
        };
        return db.updateAttr(Role, {
            _id: role
        }, {
            $pull: {
                connections: item
            }
        }, function (result) {
            callback(result)
        });
    }
}