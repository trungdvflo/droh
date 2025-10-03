// Connect redis
// redisDemo.js
var redis = require('redis');
var client = null;
var config = require('../config/config.json');
if (config.use_cache) {
  client = redis.createClient(config.redis_port, config.redis_server);
  client.on('connect', function() {
    console.log('Redis client connected');
  });
}

module.exports = {
  SetCacheJson: (key, data, expire) => {
    // data must be object
    var expire = isNaN(expire) ? 120 : expire;
    // console.log("SET KEY CACHE ==", key, data, parseInt(expire) )
    return new Promise((resolve, reject) => {
      if (!config.use_cache) return resolve(true);

      if (data && typeof data == 'object') data = JSON.stringify(data);

      //   console.log('SET KEY CACHE typeof data', data);
      client.set(key, data, 'EX', expire, function(err, reply) {
        // This will either result in an error (flush parameter is set to true)
        // or will silently fail and this callback will not be called at all (flush set to false)

        if (err) {
          console.error(err);
          return reject(err);
        }

        resolve(reply);
      });
    });
  },
  GeTCacheJson: key => {
    // console.log('GET KEY CACHE ==', key);
    return new Promise((resolve, reject) => {
      try {
        if (!config.use_cache) return resolve(false);

        client.get(key, function(err, result) {
          if (err) return reject(err);

          resolve(JSON.parse(result));
        });
      } catch (ex) {
        console.error(ex);
        reject(ex);
      }
    });
  },
  RemoveCache: key => {
    return new Promise((resolve, reject) => {
      if (!config.use_cache) return resolve(true);

      client.DEL(key);
    });
  },
  ChangeObjTo: function(params) {
    try {
      //   console.log(params);
      var redisKey = '';
      for (let key in params) {
        // console.log(params[key]);
        redisKey += `_p${key.toUpperCase()}:${params[key]}`;
      }

      return redisKey;
    } catch (ex) {
      console.error(ex);
      return false;
    }
  }
};
