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
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('DROP TABLE IF EXISTS Params');
        }, function(error) {
                console.log('transaction error: ' + error.message);
        }, function() {
                console.log('transaction ok');
        });
    },

    dropDatabase: function() {
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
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

    insertParams: function(key, value) {
        this.key = key;
        this.value = value;
        var Me = this;
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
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
                  }, function(tx, error) {
                          console.log('INSERT error: ' + error.message);
                  });

              } else {

                  tx.executeSql('UPDATE Params set value = (?) WHERE key = (?)', [Me.value, Me.key], function(tx, resultSet) {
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

    selectParams: function(key, valueCB) {

        this.key = key;
        var Me = this;

        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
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

    username: "",
    firstname: "",
    lastname: "",
    sex: "",
    email: "",
    birthday: "",
    type: "",
    address: "",
    ward: "",
    district: "",
    province: "",
    avatar: "",

    insertUserInfo: function(username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) {
        this.username = username;
        this.firstname = firstname;
        this.lastname = lastname;
        this.sex = sex;
        this.email = email;
        this.birthday = birthday;
        this.type = type;
        this.address = address;
        this.ward = ward;
        this.district = district;
        this.province = province;
        this.avatar = avatar;
        var Me = this;
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            //tx.executeSql('DROP TABLE IF EXISTS Params');
            tx.executeSql('CREATE TABLE IF NOT EXISTS UserInfo (username text, firstname text, lastname text, sex text, email text ,birthday text, type text ,address text, ward text, district text, province text, avatar text)');
            //tx.executeSql('ALTER TABLE UserInfo ADD district text;');
            tx.executeSql('PRAGMA table_info(UserInfo)', [], (tx, results) => {
                var len = results.rows.length;
                if(len == 11) {
                    tx.executeSql('ALTER TABLE UserInfo ADD district text;');
                }
                tx.executeSql('SELECT * FROM UserInfo', [], (tx, results) => {
                  console.log("Query completed");
                  var len = results.rows.length;
                  if(len == 0) {
                      tx.executeSql('INSERT INTO UserInfo (username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', [Me.username ,Me.firstname, Me.lastname, Me.sex, Me.email, Me.birthday, Me.type, Me.address, Me.ward, Me.district, Me.province, Me.avatar], function(tx, resultSet) {
                              console.log('resultSet.insertId: ' + resultSet.insertId);
                              console.log('resultSet.rowsAffected: ' + resultSet.rowsAffected);
                      }, function(tx, error) {
                              console.log('INSERT error: ' + error.message);
                      });
                  } else {
                      tx.executeSql('UPDATE UserInfo set username = (?), firstname = (?), lastname = (?), sex = (?), email = (?), birthday = (?), type = (?), address = (?), ward = (?), district = (?), province = (?), avatar = (?)', [Me.username, Me.firstname, Me.lastname, Me.sex, Me.email, Me.birthday, Me.type, Me.address, Me.ward, Me.district, Me.province, Me.avatar], function(tx, resultSet) {
                              console.log('resultSet.insertId: ' + resultSet.insertId);
                              console.log('resultSet.rowsAffected: ' + resultSet.rowsAffected);
                      }, function(tx, error) {
                              console.log('INSERT error: ' + error.message);
                      });
                  }
                });
            });
        }, function(error) {
                console.log('transaction error: ' + error.message);
        }, function() {
                console.log('transaction ok');
        });

    },

    selectUserInfo: function(valueCB) {
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('SELECT * FROM UserInfo', [], (tx, results) => {
              console.log("Query completed");

              var result = "";

              var len = results.rows.length;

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
              var avatar = "";

              console.log("Query len:" + len);

              if(len == 0) {
              } else {
                  var row = "";
                  for (let i = 0; i < len; i++) {
                      row = results.rows.item(i);
                      username = row.username;
                      firstname = row.firstname;
                      lastname = row.lastname;
                      sex = row.sex;
                      email = row.email;
                      birthday = row.birthday;
                      type = row.type;
                      address = row.address;
                      ward = row.ward;
                      district = row.district;
                      province = row.province;
                      avatar = row.avatar;

                      console.log('Username:' + JSON.stringify(row));
                  }
                  if(row != "") {
                      result = row.value;
                  } else {
                  }
              }
              valueCB(username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar);
            });
        }, function(error) {
                console.log('transaction error: ' + error.message);
                valueCB("");
        }, function() {
                console.log('transaction ok');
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
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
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
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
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

    // provine
    insertProvinces: function(provinces) {
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx){
            tx.executeSql('CREATE TABLE IF NOT EXISTS Province (province_id interger primary key, vi_name text, en_name text, code text)');
            var size=provinces.length;
            var  province_id= 0;
            var vi_name= "";
            var en_name= "";
            var code= "-1";
            for (var i = 0; i < size; i++) {
              const province=provinces[i];
              province_id=province.province_id;
              vi_name=province.vi_name;
              en_name=province.en_name;
              code=province.code;
              tx.executeSql('INSERT OR REPLACE INTO Province VALUES (?,?,?,?)', [province_id, vi_name, en_name, code]);
            }
        }, function(error) {
                console.log('transaction error: ' + error.message);
        }, function() {
                console.log('transaction ok');
        });

    },
    getProvinces: function(valueCB) {
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('SELECT * FROM Province', [], (tx, results) => {
              var len = results.rows.length;
              var arrayResult = [];
              if(len != 0) {
                  var row = "";
                  for (let i = 0; i < len; i++) {
                      row = results.rows.item(i);
                      arrayResult.push(row);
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
    // district
    // "district_id":70135,
    // "province_id":701,
    // "vi_name":"Huyện Củ Chi",
    // "en_name":"Huyện Củ Chi"
    insertDistricts: function(districts) {
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx){
            tx.executeSql('CREATE TABLE IF NOT EXISTS District (district_id interger primary key, province_id interger, vi_name text, en_name text)');
            var size=districts.length;
            var  province_id= 0;
            var vi_name= "";
            var en_name= "";
            var district_id= 0;
            for (var i = 0; i < size; i++) {
              const district=districts[i];
              province_id=district.province_id;
              vi_name=district.vi_name;
              en_name=district.en_name;
              district_id=district.district_id;
              tx.executeSql('INSERT OR REPLACE INTO District VALUES (?,?,?,?)', [district_id, province_id, vi_name, en_name]);
            }
        }, function(error) {
                console.log('transaction error: ' + error.message);
        }, function() {
                console.log('transaction ok');
        });

    },
    getDistricts: function(provinceId, valueCB) {
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('SELECT * FROM District WHERE province_id='+provinceId, [], (tx, results) => {
              var len = results.rows.length;
              var arrayResult = [];
              if(len != 0) {
                  var row = "";
                  for (let i = 0; i < len; i++) {
                      row = results.rows.item(i);
                      arrayResult.push(row);
                  }
              }
              valueCB(provinceId,arrayResult);
            });
        }, function(error) {
                console.log('transaction error: ' + error.message);
                valueCB(provinceId,"");
        }, function() {
                console.log('transaction ok');
        });
    },

    // ward
    // "ward_id":7013507,
    // "district_id":70135,
    // "auto_suggest_code":"HCCCTTT",
    // "vi_name":"Xã Tân Thạnh Tây",
    // "en_name":"Xã Tân Thạnh Tây"
    insertWards: function(wards) {
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx){
            tx.executeSql('CREATE TABLE IF NOT EXISTS Ward (ward_id interger primary key, district_id interger, vi_name text, en_name text, auto_suggest_code text )');
            var size=wards.length;
            var district_id= 0;
            var vi_name= "";
            var en_name= "";
            var ward_id= 0;
            var auto_suggest_code="";
            for (var i = 0; i < size; i++) {
              const ward=wards[i];
              ward_id=ward.ward_id;
              vi_name=ward.vi_name;
              en_name=ward.en_name;
              district_id=ward.district_id;
              auto_suggest_code=ward.auto_suggest_code;
              tx.executeSql('INSERT OR REPLACE INTO Ward VALUES (?,?,?,?,?)', [ward_id, district_id, vi_name, en_name, auto_suggest_code]);
            }
        }, function(error) {
                console.log('transaction error: ' + error.message);
        }, function() {
                console.log('transaction ok');
        });

    },
    getWards: function(districtId, valueCB) {
        var db = SQLite.openDatabase("DoctorOH.db", "1.0", "DoctorOH Database", 200000, this.openCB, this.errorCB);
        db.transaction(function(tx) {
            tx.executeSql('SELECT * FROM Ward WHERE district_id='+districtId, [], (tx, results) => {
              var len = results.rows.length;
              var arrayResult = [];
              if(len != 0) {
                  var row = "";
                  for (let i = 0; i < len; i++) {
                      row = results.rows.item(i);
                      arrayResult.push(row);
                  }
              }
              valueCB(districtId,arrayResult);
            });
        }, function(error) {
                console.log('transaction error: ' + error.message);
                valueCB(districtId,"");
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
            valueCB([]);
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
    //         tx.executeSql("SELECT roomid FROM Messages WHERE isreaded = '0' GROUP BY roomid", [], (tx, results) => {
    //
    //           console.log("Query completed");
    //
    //           var len = results.rows.length;
    //
    //           valueCB(len.toString());
    //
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
