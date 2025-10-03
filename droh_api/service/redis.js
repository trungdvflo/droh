// Connect redis 
// redisDemo.js
var redis = require('redis');
var client = null;
var config = require('../config/config.json')
if (config.use_cache) {
    client = redis.createClient(config.redis_port,config.redis_server);
    client.on('connect', function () {
        console.log('Redis client connected');
    });
}


module.exports = {
    SetCacheJson: (key, data,mode,expire) => {
        // data must be object
        mode = mode || 'EX';
        expire = expire || 60*15; //expire after 15p 
        return new Promise((resolve, reject) => {
            if(!config.use_cache)
                return resolve(true);
            client.SET(key, JSON.stringify(data),'EX',60*15)
            resolve(true)
        })
    },
    GeTCacheJson: (key) => {
        return new Promise((resolve, reject) => {
            try {
                if(!config.use_cache)
                    return resolve(false);

                client.GET(key, function (err, result) {
                    if (err)
                        return reject(err);
                    try{
                        console.log(result)
                        if (result)
                            resolve(JSON.parse(result))

                        resolve(null)
                    }catch(ex){
                        reject(new Error('Can not parse data'))
                        console.error(ex)
                        //reject(ex);
                    }
                   
                })
            } catch (ex) {
                console.error(ex);
                reject(ex);
            }
        })
    },
    RemoveCache : (key) => {
        return new Promise((resolve,reject)=>{
            if(!config.use_cache)
                return resolve(true);
            
            client.DEL(key) 
        })
    }
}