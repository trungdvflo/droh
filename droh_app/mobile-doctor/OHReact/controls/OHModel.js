/**
 * Created by DQV on 01/04/17.
 */
'use strict';
var OHConfig = require('./OHConfig');
var OHDatabase = require('./OHDatabase');
//var OHReactToNative = require('../native/OHReactToNative');
var React = require('react');
var ReactNative = require('react-native');
var Dimensions = require('Dimensions');
var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;
var cryptojsmd5 = require('crypto-js/md5');

var moment = require('moment');
import VersionNumber from 'react-native-version-number';
var OHReactToNative = require('../native/OHReactToNative');

var {
    Alert,
    AlertIOS,
    Platform,
    DeviceEventEmitter,
} = ReactNative;
import AsyncStorage from '@react-native-community/async-storage';
String.prototype.replaceAll = function (search, replacement) {
    var target = this;
    return target.split(search).join(replacement);
};

var OHModel = {

    parseJsonStringToJson(stringObject){
        if (stringObject && stringObject.length > 0) {
            try{
                if (!stringObject
                    || stringObject == null
                    || typeof stringObject == "undefined"
                    || stringObject.length == 0) {
                    return null;
                }
                if(Platform.OS === 'ios'){
                    let strJSon= stringObject.replace("\"{","{");
                    strJSon= strJSon.replace("}\"","}");
                    return JSON.parse(strJSon);
                }
                return JSON.parse(stringObject);
            } catch (ex){
                this.ShowFullLog("OHModel.js-OHModel-parseJsonStringToJson-ex: "+stringObject+" --- "+ JSON.stringify(ex),true);
            }
        }
        return null;
    },

    ProviderConfig: [
        {
            subKey: "Viettel",
            note: "0",
            extContent: "^(096|097|098|0162|0163|0164|0165|0166|0167|0168|0169|086)\\d{7}",
            content: "^(8496|8497|8498|84162|84163|84164|84165|84166|84167|84168|84169|8486)\\d{7}"
        },
        {
            subKey: "Mobifone",
            note: "0",
            extContent: "^(090|093|0120|0121|0122|0126|0128|089)\\d{7}",
            content: "^(8490|8493|84120|84121|84122|84126|84128|8489)\\d{7}"
        },
        {
            subKey: "Vinaphone",
            note: "0",
            extContent: "^(091|094|0123|0124|0125|0127|0129|088)\\d{7}",
            content: "^(8491|8494|84123|84124|84125|84127|84129|8488)\\d{7}"
        },
        {
            subKey: "Vietnamobile",
            note: "0",
            extContent: "^(092|0186|0188)\\d{7}",
            content: "^(8492|84186|84188)\\d{7}"
        },
        {
            subKey: "Gmobile",
            note: "0",
            extContent: "^(099|0199)\\d{7}",
            content: "^(8499|84199)\\d{7}"
        }
    ],


    getPhoneName: function (phone1) {
        this.getProviderConfig();
        let phone = phone1 + "";
        phone = this.removeAreaCode(phone);
        let list = this.ProviderConfig;
        for (let i in list) {
            var reg = new RegExp(list[i].extContent);
            if (reg.test(phone)) {
                return list[i].subKey
            }
        }
        return "";
    },

    getReplaceCharPhone(phone){
        try{
            phone = this.removeAreaCode(phone);
            phone = phone.substring(0,phone.length - 7) + '*******';
            return phone;
        } catch (ex){
            this.ShowFullLog("OHModel.js-OHModel-getReplaceCharPhone-ex: "+ JSON.stringify(ex),true);
        }
    },

    getDiscount(phone1){
        let phone = phone1 + "";
        phone = this.removeAreaCode(phone);
        let list = this.ProviderConfig;
        for (let i in list) {
            var reg = new RegExp(list[i].extContent);
            if (reg.test(phone)) {
                return parseInt(list[i].note);
            }
        }
        return 0;
    },

    formatTime: function (time) {
        var hour = Math.floor(time / 3600);
        var minute = Math.floor((time - hour * 3600) / 60);
        var seconds = time - (hour * 3600 + minute * 60);
        if (hour != 0) {
            return this.getTimerHour(hour, minute, seconds);
        } else {
            return this.getTimer(minute, seconds);
        }
    },

    getTimerHour(hour, minute, seconds) {
        var timeCall = ((hour < 10) ? ("0" + hour) : hour) + ":" + ((minute < 10) ? ("0" + minute) : minute) + ":" + ((seconds < 10) ? ("0" + seconds) : seconds);
        return timeCall;
    },

    getTimer(minute, seconds) {
        var timeCall = ((minute < 10) ? ("0" + minute) : minute) + ":" + ((seconds < 10) ? ("0" + seconds) : seconds);
        return timeCall;
    },

    formatNumberToMoney: function (number, defaultNum, predicate) {
        predicate = !predicate ? "" : "" + predicate;
        if (number == 0 || number == '' || number == null || number == 'undefined' ||
            isNaN(number) === true ||
            number == '0' || number == '00' || number == '000')
            return "0" + predicate;

        var array = [];
        var result = '';
        var count = 0;

        if (!number) {
            return defaultNum ? defaultNum : "" + predicate
        }

        let flag1 = false;
        if (number < 0) {
            number = -number;
            flag1 = true;
        }

        var numberString = number.toString();
        if (numberString.length < 3) {
            var result = numberString + predicate;
            if (flag1)
                result = "-" + result;
            return result;
        }

        for (let i = numberString.length - 1; i >= 0; i--) {
            count += 1;
            if (numberString[i] == "." || numberString[i] == ",") {
                array.push(',');
                count = 0;
            } else {
                array.push(numberString[i]);
            }
            if (count == 3 && i >= 1) {
                array.push(',');
                count = 0;
            }
        }

        for (let i = array.length - 1; i >= 0; i--) {
            result += array[i];
        }

        if (flag1)
            result = "-" + result;

        return result + predicate;
    },

    durationDate( startDate, endDate){
        this.ShowFullLog("OHModel.js-OHModel-durationDate-startDate: "+ JSON.stringify(this.formatDateMilisecond(startDate)));
        this.ShowFullLog("OHModel.js-OHModel-durationDate-endDate: "+ JSON.stringify(this.formatDateMilisecond(endDate)));
        let elapsedYears =0;
        let elapsedMonths =0;
        let elapsedDays =0;
        let elapsedHours =0;
        let elapsedMinutes =0;
        let elapsedSeconds =0;

        try{
            //milliseconds
            let different = endDate - startDate;

            let secondsInMilli = 1000;
            let minutesInMilli = secondsInMilli * 60;
            let hoursInMilli = minutesInMilli * 60;
            let daysInMilli = hoursInMilli * 24;
            let monthsInMilli = daysInMilli * 30;
            let yearsInMilli = monthsInMilli * 12;

            elapsedDays =parseInt( different /  daysInMilli);
            different = different % daysInMilli;

            elapsedHours = parseInt(different /  hoursInMilli);
            different = different % hoursInMilli;

            elapsedMinutes =parseInt( different /  minutesInMilli);
            different = different % minutesInMilli;

            elapsedSeconds = different %  secondsInMilli;

            elapsedMonths = parseInt(elapsedDays / 30);

            elapsedYears = parseInt(elapsedDays / 365);

        } catch (ex){
            this.ShowFullLog("OHModel.js-OHModel-durationDate-ex: "+ JSON.stringify(ex),true);
        }

        let objDate={
            year:elapsedYears,
            month:elapsedMonths,
            day:elapsedDays,
            hour:elapsedHours,
            minute:elapsedMinutes,
            second:elapsedSeconds
        };

        this.ShowFullLog("OHModel.js-OHModel-durationDate-objDate: "+ JSON.stringify(objDate));
        return objDate;
    },

    getTimeFormServer(strTime){
        try{
            let date=strTime?new Date(strTime):new Date();
            return date;
        } catch (ex){
            this.ShowFullLog("OHModel.js-OHModel-getTimeFormServer-ex: "+ JSON.stringify(ex),true);
        }
    },

    formatMoneyToNumber: function (money) {
        try {
            if (money) {
                var moneyString = money.replaceAll(',', '').replaceAll('đ', '').replaceAll('.', '').replaceAll(' ', '');
                var number = Number(moneyString);
                if (isNaN(number)) {
                    return 0;
                }
                return number
            } else {
                return money;
            }

        } catch (error) {
            return money;
        }
    },

    getCountDateToNow: function (dateString) {
        if (dateString != null) {
            let date = new Date(dateString);
            var dateNow = new Date();
            var oneDay = 24*60*60*1000; // hours*minutes*seconds*milliseconds

            var diff = Math.round(Math.abs((dateNow.getTime() - date.getTime())/(oneDay)));

            if(diff == 0) {
                return this.padding(date.getHours())+":"+this.padding(date.getMinutes());
            } else if (diff <= 30) {
                return (parseInt(diff) + " ngày")
            } else if (diff > 30 && diff <= 365) {
                return (parseInt(diff / 30) + " tháng")
            } else {
                return (parseInt(diff / 365) + " năm")
            }
        }
        return null;
    },

    getCountDate: function (dateAString, dateBString) {
        if (dateAString && dateBString) {
            let dateA = new Date(dateAString);
            let dateB = new Date(dateBString);
            var oneSecond = 1000; // hours*minutes*seconds*milliseconds

            var diff = Math.round(Math.abs((dateB.getTime() - dateA.getTime())/(oneSecond)));

            return diff;

        }
        return null;
    },

    getDateFromString: function (dateString) {
        if (dateString != null) {
            var components = dateString.split(" ");
            if (components.length == 2) {
                var dateString = components[0]
                var timeString = components[1]
                var dateParts = dateString != null ? dateString.split('/') : "";
                var timeParts = timeString != null ? timeString.split(':') : "";
                if (dateParts.length == 3 && timeParts.length == 3) {
                    var dateNo = dateParts[1] - 1;
                    var date = new Date(dateParts[2], dateNo, dateParts[0], timeParts[0], timeParts[1], timeParts[2]);
                    return date;
                }
            }
            else {
                var dateString = components[0];
                if (dateString != null) {
                    var dateParts = dateString.split('/');
                    if (dateParts.length == 3) {
                        var dateNo = dateParts[1] - 1;
                        var date = new Date(dateParts[2], dateNo, dateParts[0]);
                        return date;
                    }
                }
            }
        }
        return null;
    },
    //"20/07/2016 22:35:00"
    getHourMinute(_dateString)
    {
        let dateString = _dateString
            , reggie = /(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2}):(\d{2})/
            , [,day, month, year, hours, minutes, seconds] = reggie.exec(dateString);

        return hours + ":" + minutes;
    },

    getHourMinuteFromMilisecond(date){
        let mDate=new Date(date);
        return this.getHourMinuteFromDate(mDate);
    },
    getHourMinuteFromDate(date){
        return this.padding(date.getHours())+":"+this.padding(date.getMinutes());
    },

    formatDatehhmm_ddMMyyyy(date){
        let mDate=new Date(date);
        return this.getHourMinuteFromDate(mDate)+" - "+this.formatDate(mDate);
    },

    //"20/07/2016 22:35:00"
    getDateOfWeek(_dateString)
    {
        // let dateString = _dateString
        //     , reggie = /(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2}):(\d{2})/
        //     , [,day, month, year, hours, minutes, seconds] = reggie.exec(dateString);

        var d = this.getDateFromString(_dateString);

        var weekday = new Array(7);
        weekday[0] = "Chủ Nhật";
        weekday[1] = "Thứ 2";
        weekday[2] = "Thứ 3";
        weekday[3] = "Thứ 4";
        weekday[4] = "Thứ 5";
        weekday[5] = "Thứ 6";
        weekday[6] = "Thứ 7";

        var Thu = weekday[d.getDay()];
        return Thu + ", " + this.formatDate(d);
    },
    //"20/07/2016 22:35:00"
    getDateOfYear(_dateString)
    {
        let dateString = _dateString
            , reggie = /(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2}):(\d{2})/
            , [,day, month, year, hours, minutes, seconds] = reggie.exec(dateString);

        return day + "/" + month + "/" + year;
    },

    formatDayStringddMMyyyyTodd_MM_yyyy(date){
        if (date && date.length == 8) {
            return date.substr(0, 2) + "/" + date.substr(2, 2) + "/" + date.substr(4);
        }
        return date;
    },

    formatDay: function (date) {
        let WEEKDAYSNAME = [strings.mon, strings.tue, strings.wed, strings.thu, strings.fri, strings.sat, strings.sun,];
        let dateFormatted = this.formatDate(date);
        var day = date.getDay();
        if (date.getDay() == 0) {
            day = 7;
        }
        return WEEKDAYSNAME[day - 1];
    },

    formatFullDate: function (date) {
        let dateFormatted = this.formatDate(date);
        let day = this.formatDay(date);

        return day + ", " + dateFormatted
    },

    formatDateMilisecond: function (date) {
        let mDate=new Date(date);
        return this.formatDate(mDate);
    },
    formatDate: function (date) {
        try{
            this.ShowFullLog("OHModel.js-OHModel-formatDate: "+(typeof  date)+" -- "+date);
            if(typeof date != 'date' && (date != "Invalid Date")){
                date = new Date(date);
            }
            if (date && (date != "Invalid Date")) {
                return this.padding(date.getDate())+ "/" +
                    this.padding(date.getMonth() + 1) + "/" +
                    (date.getFullYear()).toString();
            }
        } catch (ex){
            OHModel.ShowFullLog("OHModel.js-OHModel-formatDate-ex: "+ JSON.stringify(ex),true);
        }
        return null;
    },

    convertJSDate: function (dateText) { //DD/MM/YYYY to MM/DD/YYYY for date of Javascript
        var split = dateText.split('/');
        return [split[1], split[0], split[2]].join('/');
    },

    formatDateYear: function (date) {
        if (date) {
            return "Tháng " + (date.getMonth() + 1).toString() + "/" +
                (date.getFullYear()).toString();
        }
        return null;
    },

    compareDateTime: function (date1, date2) {
        if (date1 && date2) {
            let time1 = date1.getTime();
            let time2 = date2.getTime();
            return this.compareTime(time1, time2);
        }
        return null;
    },

    compareTime: function (time1, time2) {
        if (time1 && time2) {
            if (time1 > time2) {
                return 1;
            } else if (time1 === time2) {
                return 0;
            } else {
                return -1;
            }
        }
        return null;
    },

    compareDate: function (date1, date2) {
        if (date1 && date2) {
            let dateTime = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
            let dateTime2 = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
            return this.compareDateTime(dateTime, dateTime2);
        }
        return null;
    },

    dectectChar: function (name) {
        var re = /^[a-zA-Z ]*$/i;
        this.ShowFullLog("dectectChar: " + re.test(name));
        return re.test(name);
    },

    dectectUserName: function (name) {
        var re = /^[a-zA-Z0-9ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂưăạảấầẩẫậắằẳẵặẹẻẽềềểỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵỷỹ ]*$/i;
        return re.test(name);
    },

    dectectPhoneNumber: function (phoneNum) {
        if(phoneNum){
            var filter = /^[0-9-+]+$/;
            if (filter.test(phoneNum) && (phoneNum.length == 10 || phoneNum.length == 11)) {
                return true;
            }
            else {
                return false;
            }
        }
        return false;
    },

    dectectOTP: function (otp) {
        var filter = /^[0-9-+]+$/;
        if (filter.test(otp) && (otp.length == 5)) {
            return true;
        }
        else {
            return false;
        }
    },

    dectectEmail: function (email) {
        var re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(email);
    },

    detectEmailUnicode: function (email) {
        var re = /^[-a-z0-9~!$%^&*_=+}{\'?]+(\.[-a-z0-9~!$%^&*_=+}{\'?]+)*@([a-z0-9_][-a-z0-9_]*(\.[-a-z0-9_]+)*\.(aero|arpa|biz|com|coop|edu|gov|info|int|mil|museum|name|net|org|pro|travel|mobi|[a-z][a-z])|([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}))(:[0-9]{1,5})?$/i;
        return re.test(email);
    },

    clearSpace: function (text) {
        return text.replace(/ +/g, "");
    },

    isNumber: function (t) {
        let check = false;
        if (t.trim().length > 0) {
            check = !isNaN(t)
        }
        return check
    },

    checkIsNumber: function (number) {
        var re = /^[0-9]+$/;
        return re.test(number);
    },
    //Khoa.Tran 11/7/2016 Begin Util
    isNumeric: function (n) {
        var res = !isNaN(parseFloat(n)) && isFinite(n);
        return res;
    },

    padder: function(number){ // "2" to "02", "12" to "12"
      var res = number;
      if(number >= 0 && number <= 9){
        res = "0" + number;
      }
      return res;
    },

    removeAreaCode: function (phone1) {
        let phone = phone1 + "";
        if (phone.startsWith("84")) {
            phone = phone.substring(2);
        } else if (phone.startsWith("84-")) {
            phone = phone.substring(3);
        } else if (phone.startsWith("+84")) {
            phone = phone.substring(3);
        } else if (phone.startsWith("+84-")) {
            phone = phone.substring(4);
        } else if (phone.startsWith("(+84)")) {
            phone = phone.substring(5);
        }
        phone = this.add0ToPhoneNumber(phone);
        return phone;
    },

    add0ToPhoneNumber: function (phone) {
        if (!phone.startsWith("0")) {
            phone = "0" + phone;
        }
        return phone;
    },


    //Khoa.Tran 11/7/2016 End Util

    roundNum(num){
        return (Math.round(num * 100) / 100);
    },

    getInfoCarrier: function (_phoneNumber) {
        var _result = {
            carrierName: "Chưa xác định",
            carrierSite: "",
            carrierImageURL: "http://khong.hinh.jpg",
        };

        if (_phoneNumber == undefined) {
            return _result;
        }

        var _phoneNumber3 = _phoneNumber.substring(0, 3);
        var _phoneNumber4 = _phoneNumber.substring(0, 4);

        //Viettel
        if (_phoneNumber3 == "096" || _phoneNumber3 == "097" || _phoneNumber3 == "098" || _phoneNumber4 == "086" ||
            _phoneNumber4 == "0163" || _phoneNumber4 == "0164" || _phoneNumber4 == "0165" || _phoneNumber4 == "0166" ||
            _phoneNumber4 == "0167" || _phoneNumber4 == "0168" || _phoneNumber4 == "0169") {
            _result.carrierName = "Viettel";
            _result.carrierSite = "www.vietteltelecom.vn";
        } else
        //Mobifone
        if (_phoneNumber3 == "090" || _phoneNumber3 == "093" || _phoneNumber3 == "089" ||
            _phoneNumber4 == "0120" || _phoneNumber4 == "0121" || _phoneNumber4 == "0122" ||
            _phoneNumber4 == "0126" || _phoneNumber4 == "0128") {
            _result.carrierName = "Mobifone";
            _result.carrierSite = "www.mobifone.com.vn";
        } else
        //Vinaphone
        if (_phoneNumber3 == "091" || _phoneNumber3 == "094" || _phoneNumber3 == "088" ||
            _phoneNumber4 == "0123" || _phoneNumber4 == "0124" || _phoneNumber4 == "0125" ||
            _phoneNumber4 == "0127" || _phoneNumber4 == "0129") {
            _result.carrierName = "Vinaphone";
            _result.carrierSite = "wwww.vinaphone.com.vn";

        } else

        //Vietnamobile
        if (_phoneNumber3 == "092" || _phoneNumber4 == "0199") {
            _result.carrierName = "Vietnamobile";
            _result.carrierSite = "wwww.vietnammobile.com.vn";
        } else
        //GMobile
        if (_phoneNumber4 == "0996" || _phoneNumber4 == "0199") {
            _result.carrierName = "Gmobile";
            _result.carrierSite = "wwww.gmobile.vn";
        } else
        //SFone
        if (_phoneNumber3 == "095") {
            _result.carrierName = "SFone";
            _result.carrierImageURL = "SFone";
        }
        return _result;
    },

    formatPhoneNumberLocal(phoneNumber){
        var firstChar = phoneNumber.substring(0, 2);
        var endChar = phoneNumber.substring(2, phoneNumber.length);
        var res = "";
        if (firstChar == "84") {
            res = "0" + endChar;
        } else if (phoneNumber.substring(0, 1) != "0") {
            res = "0" + phoneNumber;
        } else {
            res = phoneNumber;
        }

        return res;
    },

    isArray(val){
        return (Object.prototype.toString.call(val) === '[object Array]' )
    },

    uniqueID: function () {
        let number = Math.random().toString(36).substr(2, 9);

        return number;
    },

    checkUserExits(phoneNum, resultCallBack){
        getUserInfo(phoneNum,
            (results) => {
                resultCallBack(results.result);
            }
        );
    },

    resultCallBackTmp: null,

    toReponseData: function (responseData) {

        //Lay thong tin ghe tu JSON

        try {
            var resultJson = (Platform.OS == "android") ? JSON.parse(responseData) : responseData;
            this.resultCallBackTmp(resultJson);
        }
        catch (ex) {
            this.ShowFullLog("catch err " + ex)
        }

    },

    onRequestError: function (errorCode) {
        this.ShowFullLog("Error:" + errorCode);
    },

    convertTime(time, formatType = "hh:mm dd/MM/YYYY"){
        var date = new Date(parseInt(time));
        var strDate = date.getDate();
        var numMonth = date.getMonth() + 1;
        var strMonth = numMonth < 10 ? "0" + numMonth : numMonth;
        var strYear = date.getFullYear();
        var strHours = date.getHours();
        strHours = strHours > 9 ? strHours : "0" + strHours;
        var strMinutes = date.getMinutes();
        strMinutes = strMinutes > 9 ? strMinutes : "0" + strMinutes;
        if (formatType == "hh:mm dd/MM/YYYY")
            return (strHours + ':' + strMinutes + ' ' + strDate + '/' + strMonth + '/' + strYear);
        else if (formatType == "dd/MM/YYYY") {
            return (strDate + '/' + strMonth + '/' + strYear);
        }
        else if (formatType == "dd/MM/YYYY hh:mm") {
            return (strDate + '/' + strMonth + '/' + strYear + ' ' + strHours + ':' + strMinutes );
        }
        else if (formatType == "dd/MM/YYYY - hh:mm") {
            return (strDate + '/' + strMonth + '/' + strYear + ' - ' + strHours + ':' + strMinutes );
        }
        else if (formatType == "hh:mm") {
            return (strHours + ':' + strMinutes );
        }
        else if(formatType == "YYYYMMDDHHMM"){
            return (strYear + strMonth +  strDate + strHours + strMinutes);
        }
        else {
            return ""
        }
    },

    getDate(date){
        var daytmp = new Date(parseInt(date)).getDate();
        var daytmpStr = daytmp > 9 ? daytmp : "0" + daytmp;
        var monthtmp = new Date(parseInt(date)).getMonth() + 1;
        var monthtmpStr = monthtmp > 9 ? monthtmp : "0" + monthtmp;
        var yeartmp = new Date(parseInt(date)).getFullYear();
        return {day: daytmpStr, month: monthtmpStr, year: yeartmp}
    },

    sumTotal: function (arr, prop) {
        var total = 0
        for (var i = 0, _len = arr.length; i < _len; i++) {
            total += parseFloat(arr[i][prop]);
        }
        return total
    },

    async getIpAddress(){
        try {
            let response = await fetch("https://l2.io/ip");
            return response._bodyText;
        } catch (error) {
            this.ShowFullLog("[React] getIpAddress :" + error);
        }
    },

    getIpAddressCallback(resultCallBack){
        try {
            fetch("https://l2.io/ip")
                .then((response) => {
                    if (response && response._bodyText) {
                        resultCallBack(response._bodyText)
                    }
                    else {
                        resultCallBack("")
                    }
                })
                .catch((error) => {
                    this.ShowFullLog("[React] getIpAddressCallback  error " + error);
                })
                .done();
        } catch (error) {
            this.ShowFullLog(error);
        }
    },

    padding(input){
        return (input > 9 ? input : "0"+input)+"";
    },

    getCurrentTotalMiliSeconds(){
        var d = new Date();
        var n = d.getTime();
        return n;
    },

    getCurrentTotalMiliSecondsNextYear() {
      var d = new Date();
      d.setYear(d.getFullYear() + 1);
      var n = d.getTime();
      return n;
    },

    getCurrentDate(){
        var d = new Date();
        return d;
    },

    removeAlias(alias) {
        var str = alias;
        //str= str.toLowerCase();
        str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ  |ặ|ẳ|ẵ/g, "a");
        str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
        str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
        str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ  |ợ|ở|ỡ/g, "o");
        str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
        str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
        str = str.replace(/đ/g, "d");
        str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ  |Ặ|Ẳ|Ẵ/g, "A");
        str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, "E");
        str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, "I");
        str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ  |Ợ|Ở|Ỡ/g, "O");
        str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, "U");
        str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, "Y");
        str = str.replace(/Đ/g, "D");
        //str= str.replace(/!|@|%|\^|\*|\(|\)|\+|\=|\<|\>|\?|\/|,|\.|\:|\;|\'| |\"|\&|\#|\[|\]|~|$|_/g,"-");
        return str;
    },

    isVietNamese(text){
        let strNone = this.removeAlias(text);
        if (strNone == text) {
            return false;
        }
        return true;
    },

    registerListenerBroadCast(listListenerBroadCast){
        this.ShowFullLog("[BroadCast Register 1]" + JSON.stringify(listListenerBroadCast));
        let Me = this;
        if (listListenerBroadCast && listListenerBroadCast.length > 0) {
            listListenerBroadCast.map(item => {
                if (item.broadCastName && item.onReceivedBroadCast && typeof(item.onReceivedBroadCast) === "function") {
                    this.ShowFullLog("[BroadCast Register] " + item.broadCastName);
                    DeviceEventEmitter.addListener(item.broadCastName, (e) => item.onReceivedBroadCast(e));
                }

            });
        }
    },

    removeListenerBroadCast(listBroadCastName){
        if (listBroadCastName && listBroadCastName.length > 0) {
            listBroadCastName.map(item => {
                if (item.broadCastFunc) {
                  if (item.broadCastName)
                      //DeviceEventEmitter.removeAllListeners(item.broadCastName);
                      DeviceEventEmitter.removeListener(item.broadCastName, item.broadCastFunc);
                }
            })
        }
    },

    removeAllListenerBroadCast(listBroadCastName){
        if (listBroadCastName && listBroadCastName.length > 0) {
            listBroadCastName.map(item => {
                if (item.broadCastFunc) {
                  if (item.broadCastName)
                      DeviceEventEmitter.removeAllListeners(item.broadCastName);
                }
            })
        }
    },

    detectDeviceIphone(){
        switch (heightScreen) {
            // case 1135:
            //   return "IPHONE5";
            case 568:
                return "IPHONE5";
            case 480:
                return "IPHONE4";
            case 667://1334
                return "IPHONE6";
            case 1104:
                return "IPHONE6PLUS";
            case 736:
                return "IPHONE7PLUS";
            case 812:
                return "IPHONEX";
            default:
                return "IPHONE67";
        }
    },

    bottomIphoneX(){
        let bottom = 0;
        if(Platform.OS === 'ios'){
            if(this.detectDeviceIphone() === "IPHONEX"){
                bottom = 15;
            }
        }
        return bottom;
    },

    decodeHtmlEntity: function (str) {
        var entities = [
            ['apos', '\''],
            ['amp', '&'],
            ['lt', '<'],
            ['gt', '>'],
            ['quot', '"'],
        ];
        for (var i = 0, max = entities.length; i < max; ++i)
            str = str.replace(new RegExp('&' + entities[i][0] + ';', 'g'), entities[i][1]);

        return str.replace(/&#(\d+);/g, function (match, dec) {
            return String.fromCharCode(dec);
        });
    },

    sendMsgToBackend: function(url, ohmsg, type, onDataReceived,callFail = null) {

        var d = new Date();
        var time = d.getTime();
        var temp = "14265dded8b731f9efe81aaf30e1072f";
        var key = (temp + time);
        var sig = cryptojsmd5(key).toString() + '[$]' + time;

        var _ohmsg = this.convertBodyMsg(ohmsg);

        this.ShowFullLog("[DoctorOH] url request:" + url);

        this.ShowFullLog("[DoctorOH] body request:" + JSON.stringify(_ohmsg));

        OHReactToNative.getDeivceId(async (deviceId) => {
            // AsyncStorage.getItem("OH_TOKEN").then((result) => {
            //     var app_code = 200;
            //     try {
            //       app_code = parseInt(VersionNumber.buildVersion);
            //     } catch (ex) {

            //     }

            //     var headers = {
            //        'Accept': 'application/json',
            //        'Content-Type': 'application/json',
            //        'Cache-Control': 'no-cache',
            //        'token': sig,
            //        "deviceId": deviceId,
            //        "app_code": app_code,
            //        "app_version": VersionNumber.appVersion,
            //        "platform": Platform.OS,
            //        "type": OHConfig.typeApp,
            //        "oh_token": result
            //     };

            //     console.log("[DoctorOH] headers request:" + JSON.stringify(headers));

            //     fetch(url, {
            //         method: type,
            //         headers: headers,
            //         body: (type != "GET") ? JSON.stringify(_ohmsg) : null,
            //     })
            //     .then((response) => response.json())
            //     .then((responseData) => {
            //         this.ShowFullLog("[DoctorOH] body response:" + JSON.stringify(responseData));
            //         onDataReceived(responseData)
            //     })
            //     .catch((error) => {

            //         if(callFail){
            //             callFail(error.toString());
            //         }else {
            //             console.warn("fetch error: "+error.toString());
            //         }

            //     })
            //     .done();
            // }).done();
            try {
                const result = await AsyncStorage.getItem('OH_TOKEN')
                    var app_code = 200;
                    try {
                    app_code = parseInt(VersionNumber.buildVersion);
                    } catch (ex) {

                    }

                    var headers = {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-cache',
                    'token': sig,
                    "deviceId": deviceId,
                    "app_code": app_code,
                    "app_version": VersionNumber.appVersion,
                    "platform": Platform.OS,
                    "type": OHConfig.typeApp,
                    "oh_token": result
                    };

                    console.log("[DoctorOH] headers request:" + JSON.stringify(headers));

                    fetch(url, {
                        method: type,
                        headers: headers,
                        body: (type != "GET") ? JSON.stringify(_ohmsg) : null,
                    })
                    .then((response) => response.json())
                    .then((responseData) => {
                        this.ShowFullLog("[DoctorOH] body response:" + JSON.stringify(responseData));
                        //mot tai khoan dang nhap 2 thiet bi
                        if(url.toString().search("/online/ping") !== -1){
                            if(responseData.error.code == '007'){
                                OHModel.logOut();
                                let data = {tokenInValid: true};
                                OHReactToNative.replaceActivity("OHAuthRoot", JSON.stringify(data));
                                // if (Platform.OS != "ios") {
                                //     OHReactToNative.updateBadge(0);
                                // }
                                onDataReceived(responseData)
                            }else{
                                onDataReceived(responseData)
                            }
                        }else{
                            onDataReceived(responseData)
                        }
                        //onDataReceived(responseData)
                    })
                    .catch((error) => {

                        if(callFail){
                            callFail(error.toString());
                        }else {
                            console.warn("fetch error: "+error.toString());
                        }

                    })
                    .done();
            } catch(e) {
                // error reading value
            }
        });
    },

    convertBodyMsg: function(body){
        var _body = {
            one_health_msg: body
        };
        return _body;
    },

    deleteTable(tableName,callback){
        OHDatabase.deleteTable(tableName,callback);
    },

    setPreferencesWithKey: function (key, value,callback) {
        OHDatabase.insertParams(key, value,callback);
    },

    getPreferencesWithKey: function (key, valueCB) {
        OHDatabase.selectParams(key, valueCB);
    },

    setDatabaseUserInfoObject: function (objUserInfo,callback) {
        OHModel.ShowFullLog("OHModel.js-OHModel-setDatabaseUserInfoObject");
        OHDatabase.insertUserInfoObject(objUserInfo,callback);
    },

    getListUsagePhysics: function (callback) {
        OHDatabase.getListUsagePhysics(callback);
    },

    setListUsagePhysics: function (objListUsagePhysics,callback) {
        OHDatabase.insertListUsagePhysics(objListUsagePhysics,callback);
    },

    getListUnitsPhysics: function (callback) {
        OHDatabase.getListUnitsPhysics(callback);
    },

    setListUnitsPhysics: function (objListUnitsPhysics,callback) {
        OHDatabase.insertListUnitsPhysics(objListUnitsPhysics,callback);
    },

    setDatabaseUserInfo: function (username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar) {
        OHDatabase.insertUserInfo(username, firstname, lastname, sex, email, birthday, type, address, ward, district, province, avatar);
    },

    getDatabaseUserInfo: function (valueCB) {
        OHDatabase.selectUserInfo(valueCB);
    },

    setDatabaseNotiReaded: function(time, valueCB) {
        OHDatabase.makeReadNotiById(time, valueCB);
    },

    setDatabaseAllNotiReaded: function(valueCB) {
        OHDatabase.makeAllNotiReaded(valueCB);
    },

    setDatabaseNotiSeen: function(valueCB) {
        OHDatabase.makeAllNotiSeen(valueCB);
    },

    getDatabaseUserInfoObject: function (valueCB) {
        OHDatabase.selectUserInfoObject(valueCB);
    },

    setDatabaseNoti: function (idNoti, titleNoti, bodyNoti, typeNoti, extraNoti, timeNoti, isreadedNoti) {
        OHDatabase.insertNotifition(idNoti, titleNoti, bodyNoti, typeNoti, extraNoti, timeNoti, isreadedNoti);
    },

    getDatabaseNoti: function (valueCB) {
        OHDatabase.selectNotifition(valueCB);
    },

    //Message New

    deleteDatabaseListMessagesNew: function () {
        OHDatabase.deleteListMessagesNew();
    },

    setDatabaseListMessagesNew: function (listChatMessNew) {
        OHDatabase.insertListMessagesNew(listChatMessNew);
    },

    getDatabaseListMessagesNew: function (valueCB) {
        OHDatabase.selectListMessagesNew(valueCB);
    },

    // //Message Old
    //
    // setDatabaseMessages: function (idRoomMess, idMess, textMess, createAtMess, userIdMess, userNameMess, userAvatarMess, userFromIdMess, userFromNameMess, userFromAvatarMess, imageMess, isreadedMess, typeMess) {
    //     OHDatabase.insertMessages(idRoomMess, idMess, textMess, createAtMess, userIdMess, userNameMess, userAvatarMess, userFromIdMess, userFromNameMess, userFromAvatarMess, imageMess, isreadedMess, typeMess);
    // },
    //
    // getDatabaseMessagesGroup: function (valueCB) {
    //     OHDatabase.selectMessagesGroup(valueCB);
    // },
    //
    // getDatabaseMessagesGroupBadge: function (valueCB) {
    //     OHDatabase.selectMessagesGroupBadge(valueCB);
    // },
    //
    // getDatabaseMessagesById: function (roomId, valueCB) {
    //     OHDatabase.selectMessagesById(roomId, valueCB);
    // },
    //
    // deleteDatabaseMessagesById: function (roomId, valueCB) {
    //     OHDatabase.deleteMessagesById(roomId, valueCB);
    // },
    //
    // makeUnreadDatabaseMessagesById: function (roomId, valueCB) {
    //     OHDatabase.makeUnreadMessagesById(roomId, valueCB);
    // },
    //
    // makeReadDatabaseMessagesById: function (roomId, valueCB) {
    //     OHDatabase.makeReadMessagesById(roomId, valueCB);
    // },

    logOut: function () {
        OHDatabase.dropDatabase();
        this.clearAsyncStorage();
    },

    clearAsyncStorage: function () {
        AsyncStorage.setItem("ID", "");
        AsyncStorage.setItem("AUTH", "");
        AsyncStorage.setItem("USERNAME", "");
        AsyncStorage.setItem("APPINTRO", "");
        AsyncStorage.setItem("LASTTIMECHAT", "");
        AsyncStorage.setItem("CONFIGS", "");
        AsyncStorage.setItem("JSON_SOCIAL_CACHE", "");
        AsyncStorage.setItem("TIME_CLEAR_SOCIAL_CACHE", "0");

        AsyncStorage.setItem("CONTACT_LIST", "");
        
        AsyncStorage.setItem("OH_TOKEN", "");
        AsyncStorage.removeItem("SUGGEST_NEW_IMAGE");
    },

    ShowFullLog(data_, isError = false) {
        try {
            if (typeof data_ === "object") {
                data_ = JSON.stringify(data_)
            }
            else {
                data_ = data_ + "";
            }

            let begin = 0;
            let end = 3000;
            if (data_.length < end) {
                console.log(data_);
            } else {
                let res = data_.substring(begin, end);
                console.log(res);
                this.ShowFullLog(data_.substring(end, data_.length),isError);
            }
        }
        catch (err) {

        }
    },

    overwriteNavBar: function(navigator){
        if(navigator && navigator.navigationContext && navigator.navigationContext.currentRoute){
            var route = navigator.navigationContext.currentRoute;
            route.leftButtonTitle = (Platform.OS == "ios") ? "empty" : "empty";
            route.leftButtonIcon = null;
            if(Platform.OS == "ios")
                navigator.replace(route);
        }
    },

    getID(one_health_msg){
        if(one_health_msg){
            if(one_health_msg._id){
                return one_health_msg._id;
            }else if(one_health_msg.id){
                return one_health_msg.id;
            }
        }
        return 0;
    },

    getNameSex(sex){
        if(sex){
            for (const item of OHConfig.sexList){
                if(item.value == sex){
                    return item.text;
                }
            }
        }
        return " ";
    },

    hasVietnamese: function (text) {
        var re = /[ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂưăạảấầẩẫậắằẳẵặẹẻẽềềểỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵỷỹ]/i;
        return re.test(text);
    },

    getFullName(data){
        if(data == null){
            return "";
        }
        var userName = "";
        var userName = (data.last_name ? data.last_name + " " : "") + (data.first_name ? data.first_name : "");
        return userName.trim();
    },

    getFullName_2(first_name, last_name){
        var userName = "";
        var userName = (last_name ? last_name + " " : "") + (first_name ? first_name : "");
        return userName.trim();
    },

    getSocialAvatar(url){
        let uriAvatar = url;
        if(uriAvatar && uriAvatar != ''){
            let n = uriAvatar.includes("profile");
            if(n == false){
                uriAvatar = "";
            }
        }
        return uriAvatar;
    },

    formatPastTimeVn:function(date){
      var currentDate=new Date();
      var compareDate=new Date(date);
      if (currentDate.getFullYear()==compareDate.getFullYear()) {
          if (currentDate.getMonth()==compareDate.getMonth()&&currentDate.getDate()==compareDate.getDate()) {
              moment.updateLocale('en', {
                  relativeTime : {
                      future: "trong %s",
                      past:   "%s trước",
                      s  : 'vài giây',
                      ss : '%d giây',
                      m:  "một phút",
                      mm: "%d phút",
                      h:  "một giờ",
                      hh: "%d giờ",
                      d:  "một ngày",
                      dd: "%d ngày",
                      M:  "một tháng",
                      MM: "%d tháng",
                      y:  "một năm",
                      yy: "%d năm"
                    }
                });
                moment.locale('en');
                return moment(date).fromNow();
          }else {
            return moment(compareDate).format('HH:mm DD/MM/YYYY');
          }
      }else {
        return moment(compareDate).format('HH:mm DD/MM/YYYY');
      }

    },

    getYearOld: function (birthday) {
        let olds = "";
        let durationTime = OHModel.durationDate(OHModel.getTimeFormServer(birthday).getTime(), OHModel.getCurrentTotalMiliSeconds());
        if (durationTime.year > 0) {
            olds = durationTime.year + " tuổi";
        } else if (durationTime.month > 0) {
            olds = durationTime.month + " tháng tuổi";
        } else {
            olds = durationTime.day + " ngày tuổi";
        }
        return olds;
    },

    formatPhone: function(text){
        let result = '';
        if(text.length > 7){
            result = text.substring(0, 4) + ' ' + text.substring(4, 7) + ' ' + text.substring(7, text.length);
        } else {
            result = text;
        }
        return result;
    }
    
};
module.exports = OHModel;
