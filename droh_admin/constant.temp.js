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
    PHA_UPDATE_ORDER_URL : "/v101/orders/updateStatus/:code",
    PHA_CANCEL_ORDER_URL : "/orders/cancel/:code",
    PHA_USER : "dev",
    PHA_PAS : "cntt2020",
    MONEY_PER_POINT : 20000,
    HIS_REG_PATIENT : "/api/patient_info/regist",
    HIS_DEV: "http://hisnew.onehealth.vn:8080",
    HIS_LIVE: "http://hisnew.onehealth.vn",
    HIS_TOKEN : "55abbe84f48701bc8b3873c72c804bac7a70b3ed2_2942_droh",
    HIS_AUTH : "ZGV2OmNudHQyMDIw",
    // DRKHOA 
    DRKHOA_DEV: "http://hisnew.onehealth.vn:8080",
    DRKHOA_LIVE: "http://hisnew.onehealth.vn",
    DRKHOA_TOKEN : "55abbe84f48701bc8b3873c72c804bac7a70b3ed2_2942_droh",
    DRKHOA_AUTH : "ZGV2OmNudHQyMDIw",
    SERVER_REPORT : "http://localhost:3300",
    HIS_REGIS_APPOINT: "/api/patient_info/regist_appointment",
    HIS_UPDATE_APPOINT : "/api/patient_info/update_appointment",
    HIS_PROFILES_FIND : "/api/patient_info/find4regist",
    HIS_DOCTOR_FIND : "/api/doctor/find",
    HIS_SERVICES_HISTORY:"/api/out_patient_new_regist/load_history",
    ENV : "dev",
    CURRENCY : 0, // module format-currency,
    DEFAULT_SERVICE_IMG : "/image",
    SERVER_AI : "http://192.168.1.225:7089",
    AI_LOGIN : "/login.cgi",    
    AI_SUGGEST_SEPECIALITY : "/aiservice.cgi",
    AI_CONFRIM : "/quesansfeedback.cgi",
    LOCUS_CONSTANT:{//DEV
        clientId: "onehealth-devo",
        server: {
          "domain": "https://locus-api.com/v1/client/onehealth-devo",
          "username": "onehealth-devo",
          "password": "1dd62f56-d5d5-4313-9381-7d6632282a71"
        }
    },
    // LOCUS_CONSTANT:{//PRO
    //     clientId: "onehealth",
    //     server: {
    //         domain: 'https://locus-api.com/v1/client/onehealth',
    //         username: 'onehealth',
    //         password: '239e937a-dbad-4bd8-8e57-ed888d5f7baa'
    //     }
    // },
    UNG_BUOU_API: "http://api.bvungbuou.vn/api",
    PAC_API : {
      drkhoa : {
          url : "http://cls.onehealth.vn:8180",
          key : "UVv82EnMP008LB7h",
          secret : "d9737d97efe1fdd7446156b69ce4b3a0c21c86"
      },
      hong_duc : {
          url : "http://cls.onehealth.vn:8180",
          key : "UVv82EnMP008LB7h",
          secret : "d9737d97efe1fdd7446156b69ce4b3a0c21c86"
      }
  }
}

module.exports =  varContant;