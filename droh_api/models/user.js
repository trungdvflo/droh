/**
 * Created by Admin on 3/14/2017.
 */
var _ = require('underscore');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var nconf = require('nconf');
nconf
  .argv()
  .env()
  .file({ file: appRoot + '/config/config.json' });
var limit = 25;
if (nconf.get('paging_option')) {
  var paging_option = nconf.get('paging_option');
  if (paging_option.limit) {
    limit = paging_option.limit;
  }
}

var logModel = {
  funcName: '',
  fileName: 'user',
  type: 'model'
};
var logObj = 'Speciality';
var mongoose = require('mongoose');
try {
  var UserModelDB = require('../schema')['user'];
} catch (ex) {
  console.log(ex);
}

function updateSearchName(self) {
  try {
    var first_name = (self.first_name && self.first_name.toLowerCase()) || '';
    var last_name = (self.last_name && self.last_name.toLowerCase()) || '';
    self.removeDiacriticsFirstname = Helper.removeDiacritics(first_name) || '';
    self.removeDiacriticsLastname = Helper.removeDiacritics(last_name) || '';

    console.log('??', first_name, last_name, self.removeDiacriticsFirstname, self.removeDiacriticsLastname);
    var removeDiacriticsArray = [
      ...self.removeDiacriticsFirstname.split(' '),
      ...self.removeDiacriticsLastname.split(' ')
    ];
    var keywords = [...first_name.split(' '), ...last_name.split(' ')];
    var keys = [];

    keys = [...Helper.revestTagname(keywords), ...Helper.revestTagname(removeDiacriticsArray)];

    self.keywords = _.uniq([...keywords, ...keys]);
    self.removeDiacriticsArray = removeDiacriticsArray;
  } catch (ex) {
    console.log(ex);
  }
  //console.log("removeDiacriticsArray ",removeDiacriticsArray);
}

var nconf = require('nconf');
// load config
nconf
  .argv()
  .env()
  .file({ file: appRoot + '/config/config.json' });

var imageConf = nconf.get('image');
var separateFolder = '\\';
if (nconf.get('separateFolder')) {
  separateFolder = nconf.get('separateFolder');
}

var url = 'localhost/';
var physical_path = 'C:' + separateFolder + 'inetpub' + separateFolder + 'wwwroot' + separateFolder;

if (imageConf) {
  if (imageConf.url) {
    url = imageConf.url;
  }

  if (imageConf.physical_path) {
    physical_path = imageConf.physical_path;
  }
}

