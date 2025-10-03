/**
 * Created by Admin on 3/18/2017.
 */
var logger = require('../helper/logger');
var validator = require('validator');
var Helper = require('../helper/helper');
var Contants = require('../contants')
var logHelper = {
    funcName : "",
    fileName : "validator",
    type : "validator"
}
var Error = require('./error');
var logObj = "";
var isEmail =  function (strEmail) {
    logHelper.funcName = "isEmail";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call isEmail!!!",logObj);
    try{
        var lastAtPos = strEmail.lastIndexOf('@');
        var lastDotPos = strEmail.lastIndexOf('.');
        return (lastAtPos < lastDotPos && lastAtPos > 0 && strEmail.indexOf('@@') == -1 && lastDotPos > 2 && (strEmail.length - lastDotPos) > 2);
    }catch (ex){
        logger.error(ex,logObj)
        return false;
    }

}

var isDate = function (strDate) {
    logHelper.funcName = "isDate";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call isDate!!!",logObj);
    try{
        var dateValid =  validator.toDate(strDate);
        if(!dateValid){
            return false
        }

        return true;
    }catch (ex){
        logger.error(ex,logObj)
        return false;
    }
}

var isPhone = function (strPhone) {

    logHelper.funcName = "isPhone";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call isPhone!!!",logObj);
    try{
        if (!strPhone || strPhone == undefined ){
            strPhone = ""
        }

        if (strPhone && strPhone.toString()[0] != "0"){
            return false
        }

        return true;
        strPhone = strPhone.toString();
       var result = validator.isMobilePhone(strPhone);
        Helper.ConsoleLog(strPhone);
       Helper.ConsoleLog(result)
       return result;
    }catch (ex){
        logger.error(ex,logObj)
        return false;
    }
}

var isPassword = function (strPassword) {
    logHelper.funcName = "isPhone";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call isPhone!!!",logObj);
    try{
        strPassword =  strPassword === undefined ? "" : strPassword;
    }catch (ex){
        logger.error(ex,logObj)
        return false;
    }
}

var isMongoID  = function (strID) {
    logHelper.funcName = "isMongoID";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call isMongoID!!!",logObj);
    try{
        if (!strID || strID == undefined){
            strID = ""
        }
        var result = validator.isMongoId(strID);
        return result;
    }catch (ex){
        logger.error(ex,logObj)
        return false;
    }
}

var isUserValid = function (user) {
    logHelper.funcName = "isUserValid";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call isUserValid!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{

        if (!user  ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (user.sex){
            if (!validator.isInt(user.sex)){
                error.error = Error.GetError("U007" , "Sex invalid");
                error.status = false;
                return error;
            }

            if (user.sex != 1 && user.sex != 2 && user.sex != 3){
                error.error = Error.GetError("U007" , "Sex invalid");
                error.status = false;
                return error;
            }
        }



        if (user.email){
            if (!isEmail(user.email)){
                error.error = Error.GetError("U008" , "Email invalid");
                error.status = false;
                return error;
            }
        }

        if (user.type){
            if (!validator.isInt(user.type)){
                error.error = Error.GetError("U009" , "User type invalid");
                error.status = false;
                return error;
            }
        }


        if (user.type){
            if ( user.type != 1 && user.type!= 2 && user.type != 3 && user.type != 4 ){
                error.error = Error.GetError("U009" , "User type invalid");
                error.status = false;
                return error;
            }
        }

        if (user.avatar){
            if (!user.avatar.id || !isMongoID(user.avatar.id)  ){
                error.error = Error.GetError("I001" , "image id invalid");
                error.status = false;
                return error;
            }

        }


    }catch (ex){
        logger.error(ex,logObj)
    }

    error.error = Error.GetError("003","Unknown error")
    error.status = true;
    return error;
}

var isEmpty = function (str) {
    logHelper.funcName = "isEmpty";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call isEmpty!!!",logObj);
    try{
        if (!str){
            return true;
        }
        return  validator.isEmpty(str);
    }catch (ex){
        logger.error(ex,logObj);
        return true;
    }
}

var ValidVerifyCode = function (verifyCode) {
    logHelper.funcName = "isUserValid";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call isUserValid!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if (!verifyCode || !verifyCode.pin_code || !verifyCode.phone){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isNumber(verifyCode.pin_code)){
            error.error = Error.GetError("VC003" , "pin code invalid");
            error.status = false;
            return error;
        }

        if (!isPhone(verifyCode.phone)){
            error.error = Error.GetError("U010" , "phone invalid");
            error.status = false;
            return error;
        }
    }catch (ex){
        logger.error(ex,logObj)
    }

    error.error = Error.GetError("003","Unknown error")
    error.status = true;
    return error;
}

