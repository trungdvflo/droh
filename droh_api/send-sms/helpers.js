// ********* SEND SMS FOR TELESALE (ORDER) *********
const BANTHUOC_QUATOA = 'sale_prescription';
const LAYMAU_TAINHA = 'take_blood';

// ********* THU HO (INVOICE) *********
const NGOAI_TRU = 'his_thuho_ngoaitru';
const NOI_TRU = 'his_tamung_noitru';
const TOA_THUOC = 'his_thuho_toathuoc';
const TempleSMS = require('../templateSMS');



const _getSMSContent = (status, typeString) => {
  let result = 'Có hoá đơn ' + typeString + '';
  switch (status) {
    case 'draft': {
      result += ' mới !';
      break;
    }
    case 'expired': {
      result += ' hết hạn !';
      break;
    }
    case 'wait_regis': {
      result += ' đợi xác nhận !';
      break;
    }
    case 'call_regis': {
      result += ' đã gọi điện xác nhận !';
      break;
    }
    case 'registed': {
      result += ' đã xác nhận !';
      break;
    }
    case 'reg_locus': {
      result += ' đã đăng ký qua Locus !';
      break;
    }
    case 'cancel': {
      result += ' đã huỷ !';
      break;
    }
    case 'refund': {
      result += ' đã hoàn tiền !';
      break;
    }
    case 'done': {
      result += ' đã hoàn thành !';
      break;
    }
    default: {
      result += ' !';
    }
  }
  return result;
};

const _getSMSThuHoContent = async (totalMoney, hisMeta, user) => { 
  let AccountModel = require('../models/account')
  let account = await AccountModel.Model.findOne({ user : user }) 
  let content = TempleSMS.THANH_TOAN_THU_HO

  content = content.replace("{{INV}}", hisMeta.invoice.his_invoice);
  content = content.replace("{{CREDIT}}", totalMoney.toLocaleString())
  content = content.replace("{{BALANCE}}", account.balance.toLocaleString())
  return content;
  // return `Ban da thanh toan thanh cong ma hd ${
  //   hisMeta.invoice.his_invoice
  // } voi so tien ${totalMoney.toLocaleString()} cho ma bn ${hisMeta.patient_info.patient_code} - ${
  //   hisMeta.patient_info.name
  // }. Cam on quy khach. Ho Tro goi 19001900`;
};

const getSmsMessage = async (type, status, appendString = '', invInfo = null) => {
  let result = '';
  switch (type) {
    // *************** Order type *************
    case BANTHUOC_QUATOA: {
      result = await _getSMSContent(status, 'toa thuốc' + appendString);
      break;
    }
    case LAYMAU_TAINHA: {
      result = await _getSMSContent(status, 'lấy máu' + appendString);
      break;
    }
    // *************** Invoice type *************
    case NGOAI_TRU: {
      const { his_meta, totalMoney , user  } = invInfo;
      result = await _getSMSThuHoContent(totalMoney, { ...his_meta._doc },user);
      break;
    }
    case NOI_TRU: {
      const { his_meta, totalMoney , user } = invInfo;
      result = await _getSMSThuHoContent(totalMoney, { ...his_meta._doc },user);
      break;
    }
    case TOA_THUOC: {
      const { his_meta, totalMoney , user} = invInfo;
      result = await _getSMSThuHoContent(totalMoney, { ...his_meta._doc },user);
      break;
    }
    default: {
      result = 'Không có thông tin !';
    }
  }
  return result;
};

const getOrSttByType = orderType => {
  let result = [];
  switch (orderType) {
    case BANTHUOC_QUATOA: {
      result = ['registed', 'cancel'];
      break;
    }
    case LAYMAU_TAINHA: {
      result = ['draft', 'expired', 'call_regis', 'registed', 'reg_locus', 'cancel', 'refund', 'done'];
      break;
    }
    default: {
      result = [];
    }
  }
  return result;
};

module.exports = {
  getSmsMessage,
  getOrSttByType
};
