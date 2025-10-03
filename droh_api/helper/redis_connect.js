const Redis = require("redis");
const { ResponseFormat, exceptionHandler } = require("./helper");
const config = require('../config/config.json')
const REDIS_HOST = config.redis_server || '127.0.0.1';
const REDIS_PORT = config.redis_port || 6379;

const redisClient = Redis.createClient({
  host: REDIS_HOST,
  port: REDIS_PORT
});

const durationList = {
  ONE_MINUTE: 60, // 60 second
  ONE_HOUR: 60 * 60,
  ONE_DAY: 60 * 60 * 24
};

const getClearRoute = req => {
  let route = req.originalUrl;
  const params = req.params;
  route = route.indexOf("?") >= 0 ? route.split("?")[0] : route;
  if (Object.keys(params).length) {
    const paramKeys = Object.keys(params);
    route = route.split(`/${params[paramKeys[0]]}`)[0];
  }
  return route;
};

const redisKeyWithParam = (redisKey, params, paramType = "param") => {
  if (Object.keys(params).length) {
    const paramKeys = Object.keys(params);
    paramKeys.forEach(pKey => {
      if (paramType === "param") {
        redisKey += `_p${pKey.toUpperCase()}:${params[pKey].toString()}`;
      } else if (paramType === "query") {
        redisKey += `_q${pKey.toUpperCase()}:${params[pKey].toString()}`;
      }
    });
  }
  return redisKey;
};

const cacheByUserId = async (req, res, next) => {
  try {
    const user = req.user;
    const route = getClearRoute(req);
    const params = req.params;
    const query = req.query;
    let redisKey = `user:${user._id.toString()}_route:${route}`;
    redisKey = redisKeyWithParam(redisKey, params, "param");
    redisKey = redisKeyWithParam(redisKey, query, "query");
    console.log("----redisKey", redisKey);
    let redisData = await getValueFromKey(redisKey);
    if (redisData && typeof redisData === "string") {
      console.log("------FROM CACHE !");
      redisData = JSON.parse(redisData);
      return ResponseFormat(res, true, redisData);
    }
    req.redisKey = redisKey;
    next();
  } catch (error) {
    console.error("[cacheWithUserId]", error);
    exceptionHandler(res, error);
  }
};

const cacheForAllUser = async (req, res, next) => {
  try {
    const route = getClearRoute(req);
    const params = req.params;
    const query = req.query;
    let redisKey = `route:${route}`;
    redisKey = redisKeyWithParam(redisKey, params, "param");
    redisKey = redisKeyWithParam(redisKey, query, "query");
    console.log("----redisKey", redisKey);
    let redisData = await getValueFromKey(redisKey);
    if (redisData && typeof redisData === "string") {
      console.log("------FROM CACHE !");
      redisData = JSON.parse(redisData);
      return ResponseFormat(res, true, redisData);
    }
    req.redisKey = redisKey;
    next();
  } catch (error) {
    console.error("[cacheWithUserId]", error);
    exceptionHandler(res, error);
  }
};

const getKeyByParam = (key, params) => {
  if (typeof params === "object" && params !== null && Object.keys(params).length) {
    Object.keys(params).forEach(paramKey => {
      key += `/${params[paramKey]}`;
    });
  }
  return key;
};

const redisMiddleware = async (req, res, next) => {
  try {
    const requestRoute = req.originalUrl;
    const params = req.params;
    console.log("-----requestRoute", requestRoute);
    const redisKey = getKeyByParam(requestRoute, params);
    console.log("-----redisKey", redisKey);
    let redisData = await getValueFromKey(redisKey);
    if (redisData && typeof redisData === "string") {
      console.log("------FROM CACHE !");
      redisData = JSON.parse(redisData);
      return ResponseFormat(res, true, redisData);
    }
    req.redisKey = redisKey;
    next();
  } catch (error) {
    exceptionHandler(res, error);
  }
};

const getValueFromKey = redisKey => {
  return new Promise((resolve, reject) => {
    return redisClient.get(redisKey, (err, reply) => {
      if (err) {
        return reject(err);
      }
      resolve(reply);
    });
  });
};

const setValueFromKey = (redisKey, redisValue, duration = null) => {
  // duration => seconds
  return new Promise((resolve, reject) => {
    if (duration && typeof duration === "number") {
      return redisClient.set(redisKey, JSON.stringify(redisValue), "EX", duration, (err, reply) => {
        if (err) {
          return reject(err);
        }
        resolve(reply);
      });
    }
    return redisClient.set(redisKey, JSON.stringify(redisValue), (err, reply) => {
      if (err) {
        return reject(err);
      }
      resolve(reply);
    });
  });
};

const clearDataByKey = redisKey => {
  return new Promise((resolve, reject) => {
    return redisClient.del(redisKey, (err, reply) => {
      if (err) {
        return reject(err);
      }
      resolve(reply);
    });
  });
};

const scanAllKey = () => {
  return new Promise((resolve, reject) => {
    return redisClient.scan("0", (err, reply) => {
      if (err) {
        return reject(err);
      }
      resolve(reply[1]);
    });
  });
};

const scanAllKeyByRegex = regex => {
  return new Promise((resolve, reject) => {
    return redisClient.scan("0", "MATCH", `*${regex}*`, (err, reply) => {
      if (err) {
        return reject(err);
      }
      resolve(reply[1]);
    });
  });
};

module.exports = {
  redisClient,
  scanAllKey,
  scanAllKeyByRegex,
  cacheByUserId,
  cacheForAllUser,
  getValueFromKey,
  getKeyByParam,
  setValueFromKey,
  clearDataByKey,
  durationList
};
