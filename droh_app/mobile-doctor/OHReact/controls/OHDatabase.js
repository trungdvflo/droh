/**
 * Created by DQV on 01/04/17.
 */
'use strict';
var OHConfig = require('./OHConfig');
//var OHReactToNative = require('../native/OHReactToNative');
var React = require('react');
var ReactNative = require('react-native');
var Dimensions = require('Dimensions');
var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
var {
    Alert,
    AlertIOS,
    Platform,
    DeviceEventEmitter,
} = ReactNative;

let databaseSize = 20000;

String.prototype.replaceAll = function (search, replacement) {
    var target = this;
    return target.split(search).join(replacement);
};

var SQLite = require('react-native-sqlite-storage');

var OHDatabase = {

    errorCB(err) {
        console.log("SQL Error: " + err);
    },

    successCB() {
        console.log("SQL executed fine");
    },

    openCB() {
        console.log("Database OPENED");
    },

    dropParams: function() {
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('DROP TABLE IF EXISTS Params');
        }, function(error) {
            console.log('transaction error: ' + error.message);
        }, function() {
            console.log('transaction ok');
        });
    },

    dropDatabase: function() {
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('DROP TABLE IF EXISTS Params');
            tx.executeSql('DROP TABLE IF EXISTS UserInfo');
            tx.executeSql('DROP TABLE IF EXISTS Notification');
            tx.executeSql('DROP TABLE IF EXISTS Messages');
            tx.executeSql('DROP TABLE IF EXISTS MessagesNew');
        }, function(error) {
            console.log('transaction error: ' + error.message);
        }, function() {
            console.log('transaction ok');
        });
    },

    key: "",
    value: "",

    insertParams: function(key, value,callback = null) {
        this.key = key;
        this.value = value;
        this.callback=callback;
        var Me = this;
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            //tx.executeSql('DROP TABLE IF EXISTS Params');
            tx.executeSql('CREATE TABLE IF NOT EXISTS Params (key text, value text)');
            tx.executeSql('SELECT value FROM Params WHERE key = (?)', [Me.key], (tx, results) => {
                console.log("Query completed");

                var len = results.rows.length;

                if(len == 0) {

                    tx.executeSql('INSERT INTO Params (key, value) VALUES (?,?)', [Me.key, Me.value], function(tx, resultSet) {
                        console.log('resultSet.insertId: ' + resultSet.insertId);
                        console.log('resultSet.rowsAffected: ' + resultSet.rowsAffected);
                        if(Me.callback){
                            Me.callback(true);
                            console.log("OHDatabase.js-callback not null");
                        }else {
                            console.log("OHDatabase.js-callback null");
                        }
                    }, function(tx, error) {
                        console.log('INSERT error: ' + error.message);
                        if(Me.callback){
                            console.log("OHDatabase.js-callback not null");
                            Me.callback(false);
                        }else {
                            console.log("OHDatabase.js-callback null");
                        }
                    });

                } else {

                    tx.executeSql('UPDATE Params set value = (?) WHERE key = (?)', [Me.value, Me.key], function(tx, resultSet) {
                        console.log('resultSet.insertId: ' + resultSet.insertId);
                        console.log('resultSet.rowsAffected: ' + resultSet.rowsAffected);
                        if(Me.callback){
                            console.log("OHDatabase.js-callback not null");
                            Me.callback(true);
                        }else {
                            console.log("OHDatabase.js-callback null");
                        }
                    }, function(tx, error) {
                        console.log('INSERT error: ' + error.message);
                        if(Me.callback){
                            console.log("OHDatabase.js-callback not null");
                            Me.callback(false);
                        }else {
                            console.log("OHDatabase.js-callback null");
                        }
                    });

                }

            });

        }, function(error) {
            console.log('transaction error: ' + error.message);
            if(Me.callback){
                Me.callback(false);
            }
        }, function() {
            console.log('transaction ok');
        });

    },

    selectParams: function(key, valueCB) {

        this.key = key;
        var Me = this;

        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('SELECT value FROM Params WHERE key = (?)', [Me.key], (tx, results) => {
                console.log("Query completed");

                var result = "";

                var len = results.rows.length;

                console.log("Query len:" + len);

                if(len == 0) {
                } else {
                    var row = "";
                    for (let i = 0; i < len; i++) {
                        row = results.rows.item(i);
                        console.log('Username:' + JSON.stringify(row));
                    }
                    if(row != "") {
                        result = row.value;
                    } else {
                    }
                }
                valueCB(result);
            });
        }, function(error) {
            console.log('transaction error: ' + error.message);
            valueCB("");
        }, function() {
            console.log('transaction ok');
        });

    },

    deleteTable(tableName,callback){
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('DELETE FROM '+tableName);
            if(callback){
                callback(true);
            }
        }, function(error) {
            console.log('transaction error: ' + error.message);
            callback("");
        }, function() {
            console.log('transaction ok');
        });
    },

    getListUsagePhysics(valueCB){
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('SELECT * FROM UsagePhysics', [], (tx, results) => {
                var len = results.rows.length;
                console.log("OHDatabase.js-getListUsagePhysics-transaction-Query completed "+len+" -- "+ JSON.stringify(results));

                if(valueCB && len > 0){
                    valueCB(results.rows.raw());
                }else {
                    valueCB(null);
                }
            });
        }, function(error) {
            console.log('transaction error: ' + error.message);
            valueCB("");
        }, function() {
            console.log('transaction ok');
        });
    },

    insertListUsagePhysics: function(dataUsagePhysics,callback){
        try{
            var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
            db.transaction(function(tx) {
                tx.executeSql('CREATE TABLE IF NOT EXISTS UsagePhysics (id text, key text, value text, status text, vi_title text, en_title text)');
                tx.executeSql('DELETE FROM UsagePhysics');

                for (const item of dataUsagePhysics){
                    let arr =[
                        item.enumeration_id,
                        item.key,
                        item.value,
                        item.status,
                        item.vi_title,
                        item.en_title,
                    ];
                    tx.executeSql('INSERT INTO UsagePhysics (id, key, value, status, vi_title, en_title) VALUES (?,?,?,?,?,?)', arr, function(tx, resultSet) {
                        console.log("OHDatabase.js-insertListUsagePhysics-INSERT INTO-resultSet: "+ JSON.stringify(resultSet));

                    }, function(tx, error) {

                    });
                }
                if(callback){
                    console.log("OHDatabase.js-callback not null");
                    callback(true);
                }else {
                    console.log("OHDatabase.js-callback null");
                }
            }, function(error) {
                console.log('transaction error: ' + error.message);
                if(callback){
                    console.log("OHDatabase.js-callback not null");
                    callback(false);
                }else {
                    console.log("OHDatabase.js-callback null");
                }
            }, function() {
                console.log('transaction ok');
                if(callback){
                    console.log("OHDatabase.js-callback not null");
                    callback(false);
                }else {
                    console.log("OHDatabase.js-callback null");
                }
            });
        } catch (ex){
            console.log("OHDatabase.js-OHDatabase-insertListUsagePhysics-ex: "+ JSON.stringify(ex),true);
        }
    },

    getListUnitsPhysics(valueCB){
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('SELECT * FROM UnitsPhysics', [], (tx, results) => {
                var len = results.rows.length;
                console.log("OHDatabase.js-getListUnitsPhysics-transaction-Query completed "+len+" -- "+ JSON.stringify(results));

                if(valueCB && len > 0){
                    valueCB(results.rows.raw());
                }else {
                    valueCB(null);
                }
            });
        }, function(error) {
            console.log('transaction error: ' + error.message);
            valueCB("");
        }, function() {
            console.log('transaction ok');
        });
    },

    insertListUnitsPhysics: function(dataUnitsPhysics,callback){
        try{
            var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
            db.transaction(function(tx) {
                tx.executeSql('CREATE TABLE IF NOT EXISTS UnitsPhysics (id text, key text, value text, status text, vi_title text, en_title text)');
                tx.executeSql('DELETE FROM UnitsPhysics');

                for (const item of dataUnitsPhysics){
                    let arr =[
                        item.enumeration_id,
                        item.key,
                        item.value,
                        item.status,
                        item.vi_title,
                        item.en_title,
                    ];
                    tx.executeSql('INSERT INTO UnitsPhysics (id, key, value, status, vi_title, en_title) VALUES (?,?,?,?,?,?)', arr, function(tx, resultSet) {
                        console.log("OHDatabase.js-insertListUnitsPhysics-INSERT INTO-resultSet: "+ JSON.stringify(resultSet));

                    }, function(tx, error) {

                    });
                }
                if(callback){
                    console.log("OHDatabase.js-callback not null");
                    callback(true);
                }else {
                    console.log("OHDatabase.js-callback null");
                }
            }, function(error) {
                console.log('transaction error: ' + error.message);
                if(callback){
                    console.log("OHDatabase.js-callback not null");
                    callback(false);
                }else {
                    console.log("OHDatabase.js-callback null");
                }
            }, function() {
                console.log('transaction ok');
                if(callback){
                    console.log("OHDatabase.js-callback not null");
                    callback(false);
                }else {
                    console.log("OHDatabase.js-callback null");
                }
            });
        } catch (ex){
            console.log("OHDatabase.js-OHDatabase-insertListUnitsPhysics-ex: "+ JSON.stringify(ex),true);
        }
    },

    insertUserInfo: function(username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar, createdTime, modifiedTime, graduationYear, doctorTitle, diplomaImg, specialities) {
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            //tx.executeSql('DROP TABLE IF EXISTS Params');
            tx.executeSql('CREATE TABLE IF NOT EXISTS UserInfo (username text, firstname text, lastname text, sex text, email text, birthday text, type text, address text, ward text, district text, province text, avatar text)');
            // tx.executeSql('ALTER TABLE UserInfo ADD ward text;');
            // tx.executeSql('ALTER TABLE UserInfo ADD district text;');
            // tx.executeSql('ALTER TABLE UserInfo ADD province text;');
            tx.executeSql('SELECT * FROM UserInfo', [], (tx, results) => {
                console.log("Query completed");

                var len = results.rows.length;
                let arr =[username ,firstname, lastname, sex, email, birthday, type, address, avatar?avatar.url:"", createdTime, modifiedTime, graduationYear, doctorTitle,diplomaImg?JSON.stringify(diplomaImg):"", specialities];
                if(len == 0) {

                    tx.executeSql('INSERT INTO UserInfo (username ,firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar, createdTime, modifiedTime, graduationYear, doctorTitle, diplomaImg, specialities) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', arr, function(tx, resultSet) {
                        console.log('resultSet.insertId: ' + resultSet.insertId);
                        console.log('resultSet.rowsAffected: ' + resultSet.rowsAffected);
                    }, function(tx, error) {
                        console.log('INSERT error: ' + error.message);
                    });

                } else {

                    tx.executeSql('UPDATE UserInfo set username = (?), firstname = (?), lastname = (?), sex = (?), email = (?), birthday = (?), type = (?), address = (?), ward = (?), district = (?), province = (?), status = (?), avatar = (?), createdTime = (?), modifiedTime = (?), graduationYear = (?), doctorTitle = (?), diplomaImg = (?), specialities = (?)',arr, function(tx, resultSet) {
                        console.log('resultSet.insertId: ' + resultSet.insertId);
                        console.log('resultSet.rowsAffected: ' + resultSet.rowsAffected);
                    }, function(tx, error) {
                        console.log('INSERT error: ' + error.message);
                    });

                }

            });

        }, function(error) {
            console.log('transaction error: ' + error.message);
        }, function() {
            console.log('transaction ok');
        });

    },

    insertUserInfoObject: function(objUserInfo,callback){
        try{
            console.log("insertUserInfoObject-objUserInfo: "+JSON.stringify(objUserInfo));
            this.objUserInfo= objUserInfo;
            this.callback = callback;
            var Me = this;
            var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
            db.transaction(function(tx) {
                tx.executeSql('CREATE TABLE IF NOT EXISTS UserInfo (username text, firstname text, lastname text, sex text, email text, birthday text, type text, address text, ward text, district text, province text, status text, avatar text, createdTime text, modifiedTime text, graduationYear text, doctorTitle text, diplomaImg text, specialities text, diploma text, intro text, work_at text, certificate text, certificateImg text)');
                tx.executeSql("PRAGMA table_info (UserInfo)",[], (tx, res) => {
                    if (res.rows.length<22) {
                        tx.executeSql("ALTER TABLE UserInfo ADD COLUMN diploma TEXT default null");
                        tx.executeSql("ALTER TABLE UserInfo ADD COLUMN intro TEXT default null");
                        tx.executeSql("ALTER TABLE UserInfo ADD COLUMN work_at TEXT default null");
                    }
                    tx.executeSql('SELECT * FROM UserInfo', [], (tx, results) => {
                    var len = results.rows.length;
                    console.log("OHDatabase.js-insertUserInfoObject-transaction-Query completed "+len);

                    var username = (Me.objUserInfo && Me.objUserInfo.username) ? Me.objUserInfo.username : "";
                    var firstname = (Me.objUserInfo && Me.objUserInfo.first_name) ? Me.objUserInfo.first_name : "";
                    var lastname = (Me.objUserInfo && Me.objUserInfo.last_name) ? Me.objUserInfo.last_name : "";
                    var sex = (Me.objUserInfo && Me.objUserInfo.sex) ? Me.objUserInfo.sex : "";
                    var email = (Me.objUserInfo && Me.objUserInfo.email) ? Me.objUserInfo.email : "";
                    var birthday = (Me.objUserInfo && Me.objUserInfo.birthday) ? Me.objUserInfo.birthday : "";
                    var type = (Me.objUserInfo && Me.objUserInfo.type) ? Me.objUserInfo.type : "";
                    var address = (Me.objUserInfo && Me.objUserInfo.address) ? Me.objUserInfo.address : "";
                    var ward = (Me.objUserInfo && Me.objUserInfo.ward && Me.objUserInfo.ward.ward_id) ? Me.objUserInfo.ward.ward_id : "";
                    var district = (Me.objUserInfo && Me.objUserInfo.district && Me.objUserInfo.district.district_id) ? Me.objUserInfo.district.district_id : "";
                    var province = (Me.objUserInfo && Me.objUserInfo.province && Me.objUserInfo.province.province_id) ? Me.objUserInfo.province.province_id : "";
                    var status = (Me.objUserInfo && Me.objUserInfo.status) ? Me.objUserInfo.status : "";
                    var avatar = (Me.objUserInfo && Me.objUserInfo.avatar) ? Me.objUserInfo.avatar.url : "";
                    var createdTime = (Me.objUserInfo && Me.objUserInfo.created_time) ? Me.objUserInfo.created_time : "";
                    var modifiedTime = (Me.objUserInfo && Me.objUserInfo.modified_time) ? Me.objUserInfo.modified_time : "";
                    var graduationYear = (Me.objUserInfo &&  Me.objUserInfo.doctor_profile && Me.objUserInfo.doctor_profile.graduation_year) ? Me.objUserInfo.doctor_profile.graduation_year : "";
                    var doctorTitle = (Me.objUserInfo && Me.objUserInfo.doctor_profile && Me.objUserInfo.doctor_profile.doctor_title) ? Me.objUserInfo.doctor_profile.doctor_title : "";
                    var diplomaImg = (Me.objUserInfo && Me.objUserInfo.doctor_profile && Me.objUserInfo.doctor_profile.diploma_img) ? JSON.stringify(Me.objUserInfo.doctor_profile.diploma_img) : "";
                    var specialities = (Me.objUserInfo && Me.objUserInfo.doctor_profile && Me.objUserInfo.doctor_profile.specialities) ? JSON.stringify(Me.objUserInfo.doctor_profile.specialities) : "";
                    var diploma = (Me.objUserInfo && Me.objUserInfo.doctor_profile && Me.objUserInfo.doctor_profile.diploma) ? JSON.stringify(Me.objUserInfo.doctor_profile.diploma) : "";
                    var intro = (Me.objUserInfo && Me.objUserInfo.doctor_profile && Me.objUserInfo.doctor_profile.intro) ? JSON.stringify(Me.objUserInfo.doctor_profile.intro) : "";
                    var work_at = (Me.objUserInfo && Me.objUserInfo.doctor_profile && Me.objUserInfo.doctor_profile.work_at) ? JSON.stringify(Me.objUserInfo.doctor_profile.work_at) : "";

                    var certificate = (Me.objUserInfo && Me.objUserInfo.doctor_profile && Me.objUserInfo.doctor_profile.practice_certificate) ? Me.objUserInfo.doctor_profile.practice_certificate : "";
                    var certificateImg = (Me.objUserInfo && Me.objUserInfo.doctor_profile && Me.objUserInfo.doctor_profile.practice_certificate_img) ? JSON.stringify(Me.objUserInfo.doctor_profile.practice_certificate_img) : "";

                    let arr =[username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar, createdTime, modifiedTime, graduationYear, doctorTitle, diplomaImg, specialities, diploma, intro, work_at, certificate, certificateImg];
                    console.log("insertUserInfoObject-arr: "+JSON.stringify(arr));
                    if(len == 0) {
                        tx.executeSql('INSERT INTO UserInfo (username ,firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar, createdTime, modifiedTime, graduationYear, doctorTitle, diplomaImg, specialities, diploma, intro, work_at, certificate, certificateImg) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', arr, function(tx, resultSet) {
                            console.log("OHDatabase.js-insertUserInfoObject-INSERT INTO-resultSet: "+ JSON.stringify(resultSet));
                            if(Me.callback){
                                console.log("OHDatabase.js-callback not null");
                                Me.callback(true);
                            }else {
                                console.log("OHDatabase.js-callback null");
                            }
                        }, function(tx, error) {
                            console.log('INSERT error: ' + error.message);
                            if(Me.callback){
                                console.log("OHDatabase.js-callback not null");
                                Me.callback(false);
                            }else {
                                console.log("OHDatabase.js-callback null");
                            }
                        });

                    } else {
                        tx.executeSql('UPDATE UserInfo set username = (?), firstname = (?), lastname = (?), sex = (?), email = (?), birthday = (?), type = (?), address = (?), ward = (?), district = (?), province = (?), status = (?), avatar = (?), createdTime = (?), modifiedTime = (?), graduationYear = (?), doctorTitle = (?), diplomaImg = (?), specialities = (?), diploma = (?), intro = (?), work_at = (?), certificate = (?), certificateImg = (?)',  arr, function(tx, resultSet) {
                            console.log("OHDatabase.js-insertUserInfoObject-UPDATE-resultSet: "+ JSON.stringify(resultSet));
                            if(Me.callback){
                                console.log("OHDatabase.js-callback not null");
                                Me.callback(true);
                            }else {
                                console.log("OHDatabase.js-callback null");
                            }
                        }, function(tx, error) {
                            console.log('UPDATE error: ' + error.message);
                            if(Me.callback){
                                console.log("OHDatabase.js-callback not null");
                                Me.callback(false);
                            }else {
                                console.log("OHDatabase.js-callback null");
                            }
                        });
                    }
                  });
                });

            }, function(error) {
                console.log('transaction error: ' + error.message);
                if(Me.callback){
                    console.log("OHDatabase.js-callback not null");
                    Me.callback(false);
                }else {
                    console.log("OHDatabase.js-callback null");
                }
            }, function() {
                console.log('transaction ok');
                if(Me.callback){
                    console.log("OHDatabase.js-callback not null");
                    //Me.callback(false);
                }else {
                    console.log("OHDatabase.js-callback null");
                }
            });
        } catch (ex){
            console.log("OHDatabase.js-OHDatabase-insertUserInfoObject-ex: "+ JSON.stringify(ex),true);
        }
    },

    selectUserInfoObject: function (valueCB) {
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('SELECT * FROM UserInfo', [], (tx, results) => {
                var len = results.rows.length;
                console.log("OHDatabase.js-selectUserInfo-transaction-Query completed "+len+" -- "+ JSON.stringify(results));

                if(valueCB && len > 0){
                    valueCB(results.rows.item(0));
                }else {
                    valueCB(null);
                }
            });
        }, function(error) {
            console.log('transaction error: ' + error.message);
            valueCB("");
        }, function() {
            console.log('transaction ok');
        });
    },

    selectUserInfo: function(valueCB) {
        this.selectUserInfoObject((result)=>{
            var username = "";
            var firstname = "";
            var lastname = "";
            var sex = "";
            var email = "";
            var birthday = "";
            var type = "";
            var address = "";
            var ward = "";
            var district = "";
            var province = "";
            var status = "";
            var avatar = "";
            var createdTime = "";
            var modifiedTime = "";
            var graduationYear = "";
            var doctorTitle = "";
            var diplomaImg = "";
            var specialities = "";
            var diploma="";
            var intro="";
            var work_at="";
            var certificate="";
            var certificateImg="";

            if(result && result != null){
                username = result.username;
                firstname = result.firstname;
                lastname = result.lastname;
                sex = result.sex;
                email = result.email;
                birthday = result.birthday;
                type = result.type;
                address = result.address;
                ward = result.ward;
                district = result.district;
                province = result.province;
                status = result.status;
                avatar = result.avatar;
                createdTime = result.createdTime;
                modifiedTime = result.modifiedTime;
                graduationYear = result.graduationYear;
                doctorTitle = result.doctorTitle;
                diplomaImg = result.diplomaImg;
                specialities = result.specialities;
                diploma=result.diploma;
                intro=result.intro;
                work_at=result.work_at;
                certificate=result.certificate;
                certificateImg=result.certificateImg;
            }

            if(valueCB)
                valueCB(username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, status, avatar, createdTime, modifiedTime, graduationYear, doctorTitle, diplomaImg, specialities, diploma, intro, work_at, certificate, certificateImg);
        });
    },

    idNoti: "",
    titleNoti: "",
    bodyNoti: "",
    typeNoti: "",
    extraNoti: "",
    timeNoti: "",
    isreadedNoti: "",

    insertNotifition: function(idNoti, titleNoti, bodyNoti, typeNoti, extraNoti, timeNoti, isreadedNoti) {

        this.idNoti = idNoti;
        this.titleNoti = titleNoti;
        this.bodyNoti = bodyNoti;
        this.typeNoti = typeNoti;
        this.extraNoti = extraNoti;
        this.timeNoti = timeNoti;
        this.isreadedNoti = isreadedNoti;

        var Me = this;
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            //tx.executeSql('DROP TABLE IF EXISTS Params');
            tx.executeSql('CREATE TABLE IF NOT EXISTS Notification (title text, body text, type text, extra text, time text, isreaded text)');
            tx.executeSql('INSERT INTO Notification (id, title, body, type, extra, time) VALUES (?,?,?,?,?,?,?)', [Me.idNoti, Me.titleNoti, Me.bodyNoti, Me.typeNoti, Me.extraNoti, Me.timeNoti, Me.isreadedNoti], function(tx, resultSet) {
                console.log('resultSet.insertId: ' + resultSet.insertId);
                console.log('resultSet.rowsAffected: ' + resultSet.rowsAffected);
            }, function(tx, error) {
                console.log('INSERT error: ' + error.message);
            });
        }, function(error) {
            console.log('transaction error: ' + error.message);
        }, function() {
            console.log('transaction ok');
        });

    },

    selectNotifition: function(valueCB) {
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", databaseSize, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('SELECT * FROM Notification', [], (tx, results) => {
                console.log("Query completed");

                var len = results.rows.length;

                console.log("Query len:" + len);

                var arrayResult = [];

                if(len == 0) {
                } else {
                    var row = "";
                    for (let i = 0; i < len; i++) {
                        row = results.rows.item(i);
                        arrayResult.push(row);
                        console.log('Username:' + JSON.stringify(row));
                    }
                }
                valueCB(arrayResult);
            });
        }, function(error) {
            console.log('transaction error: ' + error.message);
            valueCB("");
        }, function() {
            console.log('transaction ok');
        });
    },

    makeReadNotiById: function(time, valueCB) {
        this.timeNoti = time;
        var Me = this;
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('UPDATE Notification set isreaded = (?), isseen = (?) WHERE time = (?)', ["1", "1", Me.timeNoti.toString()], (tx, results) => {
              valueCB(true)
            });
        }, function(error) {
            console.log('transaction error: ' + error.message);
            valueCB(false);
        }, function() {
            console.log('transaction ok');
        });
    },

    makeAllNotiReaded: function(valueCB) {
      var Me = this;
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('UPDATE Notification set isreaded = (?), isseen = (?)', ["1", "1"], (tx, results) => {
              valueCB(true)
            });
        }, function(error) {
            console.log('transaction error: ' + error.message);
            valueCB(false);
        }, function() {
            console.log('transaction ok');
        });
    },

    makeAllNotiSeen: function(valueCB) {
        var Me = this;
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('UPDATE Notification set isseen = (?)', ["1"], (tx, results) => {
              valueCB(true)
            });

        }, function(error) {
                console.log('transaction error: ' + error.message);
                valueCB(false);
        }, function() {
                console.log('transaction ok');
        });
    },

    //Message New

    deleteListMessagesNew: function() {
        var Me = this;
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('DROP TABLE IF EXISTS MessagesNew');
        }, function(error) {
                console.log('transaction error: ' + error.message);
        }, function() {
                console.log('transaction ok');
        });
    },

    listChatMessNew: [],

    insertListMessagesNew: function(listChatMessNew) {
        this.listChatMessNew = listChatMessNew;
        var Me = this;
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('CREATE TABLE IF NOT EXISTS MessagesNew (id text, status text, countunread text, message text, sender text, receiver text, tomess text, room text, type text, createdtime text)');
            for(var i in Me.listChatMessNew) {
                var item = Me.listChatMessNew[i];
                var id = (item && item._id) ? item._id : "";
                var status = (item && item.status) ? item.status : "";
                var countunread = (item && item.count_unread) ? item.count_unread : "";
                var message = (item && item.message) ? item.message : "";
                var sender = (item && item.sender) ? JSON.stringify(item.sender) : "";
                var receiver = (item && item.receiver) ? JSON.stringify(item.receiver) : "";
                var to = (item && item.to) ? JSON.stringify(item.to) : "";
                var room = (item && item.room) ? JSON.stringify(item.room) : "";
                var type = (item && item.type) ? item.type : "";
                var createdtime = (item && item.created_time) ? item.created_time : "";
                tx.executeSql('INSERT INTO MessagesNew (id, status, countunread, message, sender, receiver, tomess, room, type, createdtime) VALUES (?,?,?,?,?,?,?,?,?,?)', [id, status, countunread, message, sender, receiver, to, room, type, createdtime], function(tx, resultSet) {
                        console.log('resultSet.insertId: ' + resultSet.insertId);
                        console.log('resultSet.rowsAffected: ' + resultSet.rowsAffected);
                }, function(tx, error) {
                        console.log('INSERT error: ' + error.message);
                });
            }
        }, function(error) {
                console.log('transaction error: ' + error.message);
        }, function() {
                console.log('transaction ok');
        });
    },

    selectListMessagesNew: function(valueCB) {
        var Me = this;
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('SELECT * FROM MessagesNew ORDER BY createdtime DESC', [], (tx, results) => {
              console.log("Query completed");
              var len = results.rows.length;
              console.log("Query len:" + len);
              var arrayResult = [];
              if(len == 0) {
              } else {
                  var row = "";
                  for (let i = 0; i < len; i++) {
                      row = results.rows.item(i);
                      arrayResult.push(row);
                      console.log('Username:' + JSON.stringify(row));
                  }
              }
              valueCB(arrayResult);
            });
        }, function(error) {
            console.log('transaction error: ' + error.message);
            valueCB(null);
        }, function() {
            console.log('transaction ok');
        });
    },

    // //Message Old
    //
    // roomidMess: "",
    // idMess: "",
    // textMess: "",
    // createAtMess: "",
    // userIdMess: "",
    // userNameMess: "",
    // userAvatarMess: "",
    // userFromIdMess: "",
    // userFromNameMess: "",
    // userFromAvatarMess: "",
    // imageMess: "",
    // isreadedMess: "",
    // typeMess: "",
    //
    // insertMessages: function(roomidMess, idMess, textMess, createAtMess, userIdMess, userNameMess, userAvatarMess, userFromIdMess, userFromNameMess, userFromAvatarMess, imageMess, isreadedMess, typeMess) {
    //
    //     this.roomidMess = roomidMess;
    //     this.idMess = idMess;
    //     this.textMess = textMess;
    //     this.createAtMess = createAtMess;
    //     this.userIdMess = userIdMess;
    //     this.userNameMess = userNameMess;
    //     this.userAvatarMess = userAvatarMess;
    //     this.userFromIdMess = userFromIdMess;
    //     this.userFromNameMess = userFromNameMess;
    //     this.userFromAvatarMess = userFromAvatarMess;
    //     this.imageMess = imageMess;
    //     this.isreadedMess = isreadedMess;
    //     this.typeMess = typeMess;
    //
    //     var Me = this;
    //     var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
    //     db.transaction(function(tx) {
    //         //tx.executeSql('DROP TABLE IF EXISTS Params');
    //         tx.executeSql('CREATE TABLE IF NOT EXISTS Messages (roomid text, id text, text text, createat text, userid text, username text, useravatar text, userfromid text, userfromname text, userfromavatar text, image text, isreaded text, type text)');
    //         tx.executeSql('INSERT INTO Messages (roomid, id, text, createat, userid, username, useravatar, userfromid, userfromname, userfromavatar, image, isreaded, type) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)', [parseInt(Me.roomidMess).toString(), Me.idMess, Me.textMess, Me.createAtMess, Me.userIdMess, Me.userNameMess, Me.userAvatarMess, Me.userFromIdMess, Me.userFromNameMess, Me.userFromAvatarMess, Me.imageMess, Me.isreadedMess, Me.typeMess], function(tx, resultSet) {
    //                 console.log('resultSet.insertId: ' + resultSet.insertId);
    //                 console.log('resultSet.rowsAffected: ' + resultSet.rowsAffected);
    //         }, function(tx, error) {
    //                 console.log('INSERT error: ' + error.message);
    //         });
    //     }, function(error) {
    //             console.log('transaction error: ' + error.message);
    //     }, function() {
    //             console.log('transaction ok');
    //     });
    //
    // },
    //
    // selectMessagesGroup: function(valueCB) {
    //     var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
    //     db.transaction(function(tx) {
    //
    //         tx.executeSql('SELECT MAX(createat) as createat, roomid, id, text, userid, username, useravatar, userfromid, userfromname, userfromavatar, image, isreaded, type FROM Messages GROUP BY roomid ORDER  BY createat DESC', [], (tx, results) => {
    //
    //           console.log("Query completed");
    //
    //           var len = results.rows.length;
    //
    //           console.log("Query len:" + len);
    //
    //           var arrayResult = [];
    //
    //           if(len == 0) {
    //           } else {
    //               var row = "";
    //               for (let i = 0; i < len; i++) {
    //                   row = results.rows.item(i);
    //                   arrayResult.push(row);
    //                   console.log('Username:' + JSON.stringify(row));
    //               }
    //           }
    //           valueCB(arrayResult);
    //         });
    //     }, function(error) {
    //             console.log('transaction error: ' + error.message);
    //             valueCB("");
    //     }, function() {
    //             console.log('transaction ok');
    //     });
    // },
    //
    // selectMessagesGroupBadge: function(valueCB) {
    //     var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
    //     db.transaction(function(tx) {
    //
    //         //tx.executeSql("SELECT COUNT(*) AS count FROM Messages WHERE isreaded = '0' GROUP BY roomid", [], (tx, results) => {
    //         tx.executeSql("SELECT roomid FROM Messages WHERE isreaded = '0' GROUP BY roomid", [], (tx, results) => {
    //
    //           console.log("Query completed");
    //
    //           var len = results.rows.length;
    //
    //           valueCB(len.toString());
    //
    //           // console.log("Query len:" + len);
    //           //
    //           // var arrayResult = "";
    //           //
    //           // if(len == 0) {
    //           // } else {
    //           //     var row = "";
    //           //     for (let i = 0; i < len; i++) {
    //           //         row = results.rows.item(i);
    //           //         arrayResult = row;
    //           //         console.log('Username:' + JSON.stringify(row));
    //           //     }
    //           // }
    //           // valueCB(arrayResult);
    //         });
    //     }, function(error) {
    //             console.log('transaction error: ' + error.message);
    //             valueCB("0");
    //     }, function() {
    //             console.log('transaction ok');
    //     });
    // },
    //
    // roomIdMessById: "",
    //
    // selectMessagesById: function(roomId, valueCB) {
    //     this.roomIdMessById = roomId;
    //     var Me = this;
    //     var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
    //     db.transaction(function(tx) {
    //         tx.executeSql('SELECT * FROM Messages WHERE roomid = ' + Me.roomIdMessById + ' ORDER  BY createat DESC', [], (tx, results) => {
    //         //tx.executeSql('SELECT * FROM Messages ORDER  BY createat DESC', [], (tx, results) => {
    //           console.log("Query completed");
    //
    //           var len = results.rows.length;
    //
    //           console.log("Query len:" + len);
    //
    //           var arrayResult = [];
    //
    //           if(len == 0) {
    //           } else {
    //               var row = "";
    //               for (let i = 0; i < len; i++) {
    //                   row = results.rows.item(i);
    //                   arrayResult.push(row);
    //                   console.log('Username:' + JSON.stringify(row));
    //               }
    //           }
    //           valueCB(arrayResult);
    //         });
    //         tx.executeSql('UPDATE Messages set isreaded = (?) WHERE roomid = (?)', ["1", Me.roomIdMessById.toString()]);
    //     }, function(error) {
    //             console.log('transaction error: ' + error.message);
    //             valueCB(null);
    //     }, function() {
    //             console.log('transaction ok');
    //     });
    // },
    //
    // deleteMessagesById: function(roomId, valueCB) {
    //     this.roomIdMessById = roomId;
    //     var Me = this;
    //     var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
    //     db.transaction(function(tx) {
    //         tx.executeSql('DELETE FROM Messages WHERE roomid = ' + Me.roomIdMessById, [], (tx, results) => {
    //             var arrayResult = "true";
    //             valueCB(arrayResult);
    //         });
    //     }, function(error) {
    //             console.log('transaction error: ' + error.message);
    //             valueCB(null);
    //     }, function() {
    //             console.log('transaction ok');
    //     });
    // },
    //
    // makeUnreadMessagesById: function(roomId, valueCB) {
    //     this.roomIdMessById = roomId;
    //     var Me = this;
    //     var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
    //     db.transaction(function(tx) {
    //         tx.executeSql('UPDATE Messages set isreaded = (?) WHERE roomid = (?) ORDER BY createat DESC LIMIT 1', ["0", Me.roomIdMessById.toString()]);
    //     }, function(error) {
    //             console.log('transaction error: ' + error.message);
    //             valueCB(null);
    //     }, function() {
    //             console.log('transaction ok');
    //     });
    // },
    //
    // makeReadMessagesById: function(roomId, valueCB) {
    //     this.roomIdMessById = roomId;
    //     var Me = this;
    //     var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
    //     db.transaction(function(tx) {
    //         tx.executeSql('UPDATE Messages set isreaded = (?) WHERE roomid = (?)', ["1", Me.roomIdMessById.toString()]);
    //     }, function(error) {
    //             console.log('transaction error: ' + error.message);
    //             valueCB(null);
    //     }, function() {
    //             console.log('transaction ok');
    //     });
    // },

};
module.exports = OHDatabase;
