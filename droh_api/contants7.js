const varContant = {
    DRAFT : 'draft',
    PROCESSING : 'processing',
    PENDING : 'pending',
    ON_HOLD : 'on-hold',
    COMPLETED : 'completed',
    SHIPPED : 'shipped',
    CANCELED : 'canceled',
    REFUNDED : 'refunded',
    FAILED : 'failed',
    RETURN_TO_PHA : 'return-to-pha',
    DELETED : 'deleted',
    ONEPAY_RATE:[
        {
            "type" : "viettel",
            "rate" : 0.8325
        },
        {
            "type" : "mobifone",
            "rate" : 0.8375
        },
        {
            "type" : "vinaphone",
            "rate" : 0.8375
        },
        {
            "type" : "vnmobile",
            "rate" : 0.8625
        },
        {
            "type" : "gate",
            "rate" : 0.8525
        },
        {
            "type" : "vcoin",
            "rate" : 0.8625
        }
    ],
    PHA_UPDATE_ORDER_URL : "/v101/orders/updateStatus/:code",
    PHA_CANCEL_ORDER_URL : "/orders/cancel/:code",
    PHA_USER : "dev",
    PHA_PAS : "cntt2020",
    OH_FOUNDATION : {
        DONATE_ALL : 'all'
    },
    USER_CONF : [
        {
            type : 1,
            text : 'Admin',
            color : 'red',
            text_color : 'white'
        },
        {
            type : 2,
            text : 'Bác sĩ',
            color : '#1FC8A9',
            text_color : 'white'
        },
        {
            type : 3,
            text : 'user normal',
            color : 'green',
            text_color : 'white'
        },
        {
            type : 4,
            text : 'Quản trị viên',
            color : 'gray',
            text_color : 'white'
        },
        {
            type : 5,
            text : 'Personal Trainer',
            color : '#474747',
            text_color : '#bbff00',
           
        },
        {
            type : 6,
            text : 'Y tá',
            color : '#ff80ff',
            text_color : 'white'
        },
        {
            type : 7,
            text : 'Điều dưỡng',
            color : '#ff9933',
            text_color : 'white'
        },
        {
            type : 8,
            text : 'Dr.fitness',
            color : '#bbff00',
            text_color : 'white',
            icon : 'https://dev-mobile.onehealth.vn/images/icon/ic_fitness.png'
        }
    ],
    LOCK_SERVICE_SIGN : 1440, // 1440 min,
    DEFAULT_SERVICE_URL : "images/gallery/img_khoa_noi_tong_quat.png",
    HIS_DEV: "http://192.168.1.115:8080",
    HIS_LIVE: "http://192.168.1.115",
    HIS_TOKEN : "55abbe84f48701bc8b3873c72c804bac7a70b3ed2_2942_droh",
    HIS_AUTH : "ZGV2OmNudHQyMDIw",
    HIS_GET_CONCLUDE : "/api/patient_info/exam_result",
    HIS_REGIS_APPOINT: "/api/patient_info/regist_appointment",
    HIS_UPDATE_APPOINT : "/api/patient_info/update_appointment",
    HIS_DOCTOR_FIND : "/api/doctor/find_doctor_service",
    HIS_CHECK_TIME_AVAI : "/api/doctor/available_time",
    ENV : "dev",    
    IS_CACHE_PDF : true,
    CACHE_PDF : "/var/project/pdf",
    SERVER_REPORT : "http://192.168.3.238:3300", 
    SERVER_AI : "http://192.168.1.225:7089",
    AI_LOGIN : "/login.cgi",    
    AI_SUGGEST_SEPECIALITY : "/aiservice.cgi",
    FIND_HIS_PROFILE : "/api/patient_info/find4regist",
    HIS_REG_PATIENT : '/api/patient_info/regist'
}

module.exports =  varContant;
