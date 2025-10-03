/**
 * Created by Admin on 4/22/2017.
 */
try {
    var fs = require('fs');
    var nconf = require('nconf');
    var Helper = require('./helper');
    var logger = require('../helper/logger');
    var logHelper = {
        funcName: "",
        fileName: "transaction",
        type: "transaction"
    }
    var logObj = "";
    var mysql = require('mysql');
    nconf.argv()
        .env()
        .file({ file: appRoot + '/config/config.json' });

    var mysqlInfo = {
        host: "localhost",
        user: "root",
        password: "12345678",
        database: "bvhd"
    }

    var mysqlConf = nconf.get("mysql");
    if (mysqlConf) {
        mysqlInfo.host = mysqlConf.host;
        mysqlInfo.user = mysqlConf.user;
        mysqlInfo.password = mysqlConf.password;
        mysqlInfo.database = mysqlConf.database;
    }

    var connection = mysql.createConnection({
        host: mysqlInfo.host,
        user: mysqlInfo.user,
        password: mysqlInfo.password,
        database: mysqlInfo.database
    });

    var mysql = require('mysql');

    var pool = mysql.createPool({
        connectionLimit : 10,
        host: mysqlInfo.host,
        user: mysqlInfo.user,
        password: mysqlInfo.password,
        database: mysqlInfo.database,
        timeout: 5000000, // 
    });

    pool.query('SELECT 1 + 1 AS solution', function (error, results, fields) {
        if (error){ console.log(error); return };
        console.log('connect to database success');
    });

    var CreateConnect = function () {
        pool = mysql.createPool({
            connectionLimit : 10,
            host: mysqlInfo.host,
            user: mysqlInfo.user,
            password: mysqlInfo.password,
            database: mysqlInfo.database,
            timeout: 5000000, // 
        });

        /*connection = mysql.createConnection({
            host: mysqlInfo.host,
            user: mysqlInfo.user,
            password: mysqlInfo.password,
            database: mysqlInfo.database
        });*/

        pool.on('connection', function (connection) {
            Helper.ConsoleLog("Connect to mysql database success !!!");
        });

        /*connection.connect(function (err) {
            try {
                logHelper.funcName = "MySQL connection";
                logObj = Helper.NewObjLogType(logHelper);
                logger.info("MySQL connection!!!", logObj);
                if (err) {
                    //Helper.ConsoleLog("Connect to mysql database fail !!!");
                    //Helper.ConsoleLog(err);
                    logger.error(err, logObj);
                    setTimeout(function () {
                        CreateConnect();
                    }, 5000);
                    return
                }

                Helper.ConsoleLog("Connect to mysql database success !!!");
            } catch (ex) {
                Helper.ConsoleLog("Connect to mysql database exception !!!");
                logger.error(ex, logObj);
                setTimeout(function () {
                    CreateConnect();
                }, 5000);
            }
        })*/
    }

    CreateConnect();

    var Connection = {
        Query: function (sql, param, callback) {
            logHelper.funcName = "MySQL Query";
            logObj = Helper.NewObjLogType(logHelper);
            logger.info("MySQL Query!!!", logObj);
            try {
                if (!sql) {
                    Helper.ConsoleLog("SQL must not be undefined");
                    logger.error("SQL must not be undefined", logObj);
                    callback("SQL must not be undefined")
                    return
                }
                if (!callback && !param) {
                    callback("param invaliad");
                    logger.error("param invaliad", logObj);
                    return
                }
                if (!callback) {
                    callback = param
                    param = [];
                }

                /*connection = mysql.createConnection({
                    host: mysqlInfo.host,
                    user: mysqlInfo.user,
                    password: mysqlInfo.password,
                    database: mysqlInfo.database
                });*/

                pool.getConnection(function(err, connection) {
                    // Use the connection
                    connection.query(sql, param, function (err, result) {
                        if (err) {
                            callback(err);
                            logger.error(err, logObj);;
                            return;
                        }

                        //connection.end();
                        callback(null, result);
                        connection.release();

                    })
                  });

                /*pool.query(sql, param, function (err, result) {
                    if (err) {
                        callback(err);
                        logger.error(err, logObj);;
                        return;
                    }

                    //connection.end();
                    callback(null, result);

                })*/

                /*connection.connect(function (err) {
                    try {
                        if (err) {
                            Helper.ConsoleLog("Connect to mysql database fail !!!");
                            logger.error(err, logObj);
                            callback(err);
                            return
                        }

                        connection.query(sql, param, function (err, result) {
                            if (err) {
                                callback(err);
                                logger.error(err, logObj);;
                                return;
                            }

                            //connection.end();
                            callback(null, result);

                        })
                    } catch (ex) {
                        Helper.ConsoleLog("Connect to mysql database exception !!!");
                        logger.error(ex, logObj);
                        callback(ex);
                    }
                })*/
            } catch (ex) {
                callback(ex);
                logger.error(ex, logObj);
            }
        }
    }
} catch (ex) {
    Helper.ConsoleLog(ex);
}

module.exports = Connection
