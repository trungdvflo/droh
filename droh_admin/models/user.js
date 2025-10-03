/**
 * Created by Admin on 3/14/2017.
 */
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var nconf = require('nconf');
var request = require('request');
var db = require('./db');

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

var logModel = {
    funcName: "",
    fileName: "user",
    type: "model"
}
var logObj = "Speciality";
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var doctorProfileSchema = new Schema({
    doctor_title: String,
    specialities: [{
        type: Schema.Types.ObjectId,
        ref: "Speciality"
    }],
    graduation_year: Number,
    diploma_img: [{
        type: Schema.Types.ObjectId,
        ref: "Image"
    }],
    practice_certificate: {
        type: String,
        default: ""
    }
}, { _id: false, versionKey: false });
var userSchema = new Schema({
    username: {
        type: String,
        required: true,
        index: true,
        unique: true
    },
    password: {
        type: String
    },
    first_name: {
        type: String
    },
    last_name: {
        type: String,
    },
    email: {
        type: String
        // Regex email
    },
    birthday: {
        type: Date
    },
    sex: {
        type: Number
    },
    address: String,
    ward: new Schema({
        ward_id: Number,
        district_id: Number,
        auto_suggest_code: String,
        vi_name: String,
        en_name: String
    }),
    province: new Schema({
        province_id: Number,
        vi_name: String,
        en_name: String,
        code: Number
    }),
    district: new Schema({
        district_id: Number,
        province_id: Number,
        vi_name: String,
        en_name: String
    }),
    type: {
        type: Number
    },
    created_time: {
        type: Date
    },
    modified_time: {
        type: Date
    },
    created_by_id: String,
    /* specialities :[ {
         type : Schema.Types.ObjectId,
         ref : "Speciality"
     }],*/
    department: {
        type: Schema.Types.ObjectId,
        ref: "Department"
    },
    avatar: {
        type: Schema.Types.ObjectId,
        ref: "Image"
    },
    status: {
        type: Number
    },
    doctor_profile: doctorProfileSchema,
    access_by: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    rate: Number,
    likes: Number,
    group: {
        type: Schema.Types.ObjectId,
        ref: "GroupUser"
    },
    device_id: {
        type: String
    },
    his_info: [new Schema({
        his_id: String,
        name: String,
        identify_id: String,
        birthday: String,
        phone: String,
        modified_time: {
            type: Date,
            default: Helper.GetCurrentDate()
        }
    })],
    priority: {
        type: Number,
        default: 1
    },
    deleted: {
        type: Number,
        default: 0
    },
    token: {
        type: String,
        default: ""
    },
    secret: {
        type: String,
        default: ""
    },
    connections: [{
        kind: String,
        item: { type: Schema.Types.ObjectId, refPath: 'connections.kind' }
    }],
    seq: { type: Number, default: 0 },
    fake: Boolean
}, { versionKey: false })

userSchema.pre('save', function (next) {
    //console.log("pre save")
    var self = this;
    if (self && self.isNew) {
        self.wasNew = self.isNew;
    }

    if (self && self.group) {
        var connections = {
            item: self.group,
            kind: "modelGroup"
        }
        self.connections = connections
        // console.log("self.connections",self.connections);
    }
    next()
})

userSchema.pre('update', function (next) {
    next()
})



userSchema.post('findOneAndUpdate', function (doc) {
    console.log('has been saved');
    console.log('doc ==>', doc.token);
    //if(!doc.wasNew){
    var body = {
        one_health_msg: {}
    }

    var headers = {
        oh_token: doc.token
    }

    var url = nconf.get("social_url") || "http://dev-mobile.onehealth.vn:8000"
    url += "/api/profile/update";
    request({
        method: "PUT",
        url: url,
        headers: headers,
        body: body,
        json: true
    }, function (err, response, body) {
        console.log("error ------------> :", err, response, body)
        if (err) {
            Helper.ConsoleLog(err);
            logger.error(err, logObj);
            return;
        }



        if (response && response.statusCode && response.statusCode == 200) {
            if (body.result == "true") {
                Helper.ConsoleLog("Update Social Success!!!");
                logger.info("Update Social Success!!!");
            } else {
                Helper.ConsoleLog("Update Social Fail!!!");
                logger.info("Update Social Fail!!!");
            }
        } else {
            Helper.ConsoleLog("Update Social Fail!!!");
            logger.info("Update Social Fail!!!");
        }


    })

    //next();
    // }
});

// Map to model
//var UserModelDB = mongoose.model("User",userSchema);
try {
    var UserModelDB = require('../schema')['user']
} catch (ex) {
    console.log(ex);
}
// import other model
var Speciality = require('./speciality');
var Image = require('./image');
var Department = require('./department');
var GroupModel = require('./group_user');
//module.exports = User
//module.exports.getUser = function (callback) {
//  User.find({},callback);
//}
var nconf = require('nconf');
// load config
nconf.argv()
    .env()
    .file({ file: appRoot + '/config/config.json' });

var imageConf = nconf.get('image');
var separateFolder = "\\";
if (nconf.get('separateFolder')) {
    separateFolder = nconf.get('separateFolder')
}
var url = "localhost/";
var physical_path = "C:" + separateFolder + "inetpub" + separateFolder + "wwwroot" + separateFolder;

if (imageConf) {
    if (imageConf.url) {
        url = imageConf.url;
    }

    if (imageConf.physical_path) {
        physical_path = imageConf.physical_path
    }
}