var isNumber = function (value) {
    logHelper.funcName = "isNumber";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call isNumber!!!",logObj);
    try{
        if (!value || value == undefined){
            value = ""
        }

        return validator.isNumeric(value.toString())
    }catch (ex){
        logger.error(ex,logObj);
        return false;
    }
}

var ValidQuestion = function (question) {
    logHelper.funcName = "ValidQuestion";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidQuestion!!!",logObj);
    var error = {
        error : {},
        status : false
    }

    try{
        if (!question || !question.id || !question.distributor || !question.distributor.id
            || !question.status){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(question.distributor.id)){
            error.error = Error.GetError("Q003" , "Distributor id invalid");
            error.status = false;
            return error;
        }

        if (!isNumber(question.status)){
            error.error = Error.GetError("Q009" , "Status mus be a number");
            error.status = false;
            return error;
        }

        if ( question.status <= 0 && question.status > 4 ){
            error.error = Error.GetError("Q010" , "Status invalid");
            error.status = false;
            return error;
        }

        if (question.status == 2){
            if ( !question.speciality || !question.speciality.id ){
                error.error = Error.GetError("001" , "Request invalid format");
                error.status = false;
                return error;
            }

            if (!isMongoID(verifyCode.speciality.id)){
                error.error = Error.GetError("Q004" , "Speciality id invalid");
                error.status = false;
                return error;
            }
        }

        if (!isMongoID(question.id)){
            error.error = Error.GetError("Q005" , "Question id invalid");
            error.status = false;
            return error;
        }



    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidForReplyQuestion = function (question) {
    logHelper.funcName = "ValidForReplyQuestion";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidForReplyQuestion!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if (!question || !question.id || !question.replier || !question.replier.id || !question.answer ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (isEmpty(question.answer)){
            error.error = Error.GetError("Q008" , "Answer can not be blank");
            error.status = false;
            return error;
        }

        if (!isMongoID(verifyCode.replier.id)){
            error.error = Error.GetError("Q007" , "Replier id invalid");
            error.status = false;
            return error;
        }

        if (!isMongoID(question.id)){
            error.error = Error.GetError("Q005" , "Question id invalid");
            error.status = false;
            return error;
        }


    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }

    error.status = true;
    return error;
}

var ValidFirebaseToken = function (firebaseToken) {
    logHelper.funcName = "ValidFirebaseToken";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidFirebaseToken!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if (!firebaseToken  || !firebaseToken.user || !firebaseToken.user.id || !firebaseToken.token || !firebaseToken.os ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(firebaseToken.user.id )){
            error.error = Error.GetError("F001" , "User id invalid");
            error.status = false;
            return error;
        }

        if (isEmpty(firebaseToken.token )){
            error.error = Error.GetError("F002" , "token can not be empty");
            error.status = false;
            return error;
        }

    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }

    error.status = true;
    return error;
};

var ValidImage = function (image,isEdit) {
    logHelper.funcName = "ValidImage";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidImage!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{

        if (!image ||  !image.data ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isEdit){
            console.log('Imageeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee type: ', image.type);
            //case check for create image
            if (!image.type ){
                console.log('Erroreeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee type: ', image.type);
                error.error = Error.GetError("001" , "Request invalid type format");
                error.status = false;
                return error;
            }
            
            if (!isNumber(image.type)){
                console.log('Erroreeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee image type must be a number : ', image.type);
                error.error = Error.GetError("I003" , "image type must be a number");
                error.status = false;
                return error;
            }

            if (image.type == 1){

                if (!image.user || !image.user.id){
                    error.error = Error.GetError("001" , "Request invalid user format");
                    error.status = false;
                    return error;
                }

                if (!isMongoID(image.user.id)){
                    console.log('Erroreeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee user : ', image.user.id);
                    error.error = Error.GetError("U003" , "id invalid");
                    error.status = false;
                    return error;
                }
            }else if (image.type == 2){
                if (!image.question || !image.question.id){
                    console.log('Erroreeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee image question : ', image.question);
                    error.error = Error.GetError("001" , "Request invalid question format");
                    error.status = false;
                    return error;
                }

                if (!isMongoID(image.question.id)){
                    console.log('Erroreeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee isMongoID : ', image.question.id);
                    error.error = Error.GetError("U003" , "id invalid");
                    error.status = false;
                    return error;
                }
            }
        }

        if (isEmpty(image.data)){
            error.error = Error.GetError("I004" , "image data can not be blank");
            error.status = false;
            return error;
        }

    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidSpeciality = function (speciality) {
    logHelper.funcName = "ValidImage";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidImage!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if (!speciality ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }


    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidDoctorToCreate = function (doctor) {
    logHelper.funcName = "ValidDoctorToCreate";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidDoctorToCreate!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if (!doctor || !doctor.first_name || !doctor.last_name || !doctor.sex || !doctor.doctor_profile || !doctor.doctor_profile.graduation_year
        || !doctor.doctor_profile.specialities || !doctor.doctor_profile.doctor_title || !doctor.birthday){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidChangeStatusByStaff = function (doctor) {
    logHelper.funcName = "ValidDoctorToCreate";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidDoctorToCreate!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if (!doctor || !doctor.status || !doctor.id ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isNumber(doctor.status)){
            error.error = Error.GetError("U017" , "status of user must be a number");
            error.status = false;
            return error;
        }

        if (!isMongoID(doctor.id)){
            Helper.ResponseFormat(res,false,{},Error.GetError("U003" , "User id invalid."))
            return;
        }

    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidSearchQuestion = function (search_question) {
    logHelper.funcName = "ValidSearchQuestion";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidSearchQuestion!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if (!search_question ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }

    error.status = true;
    return error;
}

var ValidCashIn = function (cash_in) {
    logHelper.funcName = "ValidCashIn";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCashIn!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if (!cash_in || !cash_in.user || !cash_in.user.id || !cash_in.value || !cash_in.tran || !cash_in.tran.id ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isNumber( cash_in.value)){
            error.error = Error.GetError("A003" , "value field must be number");
            error.status = false;
            return error;
        }


        if (!isMongoID(cash_in.tran.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

        if (cash_in.value <= 0){
            error.error = Error.GetError("A002" , "Cash in value must be greater than zero.");
            error.status = false;
            return error;
        }

    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidCashOut = function (cash_out) {
    logHelper.funcName = "ValidCashIn";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCashIn!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if (!cash_out || !cash_out.user || !cash_out.user.id || !cash_out.value){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isNumber( cash_out.value)){
            error.error = Error.GetError("A003" , "value field must be number");
            error.status = false;
            return error;
        }

        if (cash_in.value <= 0){
            error.error = Error.GetError("A002" , "Cash in value must be greater than zero.");
            error.status = false;
            return error;
        }


    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidCreteaDoctorWithPassword = function (pin,user) {
    logHelper.funcName = "ValidCreteaDoctorWithPassword";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCreteaDoctorWithPassword!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try {
        if (!pin || !pin.id || !user  || !user.password ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(pin.id )){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

        if (isEmpty(user.password ) || user.password.length < 6){
            error.error = Error.GetError("U002" , "Password is invalid");
            error.status = false;
            return error;
        }

    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidPrescriptionCreate = function (prescription) {
    logHelper.funcName = "ValidPrescription";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidPrescription!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!prescription || !prescription.doctor || !prescription.doctor.id
            || !prescription.patient || !prescription.patient.id || !prescription.prescription
            || !prescription.type ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if(!isMongoID(prescription.patient.id) || !isMongoID(prescription.patient.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

        if (prescription.type != 1 && prescription.type != 2){
            Helper.ConsoleLog("type prescription invalid")
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }
        // type = 1 video call , type = 2 chat
        if ((prescription.type == 1 || prescription.type == 2) && !prescription.room ){
            Helper.ConsoleLog("prescription have not call history")
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (prescription.icd10){
            if(prescription.icd10.length == 0) {
                if (!prescription.diagnose || prescription.diagnose == "") {
                    error.error = Error.GetError("001", "Request invalid format");
                    error.status = false;
                    return error;
                }
            }
        }else{
            if (!prescription.diagnose || prescription.diagnose == "") {
                error.error = Error.GetError("001", "Request invalid format");
                error.status = false;
                return error;
            }
        }

    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidPrescriptionEdit = function (prescription) {
    logHelper.funcName = "ValidPrescription";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidPrescription!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!prescription || !prescription.doctor || !prescription.doctor.id
            || !prescription.patient || !prescription.patient.id || !prescription.prescription
            || !prescription.diagnose ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if(!isMongoID(prescription.patient.id) || !isMongoID(prescription.patient.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidParaclinical = function (paraclinical) {
    logHelper.funcName = "ValidParaclinical";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidParaclinical!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!paraclinical || !paraclinical.doctor || !paraclinical.doctor.id
            || !paraclinical.patient || !paraclinical.patient.id || !paraclinical.services
            || !paraclinical.type || !paraclinical.room){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if(!isMongoID(paraclinical.patient.id) || !isMongoID(paraclinical.patient.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

        if (paraclinical.type  != 1 && paraclinical.type  != 2){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidLike = function (like) {
    logHelper.funcName = "ValidLike";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidLike!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!like || !like.patient || !like.patient.id
            || !like.question || !like.question.id ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if(!isMongoID(like.patient.id) || !isMongoID(like.question.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidConFirmPatient = function (confrim_info) {
    logHelper.funcName = "ValidConFirmPatient";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidConFirmPatient!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try {
        if(!confrim_info || !confrim_info.patient || !confrim_info.patient.id
            || !confrim_info.prescription || !confrim_info.prescription.id || !confrim_info.status ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(confrim_info.patient.id || !isMongoID(confrim_info.prescription.id))){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

        if(!isNumber(confrim_info.status)){
            error.error = Error.GetError("P003" , "Status must be a number.");
            error.status = false;
            return error;
        }

    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidParaclinicalUpdateStatus = function (paraclinical) {
    logHelper.funcName = "ValidParaclinicalUpdateStatus";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidParaclinicalUpdateStatus!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!paraclinical || !paraclinical.patient || !paraclinical.patient.id
            || !paraclinical.paraclinical || !paraclinical.paraclinical.id || !paraclinical.status ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(paraclinical.patient.id || !isMongoID(paraclinical.paraclinical.id))){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

        if(!isNumber(paraclinical.status)){
            error.error = Error.GetError("P003" , "Status must be a number.");
            error.status = false;
            return error;
        }
    }catch (ex){
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidCreateRate = function (rate) {
    logHelper.funcName = "ValidCreateRate";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCreateRate!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!rate || !rate.patient || !rate.patient.id
            || !rate.doctor || !rate.doctor.id || !rate.rate ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(rate.patient.id || !isMongoID(rate.doctor.id))){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

        if(!isNumber(rate.rate)){
            error.error = Error.GetError("RA001" , "Rate must be a number.");
            error.status = false;
            return error;
        }
    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidCreateSpeciality = function (speciality) {
    logHelper.funcName = "ValidCreateSpeciality";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCreateSpeciality!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!speciality || !speciality.name ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidFeedback  = function (feedback) {
    logHelper.funcName = "ValidCreateSpeciality";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCreateSpeciality!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!feedback || !feedback.user || !feedback.user.id || !feedback.content ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (isEmpty(feedback.content)){
            error.error = Error.GetError("FB001" , "Feedback content must not be blank");
            error.status = false;
            return error;
        }

        if (!isMongoID(feedback.user.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidCashPromotionCode = function (cash) {
    logHelper.funcName = "ValidCashPromotionCode";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCashPromotionCode!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!cash || !cash.promotion_code || !cash.promotion_code.code || !cash.user || !cash.user.id){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(cash.user.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }


    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}


var ValidSymptom = function (symptom) {
    logHelper.funcName = "ValidSymptom";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidSymptom!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!symptom || !symptom.name || isEmpty(symptom.name) ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }


    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidMedicalRecord = function (medical_record) {
    logHelper.funcName = "ValidMedicalRecord";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidMedicalRecord!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!medical_record ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }
    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidDoctorTitle = function (doctor_title) {
    logHelper.funcName = "ValidMedicalRecord";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidMedicalRecord!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!doctor_title || !doctor_title.name || isEmpty(doctor_title.name)){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }


    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidConfig = function (config) {
    logHelper.funcName = "ValidMedicalRecord";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidMedicalRecord!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!config || !config.user || !config.user.id || !config.update){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(config.user.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }
    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidCompanyInfo = function (company_info) {
    logHelper.funcName = "ValidCompanyInfo";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCompanyInfob!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!company_info || !company_info.user || !company_info.user.id || !company_info.update){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(company_info.user.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }
    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidGroupUser = function (data) {
    logHelper.funcName = "ValidGroupUser";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidGroupUser!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.user || !data.user.id || !data.group ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(data.user.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

        if (!isMongoID(data.group.role)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }


    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidUpdateDeviceID = function (data) {
    logHelper.funcName = "ValidUpdateDeviceID";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidUpdateDeviceID!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.user || !data.user.id || !data.device_id ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(data.user.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidUpdatePatientinfoFromHis = function (data) {
    logHelper.funcName = "ValidUpdatePatientinfoFromHis";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidUpdatePatientinfoFromHis!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.user || !data.user.id || !data.his_info || !data.his_info.his_id ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(data.user.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidFindListRoomAndMessageByUserID = function (data) {
    logHelper.funcName = "ValidFindListRoomAndMessageByUserID";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidFindListRoomAndMessageByUserID!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.user || !data.user.id ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(data.user.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
        error.status = false;
        return error;
    }
    error.status = true;
    return error;
}

var ValidFindMessengerByRoomID  = function (data) {
    logHelper.funcName = "ValidFindMessengerByRoomID";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidFindMessengerByRoomID!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.room || !data.room.id ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isMongoID(data.room.id)){
            error.error = Error.GetError("004" , "ID invalid");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidSendPinResetPas = function (data) {
    logHelper.funcName = "ValidFindMessengerByRoomID";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidFindMessengerByRoomID!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.user || !data.user.phone ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (!isPhone(data.user.phone)){
            error.error = Error.GetError("U010" , "phone invalid");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidVerifyResetPas = function (data) {
    logHelper.funcName = "ValidVerifyResetPas";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidVerifyResetPas!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.phone || !data.verify || !data.verify.id || !data.password ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidCheckUpdateMessenger = function (data) {
    logHelper.funcName = "ValidCheckUpdateMessenger";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCheckUpdateMessenger!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.user || !data.user.id  ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidUpdateFromPAC = function (data) {
    logHelper.funcName = "ValidUpdateFromPAC";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidUpdateFromPAC!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.services ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }
    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidFindCallOrChat = function (data) {
    logHelper.funcName = "ValidFindCallOrChat";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidFindCallOrChat!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.id || !data.type ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }
    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidCreateICD = function (data) {
    logHelper.funcName = "ValidCreateICD";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCreateICD!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.code || !data.description || !data.status ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }
    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidFindWardByDistrict = function (data) {
    logHelper.funcName = "ValidFindWardByProvinceAndDistrict";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidFindWardByProvinceAndDistrict!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.district || !data.district.id ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }
    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidCreateDeliveryInfo = function (data) {
    logHelper.funcName = "ValidCreateDeliveryInfo";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCreateDeliveryInfo!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.mobile ||!data.create_user || !data.create_user.id
            || !data.first_name || !data.last_name || !data.address
            || !data.province || !data.province.id || !data.district
        || !data.district.id || !data.ward || !data.ward.id || !data.prescription || !data.prescription.id){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }


    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidOnePayCreate  = function (data) {
    logHelper.funcName = "ValidOnePayCreate";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidOnePayCreate!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.type || !data.serial || !data.pin || !data.user || !data.user.id){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if(data.type.toString().toLowerCase() != "mobifone" && data.type.toString().toLowerCase() != "viettel"
        && data.type.toString().toLowerCase() != "vinaphone" && data.type.toString().toLowerCase() != "gate" && data.type.toString().toLowerCase() != "vcoin"
        && data.type.toString().toLowerCase() != "vnmobile"){
            error.error = Error.GetError("1PE001" , "Card type invalid");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidUpdateServiceFromHis = function (data) {
    logHelper.funcName = "ValidOnePayCreate";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidOnePayCreate!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.his_id || !data.services ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (data.services.length > 0 ){

            for(var i =0;i < data.services.length;i++){
                var service = data.services[i];
                if (!service.payment_his_id || !service.invoice_his || !service.mobile_id){
                    error.error = Error.GetError("001" , "Request invalid format");
                    error.status = false;
                    return error;
                }
            }
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidUpdateStatusOrderHis = function (data) {
    logHelper.funcName = "ValidUpdateStatusOrderHis";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidUpdateStatusOrderHis!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.order_status  ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidNotificationRequestCallOrChat = function (data) {
    logHelper.funcName = "ValidUpdateStatusOrderHis";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidUpdateStatusOrderHis!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.doctor || !data.patient ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidCreateByLotNumber = function (data) {
    logHelper.funcName = "ValidCreateByLotNumber";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCreateByLotNumber!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.quantity || !data.money ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidCreateSchedule = function (data) {
    logHelper.funcName = "ValidCreateSchedule";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCreateSchedule!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.doctor || !data.schedule || !data.areas || !data.province || !data.district || !data.ward ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (data.schedule.length == 0 ){
            error.error = Error.GetError("SCH001" , "Schedule invalid");
            error.status = false;
            return error;
        }

        if (data.areas.length == 0 ){
            error.error = Error.GetError("SCH002" , "Area invalid");
            error.status = false;
            return error;
        }

        if ((!data.repeat_week || data.repeat_week != 1) && (!data.active_date || !data.expire_date)){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }


    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidUpdateLocationByID = function (data) {
    logHelper.funcName = "ValidUpdateLocationByID";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidUpdateLocationByID!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.lat || !data.lng ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidFindByScheduleByTimeAndLocation = function (data) {
    logHelper.funcName = "ValidFindByScheduleByTimeAndLocation";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidFindByScheduleByTimeAndLocation!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        /*if(!data || !data.date ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }*/


        if(!data){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if((!data.lat || !data.lng) && !data.district_id){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidCreateAppointment = function (data) {
    logHelper.funcName = "ValidCreateAppointment";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCreateAppointment!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.doctor || !data.patient || !data.appointment_time || !data.address || !data.district || !data.province || !data.ward  ){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidDoctorChangeStatusAppointment = function (data) {
    logHelper.funcName = "ValidGetVersion";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidGetVersion!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.status || !data.appointment){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if(data.status == 6){
            if(!data.speciality){
                error.error = Error.GetError("001" , "Request invalid format");
                error.status = false;
                return error;
            }
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
    }
    error.status = true;
    return error;
}

var ValidGetVersion = function (data) {
    logHelper.funcName = "ValidDoctorChangeStatusAppointment";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidDoctorChangeStatusAppointment!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.app_code || !data.app_version || !data.platform || !data.type){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.status = false;
        error.error = Error.GetError("003","Unknown error")
        return error;
    }
    error.status = true;
    return error;
}

var UpdateDeliveryByCode = function (data) {
    logHelper.funcName = "UpdateDeliveryByCode";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call UpdateDeliveryByCode!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }
    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
        error.status = false;
        return error;
    }
    error.status = true;
    return error;
}

var ValidRatePatient = function (data) {
    logHelper.funcName = "ValidRatePatient";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidRatePatient!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.patient || !data.rate || !data.doctor){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }
    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
        error.status = false;
        return error;
    }
    error.status = true;
    return error;
}

var ValidRateUserByPhone = function (data) {
    logHelper.funcName = "ValidRateUserByPhone";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidRateUserByPhone!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.patient || !data.rate || !data.doctor){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }
    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
        error.status = false;
        return error;
    }
    error.status = true;
    return error;
}

var ValidCreateOrder = function (data) {
    logHelper.funcName = "ValidCreateOrder";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidCreateOrder!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.user || !data.service || !data.payment_type){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if (data.payment_type != 1 && data.payment_type != 2){
            error.error = Error.GetError("P001","Payment id invalid.");
            error.status = false;
            return error;
        }
    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
        error.status = false;
        return error;
    }
    error.status = true;
    return error;
}

var ValidUpdateOrderByPatient = function (data) {
    logHelper.funcName = "ValidUpdateOrderByPatient";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidUpdateOrderByPatient!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.order){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }
    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
        error.status = false;
        return error;
    }
    error.status = true;
    return error;
}

var ValidPharmacyUpdateStatus = function (data) {
    logHelper.funcName = "ValidPharmacyUpdateStatus";
    logObj = Helper.NewObjLogType(logHelper);
    logger.info("call ValidPharmacyUpdateStatus!!!",logObj);
    var error = {
        error : {},
        status : false
    }
    try{
        if(!data || !data.order_status){
            error.error = Error.GetError("001" , "Request invalid format");
            error.status = false;
            return error;
        }

        if(data.order_status != Contants.CANCELED
            && data.order_status != Contants.PROCESSING
            && data.order_status != Contants.DRAFT 
            && data.order_status != Contants.FAILED 
            && data.order_status != Contants.COMPLETED 
            && data.order_status != Contants.DELETED
            && data.order_status != Contants.ON_HOLD
            && data.order_status != Contants.PENDING
            && data.order_status != Contants.REFUNDED
            && data.order_status != Contants.RETURN_TO_PHA
            && data.order_status != Contants.SHIPPED){
            error.error = Error.GetError("Q010" , "Status invalid");
            error.status = false;
            return error;
        }

    }catch (ex){
        Helper.ConsoleLog(ex);
        logger.error(ex,logObj);
        error.error = Error.GetError("003","Unknown error")
        error.status = false;
        return error;
    }
    error.status = true;
    return error;
}
module.exports.isEmail = isEmail;
module.exports.isPhone = isPhone;
module.exports.isPassword = isPassword;
module.exports.isMongoID = isMongoID;
module.exports.isUserValid = isUserValid;
module.exports.isEmpty = isEmpty;
module.exports.isNumber = isNumber;
module.exports.ValidVerifyCode = ValidVerifyCode;
module.exports.ValidQuestion = ValidQuestion;
module.exports.ValidForReplyQuestion = ValidForReplyQuestion;
module.exports.ValidFirebaseToken = ValidFirebaseToken;
module.exports.ValidImage = ValidImage;
module.exports.ValidDoctorToCreate = ValidDoctorToCreate;
module.exports.ValidChangeStatusByStaff = ValidChangeStatusByStaff;
module.exports.ValidSearchQuestion = ValidSearchQuestion;
module.exports.ValidCashIn = ValidCashIn;
module.exports.ValidCashOut = ValidCashOut;
module.exports.ValidCreteaDoctorWithPassword = ValidCreteaDoctorWithPassword;
module.exports.ValidPrescriptionCreate = ValidPrescriptionCreate;
module.exports.ValidPrescriptionEdit = ValidPrescriptionEdit;
module.exports.ValidParaclinical = ValidParaclinical;
module.exports.ValidLike = ValidLike;
module.exports.ValidConFirmPatient = ValidConFirmPatient;
module.exports.ValidParaclinicalUpdateStatus = ValidParaclinicalUpdateStatus;
module.exports.ValidCreateRate = ValidCreateRate;
module.exports.ValidCreateSpeciality = ValidCreateSpeciality;
module.exports.ValidFeedback = ValidFeedback;
module.exports.ValidCashPromotionCode = ValidCashPromotionCode;
module.exports.ValidSymptom = ValidSymptom;
module.exports.ValidMedicalRecord = ValidMedicalRecord;
module.exports.ValidDoctorTitle = ValidDoctorTitle;
module.exports.ValidConfig = ValidConfig;
module.exports.ValidCompanyInfo = ValidCompanyInfo;
module.exports.ValidGroupUser =ValidGroupUser;
module.exports.ValidUpdateDeviceID = ValidUpdateDeviceID;
module.exports.ValidUpdatePatientinfoFromHis = ValidUpdatePatientinfoFromHis;
module.exports.ValidFindListRoomAndMessageByUserID = ValidFindListRoomAndMessageByUserID;
module.exports.ValidFindMessengerByRoomID = ValidFindMessengerByRoomID;
module.exports.ValidSendPinResetPas = ValidSendPinResetPas;
module.exports.ValidVerifyResetPas =ValidVerifyResetPas
module.exports.ValidCheckUpdateMessenger = ValidCheckUpdateMessenger;
module.exports.isDate = isDate;
module.exports.ValidUpdateFromPAC = ValidUpdateFromPAC;
module.exports.ValidFindCallOrChat =ValidFindCallOrChat;
module.exports.ValidCreateICD = ValidCreateICD;
module.exports.ValidFindWardByDistrict =ValidFindWardByDistrict;
module.exports.ValidCreateDeliveryInfo  = ValidCreateDeliveryInfo;
module.exports.ValidOnePayCreate = ValidOnePayCreate;
module.exports.ValidUpdateServiceFromHis = ValidUpdateServiceFromHis;
module.exports.ValidUpdateStatusOrderHis = ValidUpdateStatusOrderHis;
module.exports.ValidNotificationRequestCallOrChat = ValidNotificationRequestCallOrChat;
module.exports.ValidCreateByLotNumber = ValidCreateByLotNumber;
module.exports.ValidCreateSchedule = ValidCreateSchedule;
module.exports.ValidUpdateLocationByID =ValidUpdateLocationByID;
module.exports.ValidFindByScheduleByTimeAndLocation = ValidFindByScheduleByTimeAndLocation;
module.exports.ValidCreateAppointment = ValidCreateAppointment;
module.exports.ValidDoctorChangeStatusAppointment = ValidDoctorChangeStatusAppointment;
module.exports.ValidGetVersion = ValidGetVersion;
module.exports.UpdateDeliveryByCode = UpdateDeliveryByCode;
module.exports.ValidRatePatient = ValidRatePatient;
module.exports.ValidRateUserByPhone = ValidRateUserByPhone;
module.exports.ValidCreateOrder = ValidCreateOrder;
module.exports.ValidUpdateOrderByPatient = ValidUpdateOrderByPatient;
module.exports.ValidPharmacyUpdateStatus = ValidPharmacyUpdateStatus;