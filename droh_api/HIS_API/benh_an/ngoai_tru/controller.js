const { ResponseFormat, exceptionHandler } = require('../../../helper/helper');
const { createRequest, getResDataByClass } = require('./helpers');
const GET_LIST_ENDPOINT = '/api/doctor_outpatient/load_basic_medical_records';
const GET_DETAIL_ENDPOINT = '/api/doctor_outpatient/load_detail_medical_records';

const validateGetDetail = clientData => {
  let errField = null;
  if (typeof clientData !== 'object' || Object.keys(clientData).length === 0) {
    errField = 'giá trị tham số';
  } else {
    const requireFields = ['emr_template_id', 'emr_detail_id', 'emr_class_name', 'medical_record_id', 'patient_emr_id'];
    for (let i = 0; i < requireFields.length; i++) {
      const reqField = requireFields[i];
      if (!clientData[reqField]) {
        errField = reqField;
        break;
      }
    }
  }
  return errField;
};

const GetList = async (req, res, next) => {
  try {
    const patient_id = req.params.patientId;
    if (!patient_id || patient_id === '') {
      throw new Error('Vui lòng cho biết ID bệnh nhân !');
    }
    const requestData = { patient_id, enum_patient_type: 2 };
    const rawList = await createRequest(GET_LIST_ENDPOINT, 'post', requestData);
    if (!rawList || typeof rawList === 'string') {
      console.error('======> CALL HIS RESULT: ', rawList);
      throw new Error('Không thể kết nối đến hệ thống HIS !');
    }
    if (rawList.success != true || rawList.error.code !== 200) {
      throw new Error(rawList.error.message);
    }
    return ResponseFormat(res, true, rawList.data);
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

const GetDetail = async (req, res, next) => {
  try {
    const patient_id = req.params.patientId;
    const clientData = req.query;
    const errField = validateGetDetail(clientData);
    if (errField) {
      throw new Error(`Không tìm thấy ${errField} !`);
    }
    const requestData = {
      ...clientData,
      patient_id
    };
    const rawData = await createRequest(GET_DETAIL_ENDPOINT, 'post', requestData);
    if (rawData.success != true || rawData.error.code !== 200) {
      throw new Error(rawData.error.message);
    }
    const resData = getResDataByClass(rawData['data'], clientData['emr_class_name']);
    return ResponseFormat(res, true, resData);
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

module.exports = {
  GetList,
  GetDetail
};
