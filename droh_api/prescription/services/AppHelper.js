const mysql = require('mysql');
const nconf = require('nconf');
nconf
  .argv()
  .env()
  .file({ file: appRoot + '/config/config.json' });
const mysqlConf = nconf.get('mysql');
const { host, user, password, database } = mysqlConf;
const { redisClient } = require('../../helper/redis_connect');
const connection = mysql.createConnection({
  host,
  user,
  password,
  database
});
const DISCONNECTED_STATE = 'disconnected';
const PAUSE_STATE = 'authenticated';

const _connectToDB = () => {
  return new Promise((resolve, reject) => {
    return connection.connect(function(err) {
      if (err) {
        return reject(err);
      }
      resolve();
    });
  });
};

const _queryPromise = queryString => {
  return new Promise((resolve, reject) => {
    return connection.query(queryString, function(error, results, fields) {
      if (error) {
        return reject(error);
      }
      resolve({
        results,
        fields
      });
    });
  });
};

const _getConnectionState = () => connection.state;

const _saveResultToCache = (encodeSearchString, resData) => {
  return new Promise((resolve, reject) => {
    if (!resData || resData === '') {
      return resolve();
    }
    const expireTime = 60 * 30; // 30 minutes
    const saveData = typeof resData === 'object' ? JSON.stringify(resData) : resData;
    return redisClient.SETEX(encodeSearchString, expireTime, saveData, (err, reply) => {
      if (err) {
        console.error('[_saveResultToCache] fail with error: ', err.message);
      }
      resolve();
    });
  });
};

const _getResultFromCache = encodeSearchString => {
  return new Promise((resolve, reject) => {
    return redisClient.GET(encodeSearchString, (err, reply) => {
      if (err) {
        return resolve(null);
      }
      resolve(reply);
    });
  });
};

const executeSQLQuery = async (queryString, searchDrugString = '') => {
  try {
    const encodedQueryString = encodeURIComponent(searchDrugString);
    // console.log('encodedQueryString', encodedQueryString);
    let finalResult = (await _getResultFromCache(encodedQueryString)) || [];
    if (typeof finalResult === 'string') {
      return JSON.parse(finalResult);
    }
    // console.log('===========> connection state before query: ', _getConnectionState());
    if (_getConnectionState() === DISCONNECTED_STATE) {
      await _connectToDB();
    } else if (_getConnectionState() === PAUSE_STATE) {
      connection.resume();
    }
    const { results, fields } = await _queryPromise(queryString);
    // console.log('===========> connection state after query: ', _getConnectionState());
    if (results instanceof Array && results.length) {
      finalResult = results.map(rsItem => rsItem.proprietary_name.toString().trim());
      await _saveResultToCache(encodedQueryString, finalResult);
    }
    connection.pause();
    return finalResult;
  } catch (error) {
    connection.end();
    throw new Error(error.message);
  }
};

module.exports = {
  executeSQLQuery
};