var User = {
  Model: UserModelDB,
  GetAlL: function(callback, options) {
    try {
      console.log('GetALL');
      logModel.funcName = 'getAll';
      logObj = Helper.NewObjLogType(logModel);
      logger.info('call get all!!!', logObj);
      var offset = 0;
      var pagging = false;
      var type = null;
      var showStatusDelete = false;
      if (options) {
        if (options.page && options.page > 1) {
          var offset = (options.page - 1) * limit;
          pagging = true;
        }

        if (options.user_type) {
          switch (options.user_type.toString().toLowerCase()) {
            case 'doctor':
              type = 2;
              break;
            case 'patient':
              type = 3;
              break;
            case 'admin':
              type = 1;
              break;
            case 'staff':
              type = 4;
              break;
          }
        }

        if (options.showStausDelete) {
          showStatusDelete = true;
        }
      }
      var query = null;
      var conditionQuery = {};
      if (!showStatusDelete) {
        conditionQuery.deleted = { $ne: 1 };
      }
      if (type) {
        conditionQuery.type = type;
        if (type == 1) {
          conditionQuery.root = { $ne: 1 };
        }
        query = UserModelDB.find(conditionQuery);
      } else {
        query = UserModelDB.find(conditionQuery);
      }
      query.limit(limit);
      if (pagging) {
        query.skip(offset);
      }
      query.sort({ priority: -1, likes: -1 });
      query.populate([
        { path: 'doctor_profile.specialities', select: ['name'] },
        { path: 'avatar', select: ['url'] },
        { path: 'department', select: ['name'] },
        { path: 'doctor_profile.diploma_img', select: ['url'] },
        { path: 'access_by' },
        { path: 'group', select: ['name'] }
      ]);
      if (!options || !options.showPassword) {
        query.select('-password');
      }

      query.exec(function(err, result) {
        if (err) {
          logger.error(err, logObj);
          Helper.HandleError('getAll', err, 'Model - User', false);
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
  GetList: function(callback, options) {
    console.log('GetList');
    logModel.funcName = 'GetList';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call GetList!!!', logObj);
    try {
      options = options || {};
      console.log('options ', options);
      var fields = {};
      if(options.for_video_call_schedule){
        fields = {
          _id: 1,
          username: 1,
          username: 2,
          'doctor_profile.specialities.name': 1,
          'doctor_profile.doctor_title': 1,
          'doctor_profile.graduation_year': 1,
          'doctor_profile.intro': 1,
          'doctor_profile.work_at': 1,
          sex: 1,
          first_name: 1,
          last_name: 1,
          'avatar.url': 1,
          email: 1,
          full_name: { $concat: [ "$last_name", " ", "$first_name" ] }
        };
      }else{
        fields = {
          _id: 1,
          status: 1,
          type: 1,
          username: 1,
          created_time: 1,
          modified_time: 1,
          'doctor_profile.specialities.name': 1,
          'doctor_profile.specialities.code': 1,
          'doctor_profile.specialities._id': 1,
          'doctor_profile.doctor_title': 1,
          'doctor_profile.diploma_img.url': 1,
          'doctor_profile.graduation_year': 1,
          'doctor_profile.intro': 1,
          'doctor_profile.diploma': 1,
          'doctor_profile.work_at': 1,
          sex: 1,
          first_name: 1,
          last_name: 1,
          'avatar.url': 1,
          birthday: 1,
          address: 1,
          email: 1,
          likes: 1,
          device_id: 1,
          priority: 1,
          his_info: 1,
          idel: 1,
          ward: 1,
          district: 1,
          province: 1,
          'rate.rate': 1,
          'rate._id': 1,
          'rate.count': 1,
          'rate.total_rate': 1
        };
      }

      var sort = { priority: -1, likes: -1 };
      var conditionQuery = {
        deleted: { $ne: 1 }
      };
      var offset = 0;
      var limitRecord = options.limit || limit;
      limitRecord = parseInt(limitRecord);
      var showAll = false;

      let firstMatch = {}

      if (options) {
        if (options.showPassword) {
          fields['password'] = 1;
        }

        if (options.speciality) {
          conditionQuery['doctor_profile.specialities._id'] = mongoose.Types.ObjectId(options.speciality);
        }

        if (options.type) {
          conditionQuery['type'] = parseInt(options.type);
        }

        if (options.status) {
          conditionQuery['status'] = parseInt(options.status);
        }

        if (options.page) {
          offset = (options.page - 1) * limitRecord;
        }

        if (options.show_all) {
          showAll = true;
        }

        if (options.search) {
          var keywords = Helper.SearchName(options.search);
          console.log('keywords filer name', keywords);
          if (keywords.length) {
            conditionQuery['keywords'] = { $in: keywords };
          }
        }
        
        if(options.for_video_call_schedule && options.doctor_name){
          firstMatch = {
            $or:[
              {first_name: {$regex: options.doctor_name, $options: 'gmi'}},
              {last_name: {$regex: options.doctor_name, $options: 'gmi'}}
            ]
          }
        }
      }

      // console.log('offset', offset);
      // console.log('limitRecord', limitRecord);
      // console.log('conditionQuery ', conditionQuery);

      if (showAll) {
        limitRecord = 1000;
        offset = 0;
      }

      console.log('-------firstMatch', JSON.stringify(firstMatch))

      return UserModelDB.aggregate([
        {
          $match: firstMatch
        },
        {
          $sort: sort
        },
        {
          $lookup: {
            from: 'rate',
            localField: '_id',
            foreignField: 'user',
            as: 'rate'
          }
        },
        {
          $unwind: {
            path: '$rate',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $lookup: {
            from: 'specialities',
            localField: 'doctor_profile.specialities',
            foreignField: '_id',
            as: 'doctor_profile.specialities'
          }
        },
        {
          $lookup: {
            from: 'images',
            localField: 'doctor_profile.diploma_img',
            foreignField: '_id',
            as: 'doctor_profile.diploma_img'
          }
        },
        {
          $lookup: {
            from: 'group_users',
            localField: 'group',
            foreignField: '_id',
            as: 'group'
          }
        },

        {
          $unwind: { path: '$group', preserveNullAndEmptyArrays: true }
        },
        {
          $lookup: {
            from: 'images',
            localField: 'avatar',
            foreignField: '_id',
            as: 'avatar'
          }
        },
        {
          $unwind: { path: '$avatar', preserveNullAndEmptyArrays: true }
        },
        {
          $lookup: {
            from: 'schedule',
            localField: '_id',
            foreignField: 'doctor',
            as: 'schedule'
          }
        },
        {
          $unwind: { path: '$schedule', preserveNullAndEmptyArrays: true }
        },
        {
          $match: conditionQuery
        },
        {
          $skip: offset
        },
        {
          $limit: limitRecord
        },
        {
          $project: fields
        }
      ]).exec(function(err, result) {
        if (err) {
          logger.error(err, logObj);
          Helper.HandleError('getAll', err, 'Model - User', false);
          return callback(err, null);
        }

        for (var i = 0; i < result.length; i++) {
          if (result[i].avatar) {
            if (result[i].avatar.url.indexOf(url) == -1) {
              result[i].avatar.url = url + result[i].avatar.url;
            }
            result[i].avatar.physical_path = physical_path + result[i].avatar.physical_path;
          }
        }

        return callback(null, result);
      });
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ConsoleLog(ex);
      return callback(ex, null);
    }
  },
  GetOneByID: function(id, callback, options) {
    try {
      logModel.funcName = 'getOneByID';
      logObj = Helper.NewObjLogType(logModel);
      logger.info('call getOneByID!!!', logObj);

      var query = UserModelDB.find({ _id: id, deleted: { $ne: 1 } }, { access_by: 0 }).populate([
        { path: 'doctor_profile.specialities', select: ['name'] },
        { path: 'avatar', select: ['url'] },
        { path: 'doctor_profile.diploma_img', select: ['url'] }
      ]);

      if (!options || !options.showPassword) {
        query.select('-password');
      }
      query.exec(function(err, result) {
        if (err) {
          logger.error(err, logObj);
          Helper.HandleError('getOneByID', err, 'Model - User', false);
          Helper.ConsoleLog(err);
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
                result[i].doctor_profile.diploma_img[j].url = url + result[i].doctor_profile.diploma_img[j].url;
              }
            }
          }
        }
        callback(null, result);
      });
    } catch (ex) {
      callback(ex, null);
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
    }
  },
  GetOneByIDPromise: async (id, options) => {
    try {
      const querySelect = {};
      if (!options || !options.showPassword) {
        querySelect['password'] = 0;
      }
      const userInfo = await UserModelDB.find({ _id: id, deleted: { $ne: 1 } }, { access_by: 0 })
        .populate([
          { path: 'doctor_profile.specialities', select: ['name'] },
          { path: 'avatar', select: ['url'] },
          { path: 'doctor_profile.diploma_img', select: ['url'] }
        ])
        .select(querySelect);
      for (var i = 0; i < userInfo.length; i++) {
        if (userInfo[i].avatar) {
          if (userInfo[i].avatar.url.indexOf(url) == -1) {
            userInfo[i].avatar.url = url + userInfo[i].avatar.url;
          }
          userInfo[i].avatar.physical_path = physical_path + userInfo[i].avatar.physical_path;
        }

        if (userInfo[i].doctor_profile && userInfo[i].doctor_profile.diploma_img) {
          for (j = 0; j < userInfo[i].doctor_profile.diploma_img.length; j++) {
            if (userInfo[i].doctor_profile.diploma_img[j].url.indexOf(url) == -1) {
              userInfo[i].doctor_profile.diploma_img[j].url = url + userInfo[i].doctor_profile.diploma_img[j].url;
            }
          }
        }
      }
      return userInfo;
    } catch (error) {
      console.error(error);
      throw new Error(error.message);
    }
  },
  FindOneByID: function(id, callback, options) {
    logModel.funcName = 'FindOneByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call FindOneByID!!!', logObj);
    try {
      var fields = {
        _id: 1,
        status: 1,
        type: 1,
        username: 1,
        created_time: 1,
        modified_time: 1,
        doctor_profile: 1,
        'specialities._id': 1,
        'specialities.name': 1,
        sex: 1,
        first_name: 1,
        last_name: 1,
        avatar: 1,
        birthday: 1,
        address: 1,
        email: 1,
        likes: 1,
        device_id: 1,
        priority: 1,
        his_info: 1,
        idel: 1,
        ward: 1,
        district: 1,
        province: 1,
        'rate.rate': 1,
        'rate._id': 1,
        'rate.count': 1,
        'rate.total_rate': 1,
        token: 1,
        secret: 1,
        ref_code: 1
      };
      var conditionQuery = {
        _id: mongoose.Types.ObjectId(id),
        deleted: { $ne: 1 }
      };

      if (options) {
        if (options.showPassword) {
          fields['password'] = 1;
        }
      }
      UserModelDB.aggregate(
        [
          {
            $lookup: {
              from: 'rate',
              localField: '_id',
              foreignField: 'user',
              as: 'rate'
            }
          },
          {
            $unwind: {
              path: '$rate',
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $lookup: {
              from: 'specialities',
              localField: 'doctor_profile.specialities',
              foreignField: '_id',
              as: 'doctor_profile.specialities'
            }
          },
          {
            $lookup: {
              from: 'images',
              localField: 'doctor_profile.diploma_img',
              foreignField: '_id',
              as: 'doctor_profile.diploma_img'
            }
          },
          {
            $lookup: {
              from: 'group_users',
              localField: 'group',
              foreignField: '_id',
              as: 'group'
            }
          },
          {
            $unwind: { path: '$group', preserveNullAndEmptyArrays: true }
          },
          {
            $lookup: {
              from: 'images',
              localField: 'avatar',
              foreignField: '_id',
              as: 'avatar'
            }
          },
          {
            $unwind: { path: '$avatar', preserveNullAndEmptyArrays: true }
          },
          {
            $lookup: {
              from: 'schedule',
              localField: '_id',
              foreignField: 'doctor',
              as: 'schedule'
            }
          },
          {
            $unwind: { path: '$schedule', preserveNullAndEmptyArrays: true }
          },
          {
            $lookup: {
              from: 'images',
              localField: 'doctor_profile.practice_certificate_img',
              foreignField: '_id',
              as: 'doctor_profile.practice_certificate_img'
            }
          },
          {
            $unwind: {
              path: '$doctor_profile.practice_certificate_img',
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $match: conditionQuery
          },
          {
            $project: fields
          }
        ],
        function(err, result) {
          if (err) {
            logger.error(err, logObj);
            Helper.HandleError('getAll', err, 'Model - User', false);
            callback(err, null);
            return;
          }

          for (var i = 0; i < result.length; i++) {
            if (result[i].avatar) {
              if (result[i].avatar.url.indexOf(url) == -1) {
                result[i].avatar.url = url + result[i].avatar.url;
              }

              result[i].avatar.physical_path = physical_path + result[i].avatar.physical_path;
            } else {
              result[i].avatar = null;
            }
          }

          if (result.length > 0) {
            if (
              result[0].doctor_profile &&
              result[0].doctor_profile.practice_certificate_img &&
              result[0].doctor_profile.practice_certificate_img.url &&
              result[0].doctor_profile.practice_certificate_img.url.indexOf(url) == -1
            )
              result[0].doctor_profile.practice_certificate_img.url =
                url + result[0].doctor_profile.practice_certificate_img.url;
          }

          callback(null, result);
        }
      );
    } catch (ex) {
      callback(ex, null);
      logger.error(ex, logObj);
      Helper.ConsoleLog(ex);
    }
  },
  FindOneByIDPromise: async (id, options) => {
    try {
      const projectFields = {
        _id: 1,
        status: 1,
        type: 1,
        username: 1,
        created_time: 1,
        modified_time: 1,
        doctor_profile: 1,
        'specialities._id': 1,
        'specialities.name': 1,
        sex: 1,
        first_name: 1,
        last_name: 1,
        avatar: 1,
        birthday: 1,
        address: 1,
        email: 1,
        likes: 1,
        device_id: 1,
        priority: 1,
        his_info: 1,
        idel: 1,
        ward: 1,
        district: 1,
        province: 1,
        'rate.rate': 1,
        'rate._id': 1,
        'rate.count': 1,
        'rate.total_rate': 1,
        token: 1,
        secret: 1,
        ref_code: 1
      };
      const queryCond = {
        _id: mongoose.Types.ObjectId(id),
        deleted: { $ne: 1 }
      };
      if (options) {
        if (options.showPassword) {
          projectFields['password'] = 1;
        }
      }
      const userInfo = await UserModelDB.aggregate([
        {
          $match: queryCond
        },
        {
          $lookup: {
            from: 'rate',
            localField: '_id',
            foreignField: 'user',
            as: 'rate'
          }
        },
        {
          $unwind: {
            path: '$rate',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $lookup: {
            from: 'specialities',
            localField: 'doctor_profile.specialities',
            foreignField: '_id',
            as: 'doctor_profile.specialities'
          }
        },
        {
          $lookup: {
            from: 'images',
            localField: 'doctor_profile.diploma_img',
            foreignField: '_id',
            as: 'doctor_profile.diploma_img'
          }
        },
        {
          $lookup: {
            from: 'group_users',
            localField: 'group',
            foreignField: '_id',
            as: 'group'
          }
        },
        {
          $unwind: { path: '$group', preserveNullAndEmptyArrays: true }
        },
        {
          $lookup: {
            from: 'images',
            localField: 'avatar',
            foreignField: '_id',
            as: 'avatar'
          }
        },
        {
          $unwind: { path: '$avatar', preserveNullAndEmptyArrays: true }
        },
        {
          $lookup: {
            from: 'schedule',
            localField: '_id',
            foreignField: 'doctor',
            as: 'schedule'
          }
        },
        {
          $unwind: { path: '$schedule', preserveNullAndEmptyArrays: true }
        },
        {
          $lookup: {
            from: 'images',
            localField: 'doctor_profile.practice_certificate_img',
            foreignField: '_id',
            as: 'doctor_profile.practice_certificate_img'
          }
        },
        {
          $unwind: {
            path: '$doctor_profile.practice_certificate_img',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $project: projectFields
        }
      ]);
      for (var i = 0; i < userInfo.length; i++) {
        if (userInfo[i].avatar) {
          if (userInfo[i].avatar.url.indexOf(url) == -1) {
            userInfo[i].avatar.url = url + userInfo[i].avatar.url;
          }

          userInfo[i].avatar.physical_path = physical_path + userInfo[i].avatar.physical_path;
        } else {
          userInfo[i].avatar = null;
        }
      }

      if (userInfo.length > 0) {
        if (
          userInfo[0].doctor_profile &&
          userInfo[0].doctor_profile.practice_certificate_img &&
          userInfo[0].doctor_profile.practice_certificate_img.url &&
          userInfo[0].doctor_profile.practice_certificate_img.url.indexOf(url) == -1
        )
          userInfo[0].doctor_profile.practice_certificate_img.url =
            url + userInfo[0].doctor_profile.practice_certificate_img.url;
      }
      return userInfo;
    } catch (error) {
      console.error('[FindOneByIDPromise]', error);
      throw new Error('[FindOneByIDPromise]' + error);
    }
  },
  GetByUsernameAndPassword: function(username, password, callback, options) {
    try {
      logModel.funcName = 'getByUsernameAndPassword';
      logObj = Helper.NewObjLogType(logModel);
      logger.info('call getByUsernameAndPassword!!!', logObj);

      var query = UserModelDB.find(
        {
          $or: [{ username: username }, { username2: username }],
          password: password,
          deleted: { $ne: 1 }
        },
        { access_by: 0 }
      ).populate([
        { path: 'specialities', select: ['name'] },
        { path: 'avatar', select: ['url'] },
        { path: 'department', select: ['name'] },
        { path: 'doctor_profile.diploma_img', select: ['url'] },
        { path: 'doctor_profile.specialities', select: ['name'] },
        { path: 'access_by' }
      ]);

      if (!options || !options.showPassword) {
        query.select('-password');
      }
      query.exec(function(err, result) {
        if (err) {
          logger.error(err, logObj);
          Helper.HandleError('getByUsernameAndPassword', err, 'Model - User', false);
          callback(err, null);
          return;
        }

        for (var i = 0; i < result.length; i++) {
          if (result[i].avatar) {
            if (result[i].avatar.url.indexOf(url) == -1) {
              result[i].avatar.url = url + result[i].avatar.url;
            }
            result[i].avatar.physical_path = physical_path + result[i].avatar.physical_path;
          } else {
            result[i].avatar = null;
          }
        }
        callback(err, result);
      });
    } catch (ex) {
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  GetByUsernameAndPasswordPromise: async (username, password, options) => {
    try {
      const querySelect = {};
      if (!options || !options.showPassword) {
        querySelect['password'] = 0;
      }
      let userInfo = await UserModelDB.find({
        password : password,
        $or: [
          {
            username: username
          },
          {
            username2: username
          }
        ]
      })
        .populate([
          { path: 'specialities', select: ['name'] },
          { path: 'avatar', select: ['url'] },
          { path: 'department', select: ['name'] },
          { path: 'doctor_profile.diploma_img', select: ['url'] },
          { path: 'access_by' }
        ])
        .select(querySelect);
      if (userInfo.length > 0) {
        for (var i = 0; i < userInfo.length; i++) {
          if (userInfo[i].avatar) {
            if (userInfo[i].avatar.url.indexOf(url) == -1) {
              userInfo[i].avatar.url = url + userInfo[i].avatar.url;
            }

            userInfo[i].avatar.physical_path = physical_path + userInfo[i].avatar.physical_path;
          }
        }
      }
      return userInfo;
    } catch (error) {
      console.error(error);
      throw new Error(error.message);
    }
  },
  CheckExistUserByUsername: function(username, callback, options) {
    try {
      logModel.funcName = 'CheckExistUserByUsername';
      logObj = Helper.NewObjLogType(logModel);
      //logger.info("call CheckExistUserByUsername!!!",logObj);

      Helper.ConsoleLog(username);
      var query = UserModelDB.find({
        $or: [
          {
            username: username
          },
          {
            username2: username
          }
        ]
      }).populate([
        { path: 'specialities', select: ['name'] },
        { path: 'avatar', select: ['url'] },
        { path: 'department', select: ['name'] },
        { path: 'doctor_profile.diploma_img', select: ['url'] },
        { path: 'access_by' }
      ]);
      if (!options || !options.showPassword) {
        query.select('-password');
      }
      query.exec(function(err, result) {
        if (err) {
          logger.error(err, logObj);
          Helper.HandleError('CheckExistUserByUsername', err, 'Model - User', false);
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
  CheckExistUserByUsernamePromise: async (username, options) => {
    try {
      const queryCond = {
        $or: [
          {
            username: username
          },
          {
            username2: username
          }
        ]
      };
      const populateCond = [
        { path: 'specialities', select: ['name'] },
        { path: 'avatar', select: ['url'] },
        { path: 'department', select: ['name'] },
        { path: 'doctor_profile.diploma_img', select: ['url'] },
        { path: 'access_by' }
      ];
      const selectCond = {};
      if (!options || !options.showPassword) {
        selectCond['password'] = 0;
      }
      console.log('asd asd', JSON.stringify(selectCond));
      const userInfo = await UserModelDB.findOne(queryCond)
        .populate(populateCond)
        .select(selectCond);
      if (userInfo && userInfo.avatar) {
        if (userInfo.avatar.url.indexOf(url) == -1) {
          userInfo.avatar.url = url + userInfo.avatar.url;
        }

        userInfo.avatar.physical_path = physical_path + userInfo.avatar.physical_path;
      }
      return userInfo;
    } catch (error) {
      console.error('[CheckExistUserByUsernamePromise]', error);
      throw new Error('[CheckExistUserByUsernamePromise]' + error);
    }
  },
  Create: function(user, callback) {
    try {
      logModel.funcName = 'create';
      logObj = Helper.NewObjLogType(logModel);
      logger.info('call create!!!', logObj);
      var currnentDate = Helper.GetCurrentDate();
      user.created_time = currnentDate;
      user.modified_time = currnentDate;
      UserModelDB.create(user, function(err, result) {
        if (err) {
          logger.error(err, logObj);
          Helper.HandleError('create', err, 'Model - User', false);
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
  UpdateByID: function(id, user, callback) {
    try {
      logModel.funcName = 'updateByID';
      logObj = Helper.NewObjLogType(logModel);
      logger.info('call updateByID!!!', logObj);
      var modified_time = Helper.GetCurrentDate();
      user.modified_time = modified_time;
      delete user._id;
      delete user.id;
      delete user.username;
      Helper.ConsoleLog(user);
      UserModelDB.update({ _id: id, root: { $ne: 1 } }, { $set: user }, function(err, result) {
        if (err) {
          Helper.HandleError('updateByID', err, 'Model - User', false);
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
  UpdateByIDPromise: async (id, user) => {
    try {
      const modified_time = Helper.GetCurrentDate();
      user.modified_time = modified_time;
      delete user._id;
      delete user.id;
      delete user.username;
      return await UserModelDB.findOneAndUpdate({ _id: id, root: { $ne: 1 } }, { $set: user }, { new: true });
    } catch (error) {
      console.error('[UpdateByIDPromise]', error);
      throw new Error('[UpdateByIDPromise]' + error);
    }
  },
  FindOneAndUpdate: function(id, user, callback) {
    try {
      logModel.funcName = 'updateByID';
      logObj = Helper.NewObjLogType(logModel);
      logger.info('call updateByID!!!', logObj);
      var modified_time = Helper.GetCurrentDate();
      user.modified_time = modified_time;
      delete user._id;
      delete user.id;
      delete user.username;
      if (user.vi_fullname) {
        name = user.vi_fullname || user.en_fullname;
        var arrName = name.split(' ');
        if (arrName.length > 1) {
          var lastAndMidleName = '';
          var i = 0;
          var symbol = '';
          while (i <= arrName.length - 2) {
            lastAndMidleName += symbol + arrName[i];
            symbol = ' ';
            i++;
          }
          user.last_name = lastAndMidleName;
          user.first_name = arrName[arrName.length - 1];
        }
      }
      Helper.ConsoleLog(user);
      UserModelDB.findOneAndUpdate({ _id: id, root: { $ne: 1 } }, { $set: user }, { new: true })
        .populate([
          { path: 'doctor_profile.specialities', select: ['name'] },
          { path: 'avatar', select: ['url'] },
          { path: 'department', select: ['name'] },
          { path: 'doctor_profile.diploma_img', select: ['url'] },
          { path: 'access_by' }
        ])
        .exec(function(err, result) {
          if (err) {
            Helper.HandleError('updateByID', err, 'Model - User', false);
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
                result.doctor_profile.diploma_img[j].url = url + result.doctor_profile.diploma_img[j].url;
              }
            }
          }

          Helper.ConsoleLog(result);
          callback(null, result);
        });
    } catch (ex) {
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  DeleteByID: function(id, callback) {
    try {
      logModel.funcName = 'deleteByID';
      logObj = Helper.NewObjLogType(logModel);
      logger.info('call deleteByID!!!', logObj);

      UserModelDB.remove({ _id: id }, function(err, result) {
        if (err) {
          Helper.HandleError('deleteByID', err, 'Model - User', false);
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
  CreateUserNoPassword: function(username, callback) {
    logModel.funcName = 'createUserNoPassword';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call createUserNoPassword!!!', logObj);
    try {
      var currentDate = Helper.GetCurrentDate();
      var user = {
        username: username,
        created_time: currentDate,
        modified_time: currentDate
      };
      UserModelDB.create(user, function(err, result) {
        if (err) {
          Helper.HandleError('createUserNoPassword', err, 'Model - User', false);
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
  CreatePasswordByID: function(id, password, callback) {
    logModel.funcName = 'CreatePasswordByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call CreatePasswordByID!!!', logObj);
    try {
      UserModelDB.update({ _id: id }, { password: password }, function(err, resutl) {
        if (err) {
          logger.error(err, logObj);
          Helper.HandleError('CreatePasswordByID', err, 'Model - User', false);
          callback(err, null);
          return;
        }

        callback(null, resutl);
      });
    } catch (ex) {
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  ChangePasswordByID: function(id, oldPas, newPas, callback) {
    logModel.funcName = 'ChangePasswordByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call ChangePasswordByID!!!', logObj);
    try {
      UserModelDB.update({ _id: id, password: oldPas }, { password: newPas }, function(err, result) {
        if (err) {
          logger.error(err, logObj);
          Helper.HandleError('ChangePasswordByID', err, 'Model - User', false);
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
  FindDoctorBySpeciality: function(specialityID, callback) {
    logModel.funcName = 'FindDoctorBySpeciality';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call FindDoctorBySpeciality!!!', logObj);
    try {
      var id = mongoose.Types.ObjectId(specialityID);
      Helper.ConsoleLog(id);
      var query = UserModelDB.find({
        'doctor_profile.specialities': id,
        type: 2,
        status: 2
      });
      query.sort({ priority: -1, likes: -1 });
      query.populate([
        { path: 'doctor_profile.specialities', select: ['name'] },
        { path: 'avatar', select: ['url'] },
        { path: 'department', select: ['name'] },
        { path: 'doctor_profile.diploma_img', select: ['url'] },
        { path: 'access_by' }
      ]);
      query.exec(function(err, result) {
        if (err) {
          logger.error(err, logObj);
          Helper.HandleError('ChangePasswordByID', err, 'Model - User', false);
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
  GetAllDoctor: function(callback, options) {
    logModel.funcName = 'GetAllDoctor';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call GetAllDoctor!!!', logObj);
    try {
      var offset = 0;
      if (options) {
        if (options.page && options.page > 1) {
          offset = (options.page - 1) * limit;
        }
      }

      var condition = { type: 2, status: 2 };
      if (options.speciality) {
        condition = {
          type: 2,
          status: 2,
          'doctor_profile.specialities': options.speciality
        };
      }

      var query = UserModelDB.find(condition);
      if (options && !options.show_all) {
        query.limit(limit).skip(offset);
      }

      query.sort({ priority: -1, likes: -1 });

      query.populate([
        { path: 'doctor_profile.specialities', select: ['name'] },
        { path: 'avatar', select: ['url'] },
        { path: 'department', select: ['name'] },
        { path: 'doctor_profile.diploma_img', select: ['url'] },
        { path: 'access_by', select: ['first_name', 'last_name', 'username'] }
      ]);
      if (!options || !options.showPassword) {
        query.select('-password');
      }

      query.exec(function(err, result) {
        if (err) {
          logger.error(err, logObj);
          Helper.HandleError('GetAllDoctor', err, 'Model - User', false);
          callback(err, null);
          return;
        }

        for (var i = 0; i < result.length; i++) {
          if (result[i].avatar) {
            if (result[i].avatar.url.indexOf(url) == -1) {
              result[i].avatar.url = url + result[i].avatar.url;
            }
            Helper.ConsoleLog(result[i].avatar.url);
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
  GetAllByCondition: function(condition, callback, options) {
    logModel.funcName = 'GetAllDoctor';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call GetAllDoctor!!!', logObj);
    try {
      if (condition.type == 1) {
        condition.root = { $ne: 1 };
      }
      condition.status = { $ne: -9 }; // -9 status deleted
      var offset = 0;
      var pagging = false;
      if (options) {
        if (options.page && options.page > 1) {
          var offset = (options.page - 1) * limit;
          pagging = true;
        }
      }
      var query = UserModelDB.find(condition);
      query.limit(limit);

      if (pagging) {
        query.skip(offset);
      }
      query.sort({ priority: -1, likes: -1 });

      query.populate([
        { path: 'doctor_profile.specialities', select: ['name'] },
        { path: 'avatar', select: ['url'] },
        { path: 'department', select: ['name'] },
        { path: 'doctor_profile.diploma_img', select: ['url'] },
        { path: 'access_by' },
        { path: 'group', select: ['name'] }
      ]);

      if (!options || !options.showPassword) {
        query.select('-password');
      }

      query.exec(function(err, result) {
        if (err) {
          logger.error(err, logObj);
          Helper.HandleError('GetAllDoctor', err, 'Model - User', false);
          callback(err, null);
          return;
        }

        for (var i = 0; i < result.length; i++) {
          if (result[i].avatar) {
            if (result[i].avatar.url.indexOf(url) == -1) {
              result[i].avatar.url = url + result[i].avatar.url;
            }
            Helper.ConsoleLog(result[i].avatar.url);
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
  GetAllByConditionPromise: async (condition, options) => {
    try {
      if (condition.type == 1) {
        condition.root = { $ne: 1 };
      }
      condition.status = { $ne: -9 }; // -9 status deleted
      let offset = 0;
      let pagging = false;
      const querySelect = {};
      if (options) {
        if (options.page && options.page > 1) {
          offset = (options.page - 1) * limit;
          pagging = true;
        }
      }
      if (!options || !options.showPassword) {
        querySelect['password'] = 0;
      }
      const userInfo = await UserModelDB.find(condition)
        .sort({ priority: -1, likes: -1 })
        .skip(pagging ? offset : 0)
        .limit(limit)
        .populate([
          { path: 'doctor_profile.specialities', select: ['name'] },
          { path: 'avatar', select: ['url'] },
          { path: 'department', select: ['name'] },
          { path: 'doctor_profile.diploma_img', select: ['url'] },
          { path: 'access_by' },
          { path: 'group', select: ['name'] }
        ]);
      for (var i = 0; i < userInfo.length; i++) {
        if (userInfo[i].avatar) {
          if (userInfo[i].avatar.url.indexOf(url) == -1) {
            userInfo[i].avatar.url = url + userInfo[i].avatar.url;
          }
          Helper.ConsoleLog(userInfo[i].avatar.url);
          userInfo[i].avatar.physical_path = physical_path + userInfo[i].avatar.physical_path;
        }
      }
      return userInfo;
    } catch (error) {
      console.error(error);
      throw new Error(error.message);
    }
  },
  FindOneBylistUsername: function(listUsername, callback) {
    logModel.funcName = 'FindOneByUsername';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call FindOneByUsername!!!', logObj);
    try {
      UserModelDB.find({ username: { $in: listUsername }, root: { $ne: 1 } }, function(err, result) {
        if (err) {
          callback(err, null);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  GetPageCountByOption: function(condition, callback) {
    logModel.funcName = 'GetPageCountByOption';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call GetPageCountByOption!!!', logObj);
    try {
      Helper.ConsoleLog(condition);
      condition.root = { $ne: 1 };
      var query = UserModelDB.find(condition).count(function(err, count) {
        if (err) {
          Helper.ConsoleLog(err);
          callback(err);
          logger.error(err);
          return;
        }
        var pageCount = Math.ceil(count / limit);
        var result = {
          total: count,
          pages: pageCount,
          page_size: limit
        };
        callback(null, result);
      });
    } catch (ex) {
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  UpdateByOption: function(condition, updateQuery, callback) {
    logModel.funcName = 'UpdateByOption';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call UpdateByOption!!!', logObj);
    try {
      var query = UserModelDB.update(condition, updateQuery, function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          callback(err);
          logger.error(err);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  UpdateByOptionPromise: async (condition, updateQuery) => {
    try {
      return await UserModelDB.update(condition, updateQuery);
    } catch (error) {
      console.error(error);
      throw new Error(error.message);
    }
  },
  GetListDoctorOnline: function(list, callback) {
    logModel.funcName = 'GetListDoctorOnline';
    logObj = Helper.NewObjLogType(logModel);
    //logger.info("call GetListDoctorOnline!!!",logObj);
    try {
      var query = UserModelDB.find({ _id: { $in: list }, type: 2 }, { username: 1 });
      query.sort({ priority: -1, likes: -1 });
      //query.populate(subQueryOpt)
      query.exec(function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          callback(err);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  GetListDoctorOnlinePromise: async list => {
    try {
      return await UserModelDB.find({ _id: { $in: list }, type: 2 }, { username: 1 }).sort({ priority: -1, likes: -1 });
    } catch (error) {
      console.error(error);
      throw new Error(error.message);
    }
  },
  UpdateDeviceID: function(id, device_id, callback) {
    logModel.funcName = 'UpdateDeviceID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call UpdateDeviceID!!!', logObj);
    try {
      UserModelDB.update({ _id: id }, { $set: { device_id: device_id } }, function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          callback(err);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  UpdateDeviceIDPromise: async (id, device_id) => {
    try {
      return await UserModelDB.update({ _id: id }, { $set: { device_id: device_id } });
    } catch (error) {
      console.error(error);
      throw new Error(error.message);
    }
  },
  GetDeviceIDByID: function(id, callback) {
    logModel.funcName = 'GetDeviceIDByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call GetDeviceIDByID!!!', logObj);
    try {
      var query = UserModelDB.find({ _id: id }, { device_id: 1 });
      query.exec(function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          callback(err);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  PushNewHisPatientInfo: function(id, his_info, callback) {
    logModel.funcName = 'SavehisPatientID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call SavehisPatientID!!!', logObj);
    try {
      UserModelDB.update({ _id: id }, { $push: { his_info: his_info } }, function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          callback(err);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  UpdateModifiedTimeHisInfo: function(id, his_info, callback) {
    logModel.funcName = 'UpdateModifiedTimeHisInfo';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call UpdateModifiedTimeHisInfo!!!', logObj);
    try {
      his_info.modified_time = Helper.GetCurrentDate();
      Helper.ConsoleLog(his_info.his_id);
      UserModelDB.update(
        { _id: id, 'his_info.his_id': his_info.his_id },
        { $set: { 'his_info.$': his_info } },
        function(err, result) {
          if (err) {
            Helper.ConsoleLog(err);
            callback(err);
            logger.error(err, logObj);
            return;
          }

          callback(null, result);
        }
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  CheckExistHisInfo: function(his_id, callback) {
    logModel.funcName = 'CheckExistHisInfo';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call CheckExistHisInfo!!!', logObj);
    try {
      UserModelDB.find({ 'his_info.his_id': his_id }, function(err, result) {
        if (err) {
          Helper.ConsoleLog(err);
          callback(err);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      callback(ex, null);
      logger.error(ex, logObj);
    }
  },
  ReportUserByOption: function(condition, callback, options) {
    logModel.funcName = 'ReportUserByOption';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call ReportUserByOption!!!', logObj);
    try {
      UserModelDB.count(condition, function(err, result) {
        if (err) {
          callback(err);
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          return;
        }

        callback(null, { count: result });
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      callback(ex);
    }
  },
  FindTokenBySpecicality: function(specicality_id, callback) {
    logModel.funcName = 'FindTokenBySpecicality';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call FindTokenBySpecicality!!!', logObj);
    try {
      UserModelDB.aggregate(
        [
          { $match: { 'doctor_profile.specialities': Helper.ConvertToObjectId(specicality_id) } },
          {
            $unwind: {
              path: '$doctor_profile.specialities',
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $lookup: {
              from: 'firebase_token',
              localField: '_id',
              foreignField: 'user',
              as: 'tokenObj'
            }
          },
          { $unwind: { path: '$tokenObj', preserveNullAndEmptyArrays: true } },
          {
            $group: {
              _id: '$doctor_profile.specialities',
              users: { $push: '$_id' },
              token: { $push: '$tokenObj' },
              count: { $sum: 1 }
            }
          },
          { $match: { _id: Helper.ConvertToObjectId(specicality_id) } },
          {
            $project: {
              'token.token': 1,
              'token.user': 1,
              'token.os': 1
            }
          }
        ],
        function(err, result) {
          if (err) {
            callback(err);
            Helper.ConsoleLog(err);
            logger.error(err, logObj);
            return;
          }

          callback(null, result);
        }
      );
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindByOption: function(condition, callback, options) {
    logModel.funcName = 'FindByOption';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call FindByOption!!!', logObj);
    try {
      UserModelDB.find(condition, function(err, result) {
        if (err) {
          callback(err);
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      //Helper.ResponseFormat(res, false, {}, Error.GetError("003", "Unknown error"))
    }
  },
  UpdateLocationByID: function(userID, location, callback) {
    logModel.funcName = 'UpdateLocationByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call UpdateLocationByID!!!', logObj);
    try {
      UserModelDB.update({ _id: userID }, { $set: { location: location } }, function(err, result) {
        if (err) {
          callback(err);
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindAndUpdateByID: function(id, user, callback) {
    logModel.funcName = 'FindAndUpdateByID';
    logObj = Helper.NewObjLogType(logModel);
    logger.info('call FindAndUpdateByID!!!', logObj);
    try {
      UserModelDB.findByIdAndUpdate({ _id: id }, { $set: user }, { new: true }, function(err, result) {
        if (err) {
          callback(err);
          Helper.ConsoleLog(err);
          logger.error(err, logObj);
          return;
        }

        callback(null, result);
      });
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  FindShipperInfo: async id => {
    let fields = {
        _id: 1,
        status: 1,
        type: 1,
        username: 1,
        created_time: 1,
        modified_time: 1,
        sex: 1,
        first_name: 1,
        last_name: 1,
        "avatar.url": {$concat:[imageConf.url,"","$avatar.url"]},
        birthday: 1,
        address: 1,
        email: 1,
        device_id: 1,
        priority: 1,
        ward: 1,
        district: 1,
        province: 1,
        'shipper_info.vehicle': 1,
        'shipper_info.rating': 1,
        'shipper_info.title': 1
      };

    let conditions = [
      {
        $match: { _id: Helper.ConvertToObjectId(id) }
      },
      {
        $lookup: {
          from: 'images',
          localField: 'avatar',
          foreignField: '_id',
          as: 'avatar'
        }
      },
      { $unwind: { path: '$avatar', preserveNullAndEmptyArrays: true } },
      {
        $project: fields
      },
      {
        $limit: 1
      }
    ];

    try {
      let result = await UserModelDB.aggregate(conditions);
      if (result.length > 0) return result[0];
      return false;
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      return false;
    }
  }
};

module.exports = User;
