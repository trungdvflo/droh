const Helper = require('../../helper/helper');
// const ErrUtil = require('../../error_code');
const Config = require('../../config/config.json');
// const UserModel = require('../../models/user');
const ProfileModel = require('../../models/profile');
const ErrUtil = require('../../error_code')

const _getProfileFromPatientCode = async (patientCode, profileCode = '') => {
  try {
    const profileCond = {
      'his_profile.patient_code': patientCode,
      deleted: { $ne: true }
    };
    if (profileCode && profileCode !== '') {
      profileCond['code'] = profileCode;
    }
    const profileInfo = await ProfileModel.Model.findOne(profileCond).lean();
    return profileInfo;
  } catch (error) {
    return null;
  }
};

const _getRequestUrl = type => {
  let result = '';
  if (type === 'ticket') {
    result = Config.droh_api + '/his_api/collect_pay/patient_info/';
  } else if (type === 'treatment') {
    result = Config.droh_api + '/his_api/collect_pay/treatment_info/';
  } else if (type === 'prescription') {
    result = Config.droh_api + '/his_api/collect_pay/pres_list/';
  } else if (type === 'treatment_detail') {
    result = Config.droh_api + '/his_api/collect_pay/payment_service/find_treatment_service';
  }
  return result;
};

const _getHisData = async (type, patientCode, query, headers) => {
  let url = _getRequestUrl(type) + patientCode;
  const respOutpatient = await Helper.RequestPromise({
    url,
    qs: query,
    headers,
    json: true
  });
  if (respOutpatient.result === true || respOutpatient.result === 'true') {
    return respOutpatient.one_health_msg;
  }
  return null;
};

const _getSummaryData = async (patientCode, query, headers, profileCode) => {
  // Get Data from HIS 
  const [patientOut, presInfo, patientIn] = await Promise.all([
    _getHisData('ticket', patientCode, query, headers),
    _getHisData('prescription', patientCode, query, headers),
    _getHisData('treatment', patientCode, query, headers)
  ]);

  let patient_info = null;
  // Set info patient
  if (!patient_info && patientIn && patientIn.patient_info) {
    patient_info = { ...patientIn.patient_info };
  } else
    if (!patient_info && patientOut && patientOut.patient_info) {
      patient_info = { ...patientOut.patient_info };
    } else if (!patient_info && presInfo && presInfo.patient_info) {
      patient_info = { ...presInfo.patient_info };
    }
  // Format to response
  const out_patient =
    patientOut && patientOut.summary instanceof Array && patientOut.summary[0] ? patientOut.summary[0] : null;
  const in_patient = {
    treatment_list: patientIn && patientIn.treatment_list ? patientIn.treatment_list : null
  };
  const pres_list = presInfo && presInfo.pres_list ? presInfo.pres_list : null;
  return {
    patient_info,
    out_patient,
    in_patient,
    pres_list
  };
};

const _getDetailTreatment = async (patientId, checkInOutRecordId, headers,source) => {
  let url = _getRequestUrl('treatment_detail');
  const resp = await Helper.RequestPromise({
    url,
    method : "POST",
    body: {
      one_health_msg: {
        patientId: patientId,
        checkInOutRecordId
      }
    },
    headers,
    json: true
  });
  console.log(resp)
  if (resp.result === true || resp.result === 'true') {
    return resp.one_health_msg;
  }
  return null;
}

module.exports = {
  SearchPatient: async function (req, res, next) {
    try {
      var query = req.query || {};
      var param = req.params;
      // var user = req.user;
      var headers = { oh_token: param.oh_token && param.oh_token !== '' ? param.oh_token : req.headers.oh_token };
      const patientCode = param.patient_code;
      const profileCode = query.profile_code;

      query.stat = true;
      // const selectUserFields = {
      //   _id: 1
      // };
      // Sai logic
      // let checkUser = await UserModel.Model.findOne({ username: param.patient_code })
      //   .select(selectUserFields)
      //   .lean();

      // if (!checkUser) {
      //   result.profiles = await ProfileModel.Model.find({ user: checkUser._id, deleted: { $ne: true } }).lean();
      // }

      // Ngoai Tru
      // var respOutpatient = await Helper.RequestPromise({
      //   url: Config.droh_api + '/his_api/collect_pay/patient_info/' + param.patient_code,
      //   qs: query,
      //   headers: headers,
      //   json: true
      // });

      // if (respOutpatient.result == 'true') {
      //   result.patient_info = respOutpatient.one_health_msg.patient_info;
      //   result.out_patient = {
      //     summary: respOutpatient.one_health_msg.summary
      //   };
      // }
      const respData = await _getSummaryData(patientCode, query, headers, profileCode);

      return Helper.successHandler(res, true, 200, respData);
    } catch (ex) {
      console.error(ex);
      Helper.exceptionHandler(res, ex.message);
    }
  },
  SearchTreatment: async function (req, res, next) {
    try {
      let query = req.query || {};
      let param = req.param || {}
      let source = query.source || 'hong_duc';
      var headers = { oh_token: param.oh_token && param.oh_token !== '' ? param.oh_token : req.headers.oh_token };
      if (!query.patientId)
        return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'vi', 'Bạn cần gữi Id bệnh nhân.'))

      if (!query.checkInOutRecordId)
        return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'vi', 'Cần thông tin đợt điều trị.'))

      let result = await _getDetailTreatment(query.patientId, query.checkInOutRecordId,headers, source);
      if (!result)
        return Helper.successHandler(res, false, 201, {}, ErrUtil.GetERR('DataInvalid', 'vi'))

      return Helper.successHandler(res, true, 200, result)

    } catch (ex) {
      console.error(ex);
    }
  }
};