var User = {
    Model: UserModelDB,
    GetAlL: function (callback, options) {
        try {
            logModel.funcName = "getAll";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call get all!!!", logObj);
            var offset = 0;
            var pagging = false;
            var type = null;
            var showStatusDelete = false
            if (options) {
                if (options.page && options.page > 1) {
                    var offset = (options.page - 1) * limit;
                    pagging = true
                }

                if (options.user_type) {
                    switch (options.user_type.toString().toLowerCase()) {
                        case "doctor":
                            type = 2;
                            break;
                        case "patient":
                            type = 3;
                            break;
                        case "admin":
                            type = 1;
                            break;
                        case "staff":
                            type = 4;
                            break;
                    }
                }

                if (options.showStausDelete) {
                    showStatusDelete = true;
                }
            }
            var query = null
            var conditionQuery = {}
            if (!showStatusDelete) {
                conditionQuery.deleted = { $ne: 1 }
            }
            if (type) {
                conditionQuery.type = type
                if (type == 1) {
                    conditionQuery.root = { $ne: 1 }
                }
                query = UserModelDB.find(conditionQuery);
            } else {
                query = UserModelDB.find(conditionQuery);
            }
            query.limit(limit)
            if (pagging) {
                query.skip(offset);
            }
            query.sort({ priority: -1, likes: -1 })
            query.populate([
                { path: "doctor_profile.specialities", select: ["name"] },
                { path: "avatar", select: ["url"] },
                { path: "department", select: ["name"] },
                { path: "doctor_profile.diploma_img", select: ["url"] },
                { path: "access_by" },
                { path: "group", select: ["name"] }
            ])
            if (!options || !options.showPassword) {
                query.select('-password');
            }

            query.exec(function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("getAll", err, "Model - User", false);
                    callback(err, null);
                    return;
                }

                for (var i = 0; i < result.length; i++) {
                    if (result[i].avatar) {
                        if (result[i].avatar.url.indexOf(url) == -1) {
                            result[i].avatar.url = url + result[i].avatar.url;
                        }
                        result[i].avatar.physical_path = physical_path + result[i].avatar.physical_path;
                    }
                }

                callback(null, result);
            });
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }

    },
    GetList: function (callback, options) {
        try {
            logModel.funcName = "getAll";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call get all!!!", logObj);
            var offset = 0;
            var pagging = false;
            var type = null;
            var sort = {};
            var limitFeild = 100;
            var showStatusDelete = false
            // var showALl = false;
            var isSort = false;
            var conditionSearch = {}
            var fields = {
                "password": 0
            }
            var conditionQuery = {};
            var queryAfterJoin = {};
            
            if (options) {
                if (options.page && options.page > 1) {
                    offset = (options.page - 1) * limit;
                    pagging = true
                }

                if (options.user_type) {
                    switch (options.user_type.toString().toLowerCase()) {
                        case "doctor":
                            type = 2;
                            break;
                        case "patient":
                            type = 3;
                            break;
                        case "admin":
                            type = 1;
                            break;
                        case "staff":
                            type = 4;
                            break;
                        case "shipper":
                            type = 5;
                            break;
                    }

                    options.type = type;
                }

                if (options.type) {
                    conditionQuery["type"] = parseInt(options.type);
                }

                if (options.staff_type) {
                    conditionQuery["staff_type"] = options.staff_type;
                }

                if (options.status) {
                    conditionQuery["status"] = parseInt(options.status)
                }

                if (options.schedule_status) {
                    queryAfterJoin["schedule.status"] = parseInt(options.schedule_status);
                }


                if (options.showStausDelete) {
                    showStatusDelete = true;
                }

                if (options.sort_field) {
                    isSort = true;
                    if (options.sort_mode || options.sort_mode == "desc") {
                        sort[options.sort_field] = 1
                    } else {
                        sort[options.sort_field] = -1
                    }
                }

                if (options.from) {
                    var dateStart = new Date(options.from)
                    dateStart.setHours(0, 0, 0);
                    conditionQuery["created_time"] = { $gte: dateStart }
                }

                if (options.searchText) {
                    conditionQuery["$text"] = { $search: options.searchText }
                }

                if (options.to) {
                    var dateEnd = new Date(options.to)
                    dateEnd.setHours(23, 59, 59);
                    if (conditionQuery["created_time"]) {
                        conditionQuery["$and"] = [
                            {
                                created_time: { $lte: dateEnd }
                            },
                            {
                                created_time: conditionQuery["created_time"]
                            }
                        ]

                        delete conditionQuery["created_time"];
                    }

                }

                if (options.search && options.search != "") {
                    conditionQuery["$text"] = { $search: options.search };
                    offset = 0;
                }

                if (options.group) {
                    conditionQuery["group"] = mongoose.Types.ObjectId(options.group);
                }

                if (options.groups && options.groups.length != 0) {
                    let searchGroups = [];
                    options.groups.forEach(item => {
                        searchGroups.push(mongoose.Types.ObjectId(item));
                    });
                    conditionQuery["group"] = { $in : searchGroups };
                }
            }
            if (!showStatusDelete) {
                conditionQuery.deleted = { $ne: 1 }
            }

            if (!isSort) {
                sort = { created_time: -1 }
            }

            if (options.show_all) {
                limitFeild = 1000;
                offset = 0;
            } else {
                limitFeild = limit;
            }

            if (showStatusDelete) {
                delete conditionQuery.deleted;
            }

            Helper.ConsoleLog(conditionQuery);
            
            var filters = [
                {
                    $match: conditionQuery
                }
            ];

            if (options && parseInt(options.type) == 2) {
                filters = filters.concat([
                    {
                        $lookup:
                            {
                                from: "specialities",
                                localField: "doctor_profile.specialities",
                                foreignField: "_id",
                                as: "doctor_profile.specialities"
                            }
                    },
                    {
                        $lookup:
                            {
                                from: "schedule",
                                localField: "_id",
                                foreignField: "doctor",
                                as: "schedule"
                            }
                    },
                    {
                        $unwind: { path: "$schedule", preserveNullAndEmptyArrays: true }
                    },
                    {
                        $lookup:
                            {
                                from: "locus_team",
                                localField: "_id",
                                foreignField: "shipper_info.team",
                                as: "team"
                            }
                    },
                    {
                        $unwind: { path: "$team", preserveNullAndEmptyArrays: true }
                    },
                    {
                        $match: queryAfterJoin
                    }
                ])
            };
            if (options && options.staff_type == "SHIPPER") {
                filters = filters.concat([
                    {
                        $lookup:
                            {
                                from: "locus_team",
                                localField: "shipper_info.team",
                                foreignField: "_id",
                                as: "team"
                            }
                    },
                    {
                        $unwind: { path: "$team", preserveNullAndEmptyArrays: true }
                    }
                ])
            }
            console.log("FRILTERRR =========================");
            console.log(JSON.stringify(filters));

            var paging = [];

            if (sort) {
                paging.push( { $sort: sort });
            }

            if (offset) {
                paging.push({ $skip: offset });
            }

            if (limitFeild) {
                paging.push({ $limit: limitFeild})
            }
            
            paging.push(
                { $project: fields },
                { $lookup: { from: "group_users", localField: "group", foreignField: "_id", as: "group" } },
                { $unwind: { path: "$group", preserveNullAndEmptyArrays: true } },
                { $lookup: { from: "images", localField: "avatar", foreignField: "_id", as: "avatar" } },
                { $unwind: { path: "$avatar", preserveNullAndEmptyArrays: true } }
            )

            var filters = filters.concat(paging);

            console.log('filter query list user', filters)

            UserModelDB.aggregate(filters, function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("getAll", err, "Model - User", false);
                    callback(err, null);
                    return;
                }

                for (var i = 0; i < result.length; i++) {
                    if (result[i].avatar) {
                        if (result[i].avatar.url.indexOf(url) == -1) {
                            result[i].avatar.url = url + result[i].avatar.url;
                        }
                        result[i].avatar.physical_path = physical_path + result[i].avatar.physical_path;
                    }
                }

                callback(null, result);
            })

        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }

    },
    GetOneByID: function (id, callback, options) {
        console.log('GetOneByID init-------------------------');
        try {
            // logModel.funcName = "getOneByID";
            // logObj = Helper.NewObjLogType(logModel);
            // logger.info("call getOneByID!!!", logObj);

            var query = UserModelDB.find({ _id: id }).populate([
                { path: "doctor_profile.specialities", select: ["name"] },
                { path: "group", select: ["name"] },
                { path: "avatar", select: ["url"] },
                { path: "department", select: ["name"] },
                { path: "doctor_profile.diploma_img", select: ["url"] },
                { path: "access_by" },
                { path: "doctor_profile.practice_certificate_img" , select : ["url"]}
            ])

            if (!options || !options.showPassword) {
                query.select('-password');
            }
            query.exec(function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("getOneByID", err, "Model - User", false);
                    Helper.ConsoleLog(err);
                    console.log('GetOneByID failed-------------------------');
                    callback(err, null);
                    return;
                }

                for (var i = 0; i < result.length; i++) {
                    if (result[i].avatar) {
                        if (result[i].avatar.url.indexOf(url) == -1) {
                            result[i].avatar.url = url + result[i].avatar.url;
                        }
                        result[i].avatar.physical_path = physical_path + result[i].avatar.physical_path;
                    }

                    if (result[i].doctor_profile && result[i].doctor_profile.diploma_img) {
                        for (j = 0; j < result[i].doctor_profile.diploma_img.length; j++) {
                            if (result[i].doctor_profile.diploma_img[j].url.indexOf(url) == -1) {
                                result[i].doctor_profile.diploma_img[j].url = url + result[i].doctor_profile.diploma_img[j].url
                            }
                        }
                    }
                }

                if (result.length > 0  ){
                    if (result[0].doctor_profile && result[0].doctor_profile.practice_certificate_img  && result[0].doctor_profile.practice_certificate_img.url && result[0].doctor_profile.practice_certificate_img.url.indexOf(url) == -1)
                    result[0].doctor_profile.practice_certificate_img.url = url + result[0].doctor_profile.practice_certificate_img.url
                }

                console.log('GetOneByID succecss-------------------------');
                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            console.log('GetOneByID get fail-------------------------');
        }

    },
    GetByUsernameAndPassword: function (username, password, callback, options) {
        try {
            logModel.funcName = "getByUsernameAndPassword";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call getByUsernameAndPassword!!!", logObj);

            var query = UserModelDB.find({ username: username, password: password, deleted: { $ne: 1 } }).populate([
                { path: "specialities", select: ["name"] },
                { path: "avatar", select: ["url"] },
                { path: "department", select: ["name"] },
                { path: "doctor_profile.diploma_img", select: ["url"] },
                { path: "doctor_profile.specialities", select: ["name"] },
                { path: "access_by" },
                { path: "group" }
            ])
            if (!options || !options.showPassword) {
                query.select('-password');
            }
            query.exec(function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("getByUsernameAndPassword", err, "Model - User", false);
                    callback(err, null);
                    return;
                }

                for (var i = 0; i < result.length; i++) {
                    if (result[i].avatar) {
                        if (result[i].avatar.url.indexOf(url) == -1) {
                            result[i].avatar.url = url + result[i].avatar.url;
                        }
                        result[i].avatar.physical_path = physical_path + result[i].avatar.physical_path;
                    }
                }
                callback(err, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }

    },
    CheckExistUserByUsername: async function (username, callback, options) {
        try {
            // logModel.funcName = "CheckExistUserByUsername";
            // logObj = Helper.NewObjLogType(logModel);
            // logger.info("call CheckExistUserByUsername!!!", logObj);
            let criteria = { username: username };
            let checkFirstUsername = UserModelDB.count(criteria);
            
            if (!checkFirstUsername) { criteria = { username2: username }; }
            // Helper.ConsoleLog(username);
            var query = UserModelDB.find(criteria).populate([
                { path: "specialities", select: ["name"] },
                { path: "avatar", select: ["url"] },
                { path: "department", select: ["name"] },
                { path: "doctor_profile.diploma_img", select: ["url"] },
                { path: "doctor_profile.specialities", select: ["name"] },
                { path: "access_by" },
                { path: "group" }
            ])
            if (!options || !options.showPassword) {
                query.select('-password');
            }
            query.exec(function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("CheckExistUserByUsername", err, "Model - User", false);
                    callback(err, null);
                    return;
                }

                for (var i = 0; i < result.length; i++) {
                    if (result[i].avatar) {
                        if (result[i].avatar.url.indexOf(url) == -1) {
                            result[i].avatar.url = url + result[i].avatar.url;
                        }

                        result[i].avatar.physical_path = physical_path + result[i].avatar.physical_path;
                    }
                }
                callback(null, result)
            });
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }

    },
    Create: function (user, callback) {
        try {
            logModel.funcName = "create";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call create!!!", logObj);
            var currnentDate = Helper.GetCurrentDate();
            user.created_time = currnentDate;
            user.modified_time = currnentDate
            UserModelDB.findOne({}, {}, { sort: { 'created_time': -1 } }, (err, lastItem) => {
                user.seq = lastItem.seq + 1
                UserModelDB.create(user, (err, result) => {
                    if (err) {
                        logger.error(err, logObj);
                        Helper.HandleError("create", err, "Model - User", false);
                        callback(err, null);
                        return;
                    }
                    callback(null, result);
                })
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    UpdateByID: function (id, user, callback) {
        try {
            logModel.funcName = "updateByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call updateByID!!!", logObj);
            var modified_time = Helper.GetCurrentDate();
            user.modified_time = modified_time;
            delete user._id;
            delete user.id;
            delete user.username;
            Helper.ConsoleLog(user);
            UserModelDB.update({ _id: id, root: { $ne: 1 } }, { $set: user }, function (err, result) {
                if (err) {
                    Helper.HandleError("updateByID", err, "Model - User", false);
                    logger.error(err, logObj);
                    callback(err, null);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    FindOneAndUpdate: function (id, user, callback) {
        try {
            logModel.funcName = "updateByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call updateByID!!!", logObj);
            var modified_time = Helper.GetCurrentDate();
            user.modified_time = modified_time;
            delete user._id;
            delete user.id;
            delete user.username;
            if (user.status && user.status == 3) {
                user.device_id = "";
            }
            Helper.ConsoleLog(user);
            UserModelDB.findOneAndUpdate({ _id: id, root: { $ne: 1 } }, { $set: user }, { new: true }).populate([
                { path: "doctor_profile.specialities", select: ["name"] },
                { path: "avatar", select: ["url"] },
                { path: "department", select: ["name"] },
                { path: "doctor_profile.diploma_img", select: ["url"] },
                { path: "access_by" }
            ]).exec(function (err, result) {
                if (err) {
                    Helper.HandleError("updateByID", err, "Model - User", false);
                    logger.error(err, logObj);
                    callback(err, null);
                    return;
                }


                if (result.avatar) {
                    if (result.avatar.url.indexOf(url) == -1) {
                        result.avatar.url = url + result.avatar.url;
                    }
                    result.avatar.physical_path = physical_path + result.avatar.physical_path;
                }

                if (result.doctor_profile && result.doctor_profile.diploma_img) {
                    for (j = 0; j < result.doctor_profile.diploma_img.length; j++) {
                        if (result.doctor_profile.diploma_img[j].url.indexOf(url) == -1) {
                            result.doctor_profile.diploma_img[j].url = url + result.doctor_profile.diploma_img[j].url
                        }
                    }
                }


                Helper.ConsoleLog(result);
                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    DeleteByID: function (id, callback) {
        try {
            logModel.funcName = "deleteByID";
            logObj = Helper.NewObjLogType(logModel);
            logger.info("call deleteByID!!!", logObj);

            UserModelDB.remove({ _id: id }, function (err, result) {
                if (err) {
                    Helper.HandleError("deleteByID", err, "Model - User", false);
                    logger.error(err, logObj);
                    callback(err, null);
                    return;
                }

                callback(null, result)
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    CreateUserNoPassword: function (username, callback) {
        logModel.funcName = "createUserNoPassword";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call createUserNoPassword!!!", logObj);
        try {
            var currentDate = Helper.GetCurrentDate();
            var user = {
                username: username,
                created_time: currentDate,
                modified_time: currentDate
            }
            UserModelDB.create(user, function (err, result) {
                if (err) {
                    Helper.HandleError("createUserNoPassword", err, "Model - User", false);
                    logger.error(err, logObj);
                    callback(err, null);
                    return;
                }

                callback(null, result);
            });
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    CreatePasswordByID: function (id, password, callback) {
        logModel.funcName = "CreatePasswordByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CreatePasswordByID!!!", logObj);
        try {
            UserModelDB.update({ _id: id }, { password: password }, function (err, resutl) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("CreatePasswordByID", err, "Model - User", false);
                    callback(err, null);
                    return;
                }

                callback(null, resutl);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    ChangePasswordByID: function (id, oldPas, newPas, callback) {
        logModel.funcName = "ChangePasswordByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ChangePasswordByID!!!", logObj);
        try {
            UserModelDB.update({ _id: id, password: oldPas }, { password: newPas }, function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("ChangePasswordByID", err, "Model - User", false);
                    callback(err, null);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    FindDoctorBySpeciality: function (specialityID, callback) {
        logModel.funcName = "FindDoctorBySpeciality";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindDoctorBySpeciality!!!", logObj);
        try {
            var id = mongoose.Types.ObjectId(specialityID);
            Helper.ConsoleLog(id);
            var query = UserModelDB.find({ "doctor_profile.specialities": id, type: 2, status: 2 })
            query.sort({ priority: -1, likes: -1 })
            query.populate([
                { path: "doctor_profile.specialities", select: ["name"] },
                { path: "avatar", select: ["url"] },
                { path: "department", select: ["name"] },
                { path: "doctor_profile.diploma_img", select: ["url"] },
                { path: "access_by" }
            ])
            query.exec(function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("ChangePasswordByID", err, "Model - User", false);
                    callback(err, null);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    GetAllDoctor: function (callback, options) {
        logModel.funcName = "GetAllDoctor";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAllDoctor!!!", logObj);
        try {
            var offset = 0;
            if (options) {
                if (options.page && options.page > 1) {
                    offset = (options.page - 1) * limit;
                }
            }

            var condition = { type: 2, status: 2 }
            if (options.speciality) {
                condition = {
                    type: 2,
                    status: 2,
                    'doctor_profile.specialities': options.speciality
                }
            }

            var query = UserModelDB.find(condition)
            if (options && !options.show_all) {
                query.limit(limit).skip(offset)
            }

            query.sort({ priority: -1, likes: -1 })

            query.populate([
                { path: "doctor_profile.specialities", select: ["name"] },
                { path: "avatar", select: ["url"] },
                { path: "department", select: ["name"] },
                { path: "doctor_profile.diploma_img", select: ["url"] },
                { path: "access_by", select: ["first_name", "last_name", "username"] }
            ])
            if (!options || !options.showPassword) {
                query.select('-password');
            }

            query.exec(function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("GetAllDoctor", err, "Model - User", false);
                    callback(err, null);
                    return;
                }


                for (var i = 0; i < result.length; i++) {
                    if (result[i].avatar) {
                        if (result[i].avatar.url.indexOf(url) == -1) {
                            result[i].avatar.url = url + result[i].avatar.url;
                        }
                        Helper.ConsoleLog(result[i].avatar.url)
                        result[i].avatar.physical_path = physical_path + result[i].avatar.physical_path;
                    }
                }

                callback(null, result);
            });
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    GetAllByCondition: function (condition, callback, options) {
        logModel.funcName = "GetAllDoctor";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetAllDoctor!!!", logObj);
        try {
            if (condition.type == 1) {
                condition.root = { $ne: 1 }
            }
            condition.deleted = { $ne: 1 } //  deleted
            var offset = 0;
            var pagging = false;
            if (options) {
                if (options.page && options.page > 1) {
                    var offset = (options.page - 1) * limit;
                    pagging = true
                }
            }
            var query = UserModelDB.find(condition)
            query.limit(limit)

            if (pagging) {
                query.skip(offset);
            }
            query.sort({ created_time: -1 })

            query.populate([
                { path: "doctor_profile.specialities", select: ["name"] },
                { path: "avatar", select: ["url"] },
                { path: "department", select: ["name"] },
                { path: "doctor_profile.diploma_img", select: ["url"] },
                { path: "access_by" },
                { path: "group", select: ["name"] }
            ])

            if (!options || !options.showPassword) {
                query.select('-password');
            }

            query.exec(function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("GetAllDoctor", err, "Model - User", false);
                    callback(err, null);
                    return;
                }


                for (var i = 0; i < result.length; i++) {
                    if (result[i].avatar) {
                        if (result[i].avatar.url.indexOf(url) == -1) {
                            result[i].avatar.url = url + result[i].avatar.url;
                        }
                        Helper.ConsoleLog(result[i].avatar.url)
                        result[i].avatar.physical_path = physical_path + result[i].avatar.physical_path;
                    }
                }

                callback(null, result);
            });
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    FindOneBylistUsername: function (listUsername, callback) {
        logModel.funcName = "FindOneByUsername";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByUsername!!!", logObj);
        try {
            UserModelDB.find({ username: { $in: listUsername }, root: { $ne: 1 } }, function (err, result) {
                if (err) {
                    callback(err, null);
                    logger.error(err, logObj);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    GetPageCountByOption: function (condition, callback) {
        logModel.funcName = "GetPageCountByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageCountByOption!!!", logObj);
        try {
            Helper.ConsoleLog(condition);
            condition.root = { $ne: 1 };
            var query = UserModelDB.find(condition).count(function (err, count) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }
                var pageCount = Math.ceil(count / limit)
                var result = {
                    total: count,
                    pages: pageCount,
                    page_size: limit
                }
                callback(null, result)
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
     GetPageCountByOptionV2: function (callback, options) {
        logModel.funcName = "GetPageCountByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetPageCountByOption!!!", logObj);
        try {
            var type = null;
            var showStatusDelete = false
            var conditionSearch = {}

            var conditionQuery = {}
            if (options) {
                if (options.user_type) {
                    switch (options.user_type.toString().toLowerCase()) {
                        case "doctor":
                            type = 2;
                            break;
                        case "patient":
                            type = 3;
                            break;
                        case "admin":
                            type = 1;
                            break;
                        case "staff":
                            type = 4;
                            break;
                    }
                }

                if (options.type) {
                    conditionQuery["type"] = parseInt(options.type);
                }

                if (options.status) {
                    conditionQuery["status"] = parseInt(options.status)
                }

                if (options.schedule_status) {
                    conditionQuery["schedule.status"] = parseInt(options.schedule_status);
                }


                if (options.showStausDelete) {
                    showStatusDelete = true;
                }


                if (options.search && options.search != "") {
                    conditionQuery["$text"] = {
                        $search: "\"" + options.search + "\"",
                        $caseSensitive: true,
                        $diacriticSensitive: true
                    }
                }

                if (options.from) {
                    var dateStart = new Date(options.from)
                    dateStart.setHours(0, 0, 0);
                    conditionQuery["created_time"] = { $gte: dateStart }
                }

                if (options.to) {
                    var dateEnd = new Date(options.to)
                    dateEnd.setHours(23, 59, 59);
                    if (conditionQuery["created_time"]) {
                        conditionQuery["$and"] = [
                            {
                                created_time: { $lte: dateEnd }
                            },
                            {
                                created_time: conditionQuery["created_time"]
                            }
                        ]

                        delete conditionQuery["created_time"]
                    }

                }
            }
            if (!showStatusDelete) {
                conditionQuery.deleted = { $ne: 1 }
            }


            if (showStatusDelete) {
                delete conditionQuery.deleted;
            }
            UserModelDB.aggregate([
                {
                    $match: conditionQuery
                },
                {
                    $lookup:
                        {
                            from: "specialities",
                            localField: "doctor_profile.specialities",
                            foreignField: "_id",
                            as: "doctor_profile.specialities"
                        }
                },
                {
                    $lookup:
                        {
                            from: "group_users",
                            localField: "group",
                            foreignField: "_id",
                            as: "group"
                        }
                },
                {
                    $unwind: { path: "$group", preserveNullAndEmptyArrays: true }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "avatar",
                            foreignField: "_id",
                            as: "avatar"
                        }
                },
                {
                    $unwind: { path: "$avatar", preserveNullAndEmptyArrays: true }
                },
                {
                    $lookup:
                        {
                            from: "schedule",
                            localField: "_id",
                            foreignField: "doctor",
                            as: "schedule"
                        }
                },
                {
                    $unwind: { path: "$schedule", preserveNullAndEmptyArrays: true }
                },
                {
                    $match: conditionQuery
                },
                {
                    $group: {
                        _id: null,
                        count: { $sum: 1 }
                    }
                },
                {
                    $project: {
                        _id: 0
                    }
                }

            ], function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }

                var count = 0;
                if (result.length > 0) {
                    count = result[0].count;
                }
                var pageCount = Math.ceil(count / limit)
                var endResult = {
                    total: count,
                    pages: pageCount,
                    page_size: limit
                }
                callback(null, endResult)
            })
        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    UpdateByOption: function (condition, updateQuery, callback) {
        logModel.funcName = "UpdateByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateByOption!!!", logObj);
        try {
            var query = UserModelDB.update(condition, updateQuery, function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex)
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    GetListDoctorOnline: function (list, callback) {
        logModel.funcName = "GetListDoctorOnline";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetListDoctorOnline!!!", logObj);
        try {
            var query = UserModelDB.find({ _id: { $in: list }, type: 2 }, { username: 1 })
            query.sort({ priority: -1, likes: -1 })
            //query.populate(subQueryOpt)
            query.exec(function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err, logObj)
                    return
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex)
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    UpdateDeviceID: function (id, device_id, callback) {
        logModel.funcName = "UpdateDeviceID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateDeviceID!!!", logObj);
        try {
            UserModelDB.update({ _id: id }, { $set: { device_id: device_id } }, function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err, logObj)
                    return
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex)
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    GetDeviceIDByID: function (id, callback) {
        logModel.funcName = "GetDeviceIDByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call GetDeviceIDByID!!!", logObj);
        try {
            var query = UserModelDB.find({ _id: id }, { device_id: 1 })
            query.exec(function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err, logObj)
                    return
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex)
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    PushNewHisPatientInfo: function (id, his_info, callback) {
        logModel.funcName = "SavehisPatientID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call SavehisPatientID!!!", logObj);
        try {

            UserModelDB.update({ _id: id }, { $push: { his_info: his_info } }, function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err, logObj)
                    return
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex)
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    UpdateModifiedTimeHisInfo: function (id, his_info, callback) {
        logModel.funcName = "UpdateModifiedTimeHisInfo";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call UpdateModifiedTimeHisInfo!!!", logObj);
        try {
            his_info.modified_time = Helper.GetCurrentDate();
            Helper.ConsoleLog(his_info.his_id);
            UserModelDB.update({ _id: id, 'his_info.his_id': his_info.his_id }, { $set: { "his_info.$": his_info } }, function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err, logObj)
                    return
                }

                callback(null, result);
            })

        } catch (ex) {
            Helper.ConsoleLog(ex)
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    CheckExistHisInfo: function (his_id, callback) {
        logModel.funcName = "CheckExistHisInfo";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CheckExistHisInfo!!!", logObj);
        try {
            UserModelDB.find({ 'his_info.his_id': his_id }, function (err, result) {
                if (err) {
                    Helper.ConsoleLog(err);
                    callback(err);
                    logger.error(err, logObj)
                    return
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex)
            callback(ex, null);
            logger.error(ex, logObj);
        }
    },
    ReportUserByOption: function (condition, callback, options) {
        logModel.funcName = "ReportUserByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportUserByOption!!!", logObj);
        try {
            UserModelDB.count(condition, function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }

                callback(null, { count: result });
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    FindTokenBySpecicality: function (specicality_id, callback) {
        logModel.funcName = "FindTokenBySpecicality";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindTokenBySpecicality!!!", logObj);
        try {
            specicality_id =
                UserModelDB.aggregate(
                    [
                        { $match: { 'doctor_profile.specialities': specicality_id, status: 2, type: 2 } },
                        { $unwind: { path: "$doctor_profile.specialities", preserveNullAndEmptyArrays: true } },
                        {
                            $lookup: {
                                from: "firebase_token",
                                localField: "_id",
                                foreignField: "user",
                                as: "tokenObj"
                            }
                        },
                        { $unwind: { path: "$tokenObj", preserveNullAndEmptyArrays: true } },
                        {
                            $group: {
                                _id: '$doctor_profile.specialities',
                                users: { $push: "$_id" },
                                token: { $push: "$tokenObj" },
                                count: { $sum: 1 }
                            }
                        },
                        { $match: { '_id': specicality_id } },
                        {
                            $project: {
                                'token.token': 1,
                                'token.user': 1,
                                'token.os': 1
                            }
                        }
                    ], function (err, result) {
                        if (err) {
                            callback(err);
                            Helper.ConsoleLog(err);
                            logger.error(err, logObj);
                            return;
                        }

                        callback(null, result);
                    })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    /*
     * Report user
     */
    ReportUserByDateRange: function (dateFrom, dateTo, callback) {
        logModel.funcName = "ReportUserByDateRange";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportUserByDateRange!!!", logObj);
        try {
            var condition = {};
            if (dateFrom){
                if (!condition["$and"]) 
                    condition["$and"] = []

                condition["$and"].push({ created_time: { $gte: dateFrom } })
            }

            if(dateTo){
                if (!condition["$and"]) 
                    condition["$and"] = []

                condition["$and"].push({ created_time: { $lte: dateTo } })
            }
             

                
               
            UserModelDB.aggregate([
                {
                    $match: condition
                },
                {
                    $group: {
                        _id: null,
                        admin_count: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$type", 1] },
                                    1,
                                    0
                                ]
                            }
                        },
                        doctor_count: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$type", 2] },
                                    1,
                                    0
                                ]
                            }
                        },
                        patient_count: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$type", 3] },
                                    1,
                                    0
                                ]
                            }
                        },
                        staff_count: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$type", 4] },
                                    1,
                                    0
                                ]
                            }
                        },
                        count: { $sum: 1 }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        admin_count: 1,
                        doctor_count: 1,
                        patient_count: 1,
                        staff_count: 1,
                        count: 1
                    }
                }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger(err, logObj);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    ReportListUserByDateRange: function (dateFrom, dateTo, callback, options) {
        logModel.funcName = "ReportListUserByDateRange";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportListUserByDateRange!!!", logObj);
        try {
            var offset = 0;
            var showAll = false;
            var role = null;
            var sort = { created_time: -1 }
            if (options) {
                if (options.page && options.page > 1) {
                    offset = (options.page - 1) * limit
                }

                if (options.showAll && options.showAll == 1) {
                    showAll = true;
                }

                Helper.ConsoleLog(options.role);
                if (options.role) {
                    role = options.role;
                }

                if (options.sort) {
                    sort = options.sort;
                }
            }

            // dateFrom = new Date(dateFrom);
            // dateTo = new Date(dateTo);
            var condition = {}
            if(dateFrom){
                if(!condition["$and"]){ condition["$and"] =[] }
                
                condition["$and"].push({ created_time: { $gte: dateFrom } })
            }

            if(dateTo){
                if(!condition["$and"]){ condition["$and"] =[] }
            
                condition["$and"].push( { created_time: { $lte: dateTo } })
            }

            if (options) {
                if (options.searchvalue) {
                    condition["$text"] = {
                        $search: options.searchvalue
                    }
                }
            }

            if (role) {
                condition["type"] = role;
            }
            if (showAll) {
                limit = 1000;
                offset = 0;
            }
            console.log("limit ", limit);
            console.log("offset ", offset);
            console.log("sort ", sort)
            console.log("condition == ",JSON.stringify(condition));
            //var query = UserModelDB.find(condition)
            var query = UserModelDB.aggregate().match(condition)
            query.sort(sort)
            query.skip(offset)
            query.limit(limit)
            query.lookup({
                from: "accounts",
                localField: "_id",
                foreignField: "user",
                as: "account"
            })
            query.unwind({ path: "$account", preserveNullAndEmptyArrays: true })
            //query.unwind({ path : "$payment", preserveNullAndEmptyArrays : true })  

            query.exec(function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }

                // console.log("Count user ===== ",result.length)

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    CountPageUserByDateRange: function (dateFrom, dateTo, callback, options) {
        logModel.funcName = "CountPageUserByDateRange";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call CountPageUserByDateRange!!!", logObj);
        try {
            var role = null;
            if (options) {
                if (options.role) {
                    role = options.role;
                }
            }


            var condition = {}
            if(dateFrom){
                if(!condition["$and"])
                    condition["$and"] =[]
                
                condition["$and"].push({ created_time: { $gte: dateFrom } })
            }

            if(dateTo){
                if(!condition["$and"])
                    condition["$and"] =[]
            
                condition["$and"].push( { created_time: { $lte: dateTo } })
            }

            if (options) {
                if (options.searchvalue) {
                    condition["$text"] = {
                        $search: options.searchvalue
                    }
                }
            }


            if (role) {
                condition["type"] = role;
            }
            Helper.ConsoleLog(JSON.stringify(condition));
            UserModelDB.aggregate([
                {
                    $match: condition
                },
                {
                    $group: {
                        _id: null,
                        count: { $sum: 1 }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        count: 1
                    }
                }
            ], function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }


                var count = 0;
                if (result.length > 0) {
                    count = result[0].count;
                }


                var total_page = Math.ceil(count / limit);
                var resultEnd = {
                    pages: total_page,
                    page_size: limit,
                    total: count
                }

                callback(null, resultEnd);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    FindByOption: function (condition, callback, options) {
        logModel.funcName = "FindByOption";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindByOption!!!", logObj);
        try {
            var fields = {}
            if (options) {
                if (options.feild) {
                    fields[options.feild] = 1
                }
            }

            UserModelDB.find(condition, fields, function (err, result) {
                if (err) {
                    callback(err);
                    Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    return;
                }

                callback(null, result);
            })
        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
        }
    },
    FindOneByID: function (id, callback, options) {
        logModel.funcName = "FindOneByID";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call FindOneByID!!!", logObj);
        try {
            var fields = {
                "_id": 1,
                "status": 1,
                "type": 1,
                "username": 1,
                "created_time": 1,
                "modified_time": 1,
                "doctor_profile": 1,
                "specialities._id": 1,
                "specialities.name": 1,
                "sex": 1,
                "first_name": 1,
                "last_name": 1,
                "avatar.url": 1,
                "birthday": 1,
                "address": 1,
                "email": 1,
                "likes": 1,
                "device_id": 1,
                "priority": 1,
                "his_info": 1,
                "idel": 1,
                "ward": 1,
                "district": 1,
                "province": 1,
                "rate.rate": 1,
                "rate._id": 1,
                "rate.count": 1,
                "rate.total_rate": 1,
                "token": 1,
                "secret": 1,
                "group": 1,
                "doctor_id" : 1,
                "conclusion_permission" : 1
            }
            var conditionQuery = {
                _id: mongoose.Types.ObjectId(id),
                deleted: { $ne: 1 }
            }

            if (options) {
                if (options.showPassword) {
                    fields["password"] = 1
                }
            }
            UserModelDB.aggregate([
                {
                    $lookup:
                        {
                            from: "rate",
                            localField: "_id",
                            foreignField: "user",
                            as: "rate"
                        }
                },
                {
                    $unwind:
                        {
                            path: "$rate",
                            preserveNullAndEmptyArrays: true
                        }
                },
                {
                    $lookup:
                        {
                            from: "specialities",
                            localField: "doctor_profile.specialities",
                            foreignField: "_id",
                            as: "doctor_profile.specialities"
                        }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "doctor_profile.diploma_img",
                            foreignField: "_id",
                            as: "doctor_profile.diploma_img"
                        }
                },
                {
                    $lookup:
                        {
                            from: "group_users",
                            localField: "group",
                            foreignField: "_id",
                            as: "group"
                        }
                },
                {
                    $unwind: { path: "$group", preserveNullAndEmptyArrays: true }
                },
                {
                    $lookup:
                        {
                            from: "images",
                            localField: "avatar",
                            foreignField: "_id",
                            as: "avatar"
                        }
                },
                {
                    $unwind: { path: "$avatar", preserveNullAndEmptyArrays: true }
                },
                {
                    $lookup:
                        {
                            from: "schedule",
                            localField: "_id",
                            foreignField: "doctor",
                            as: "schedule"
                        }
                },
                {
                    $unwind: { path: "$schedule", preserveNullAndEmptyArrays: true }
                },
                {
                    $match: conditionQuery
                },
                {
                    $project: fields
                }

            ], function (err, result) {
                if (err) {
                    logger.error(err, logObj);
                    Helper.HandleError("getAll", err, "Model - User", false);
                    callback(err, null);
                    return;
                }

                for (var i = 0; i < result.length; i++) {
                    if (result[i].avatar) {
                        if (result[i].avatar.url.indexOf(url) == -1) {
                            result[i].avatar.url = url + result[i].avatar.url;
                        }
                        result[i].avatar.physical_path = physical_path + result[i].avatar.physical_path;
                    }
                }

                callback(null, result);
            })

        } catch (ex) {
            callback(ex, null);
            logger.error(ex, logObj);
            Helper.ConsoleLog(ex);
        }
    },
    CountUser: function (callback, options) {
        logModel.funcName = "ReportUser";
        logObj = Helper.NewObjLogType(logModel);
        logger.info("call ReportUser!!!", logObj);
        try {
            var condition = { deleted: { $ne: 1 } }
            if (options) {
                if (options.type) {
                    condition['type'] = parseInt(options.type);
                }

                if (options.status) {
                    condition["status"] = parseInt(options.status);
                }

                if (options.from) {
                    condition["$and"] = [
                        {
                            created_time: { $gte: new Date(options.from) }
                        }
                    ]
                }

                if (options.to) {
                    if (condition["$and"]) {
                        condition["$and"].push({
                            created_time: { $lte: new Date(options.to) }
                        })
                    } else {
                        condition["$and"] = [
                            {
                                created_time: { $lte: new Date(options.to) }
                            }
                        ]
                    }
                }
            }

            UserModelDB.aggregate([
                {
                    $match: condition
                },
                {
                    $group: {
                        _id: null,
                        count: { $sum: 1 }
                    }
                }
            ], function (err, result) {
                if (err) {
                    callback(err, null);
                    logger.error(err, logObj);
                    Helper.ConsoleLog(err);
                    return;
                }

                callback(null, result);
            })


        } catch (ex) {
            Helper.ConsoleLog(ex);
            logger.error(ex, logObj);
            callback(ex);
        }
    },
    countUserByType: function (data, callback) {
        //total
        
        data.deleted = { $ne : 1 };
        
        
        
        return UserModelDB.count(data, function (err, total) {
            if (err)
                throw err;
            // total_created_by_device
            data.created_device_id = { $ne: null };
            
            UserModelDB.count(data, function (err, created_by_device) {
                if (err)
                    throw err;
                // real_created_by_device
                UserModelDB.distinct('created_device_id', data, function (err, real_created_by_device) {
                    if (err){ throw err; }
                    real_created_by_device = real_created_by_device.length;
                    //console.log('real-------------', total, items.length);
                    var created_by_import = (total - created_by_device);
                    var virtual = (total - (real_created_by_device + created_by_import));
                    callback({
                        total: total,
                        created_by_device: created_by_device,
                        real_created_by_device: real_created_by_device,
                        created_by_import: created_by_import,
                        virtual: virtual
                    });
                })
            })
        })
    },
    search: function (data, callback) {
        db.findWithParam(UserModelDB, data, callback)
    },
    searchCondition: function (data, callback) {
        db.findItem(UserModelDB, data, callback)
    },
    countCondition: function (data, callback) {
        db.count(UserModelDB, data, callback)
    },
    countPatient: function (options, callback) {
        let conditionQuery = { type: 3, deleted : { $ne : 1 } };
        let sort = {};
        if (options.sort_field) {
            isSort = true;
            if (options.sort_mode || options.sort_mode == "desc") {
                sort[options.sort_field] = 1
            } else {
                sort[options.sort_field] = -1
            }
        }

        if (options.from) {
            var dateStart = new Date(options.from)
            dateStart.setHours(0, 0, 0);
            conditionQuery["created_time"] = { $gte: dateStart }
        }

        if (options.to) {
            var dateEnd = new Date(options.to)
            dateEnd.setHours(23, 59, 59);
            if (conditionQuery["created_time"]) {
                conditionQuery["$and"] = [
                    { created_time: { $lte: dateEnd } },
                    { created_time: conditionQuery["created_time"] }
                ]
                delete conditionQuery["created_time"];
            }
        }

        if (options.searchText) {
            conditionQuery["$text"] = { $search: options.searchText }
        }

        if (options.search && options.search != "") {
            conditionQuery["$text"] = { $search: options.search };
        }
        
        return UserModelDB.count(conditionQuery, function (err, total) {
            if (err){ throw err; }
            // total_created_by_device
            conditionQuery.created_device_id = { $ne: null };
            
            UserModelDB.count(conditionQuery, function (err, created_by_device) {
                if (err){ throw err; }
                // real_created_by_device
                UserModelDB.distinct('created_device_id', conditionQuery, function (err, real_created_by_device) {
                    if (err){ throw err; }
                    real_created_by_device = real_created_by_device.length;
                    //console.log('real-------------', total, items.length);
                    var created_by_import = (total - created_by_device);
                    var virtual = (total - (real_created_by_device + created_by_import));
                    callback({
                        total: total,
                        created_by_device: created_by_device,
                        real_created_by_device: real_created_by_device,
                        created_by_import: created_by_import,
                        virtual: virtual
                    });
                })
            })
        })
    },
}

module.exports = User;