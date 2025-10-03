const { expect } = require('chai');
const request = require('supertest');
const mongoose = require('mongoose');
const InvoiceModel = require('../../models/invoice');

const configs = {
  apiHost: 'http://localhost:3030',
  hospitalSource: 'hong_duc',
  requestHeaders: {
    oh_token:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbiI6IjViZWVmN2NjYTI0NmRlMTlhYzhmYjUwYSIsImlhdCI6MTU3MzAyODgxMn0.wbM_HOqDjKyC-gMWnCjCb_naOTxa7Si2Mp9ywlg0BNI',
    Accept: 'application/json'
  },
  patientCode: 379559,
  mongoConnectString: 'mongodb://mobile:123456@10.32.0.2:27017/OneHealthDB'
};

// const queryParam = `?hospital_source=${configs.hospitalSource}`;
const queryParam = '';

const _get = async url => {
  try {
    return await request(configs.apiHost)
      .get(url)
      .set(configs.requestHeaders)
      .expect(200);
  } catch (error) {
    throw new Error(error.message);
  }
};

const _post = async (url, data) => {
  try {
    return await request(configs.apiHost)
      .post(url)
      .set(configs.requestHeaders)
      .send(data)
      .expect(200);
  } catch (error) {
    throw new Error(error.message);
  }
};

const _checkHisRequestData = serverRes => {
  if (serverRes.hasOwnProperty('his_meta') === false || Object.keys(serverRes.his_meta).length === 0) {
    return false;
  }
  if (
    serverRes.his_meta.hasOwnProperty('requestData') === false ||
    Object.keys(serverRes.his_meta.requestData).length === 0
  ) {
    return false;
  }
  if (
    serverRes.his_meta.hasOwnProperty('responseData') === false ||
    Object.keys(serverRes.his_meta.responseData).length === 0
  ) {
    return false;
  }
  return true;
};

const _checkHisInvoiceExist = serverRes => {
  if (serverRes.hasOwnProperty('his_meta') === false || Object.keys(serverRes.his_meta).length === 0) {
    return false;
  }
  if (serverRes.his_meta.hasOwnProperty('invoice') === false || Object.keys(serverRes.his_meta.invoice).length === 0) {
    return false;
  }
  if (serverRes.his_meta.invoice.hasOwnProperty('pay_receipt_id') === false) {
    return false;
  }
  if (serverRes.his_meta.invoice.hasOwnProperty('his_invoice') === false) {
    return false;
  }
  return true;
};

const _checkHasHisDataRequest = async paidInvId => {
  try {
    const paidInvoice = await InvoiceModel.findById(paidInvId).select({ his_meta: 1, status: 1 });
    if (!paidInvoice) {
      return null;
    }
    const hisMeta = { ...paidInvoice._doc.his_meta._doc };
    if (hisMeta.hasOwnProperty('requestData') === false || Object.keys(hisMeta.requestData).length === 0) {
      return null;
    }
    if (hisMeta.hasOwnProperty('responseData') === false || Object.keys(hisMeta.responseData).length === 0) {
      return null;
    }
    return paidInvoice._doc;
  } catch (error) {
    throw new Error(error);
  }
};

const _checkIsRefund = async paidInvId => {
  try {
    const refundInv = await InvoiceModel.findOne({
      invoiceRefund: paidInvId,
      status: 'paid'
    });
    return refundInv ? true : false;
  } catch (error) {
    throw new Error(error);
  }
};

describe('HIS THU THỘ API', function() {
  before(function() {
    return mongoose.connect(
      configs.mongoConnectString,
      {
        useMongoClient: true
      },
      err => {
        if (err) {
          console.log(' --------- Connect to db is fail !!!');
        } else {
          console.log(' --------- Connected to mongodb');
        }
      }
    );
  });

  after(async function() {
    await mongoose.disconnect();
    console.log(' --------- Db is disconnected !');
  });

  describe('THANH TOÁN NGOẠI TRÚ', function() {
    const ticketUrl = '/his_api/collect_pay/patient_info/' + configs.patientCode + queryParam;
    const payForTicketUrl = '/his_api/collect_pay/patient_info/payment_service' + queryParam;
    let ticketRequest;
    before(async function() {
      ticketRequest = await _get(ticketUrl);
    });
    describe('LẤY DANH SÁCH NGOẠI TRÚ', function() {
      it('Kiểm tra patient_info và summary', function() {
        if (ticketRequest.body.result == 'true') {
          expect(ticketRequest.body.one_health_msg).to.have.property('patient_info');
          expect(ticketRequest.body.one_health_msg).to.have.property('summary');
          expect(ticketRequest.body.one_health_msg.summary.length).to.gt(0, 'Danh sách ngoại trú rỗng !');
          expect(ticketRequest.body.one_health_msg.summary[0]).to.have.property('ticket_id');
        } else {
          this.skip();
        }
      });
      it('Hiển thị lỗi cho FE', function() {
        if (ticketRequest.body.result != 'true') {
          expect(ticketRequest.body.error).to.have.property('description');
          expect(ticketRequest.body.error.description).to.not.equal('');
        } else {
          this.skip();
        }
      });
    });
    describe('THỰC HIỆN THANH TOÁN', () => {
      let payResult;
      let paidInv;
      before(async function() {
        const { result, one_health_msg } = ticketRequest.body;
        if (result == 'true' && one_health_msg.summary.length > 0) {
          const requestData = {
            one_health_msg: {
              patient_code: configs.patientCode,
              ticket_id: one_health_msg.summary[0].ticket_id,
              hospital_source: 'hong_duc'
            }
          };
          payResult = await _post(payForTicketUrl, requestData);
        }
      });
      it('Thanh toán thành công', function() {
        if (payResult && payResult.body.result == 'true') {
          expect(_checkHisRequestData(payResult.body.one_health_msg)).to.be.true;
          expect(_checkHisInvoiceExist(payResult.body.one_health_msg)).to.be.true;
        } else {
          this.skip();
        }
      });
      it('Trả về lỗi nếu thất bại', function() {
        if (payResult && payResult.body.result != 'true') {
          expect(payResult.body.error).to.have.property('description');
          expect(payResult.body.error.description).to.not.equal('');
        } else {
          this.skip();
        }
      });
      it('Kiểm tra data request bên HIS', async function() {
        if (payResult && payResult.body.result != 'true' && payResult.body.one_health_msg.paidInvId) {
          paidInv = await _checkHasHisDataRequest(payResult.body.one_health_msg.paidInvId);
          expect(paidInv).to.not.equal(null, 'Không tìm thấy data request bên HIS');
        } else {
          this.skip();
        }
      });
      it('Kiểm tra hoàn tiền', async function() {
        if (payResult && payResult.body.result != 'true' && paidInv && paidInv.status === 'paid') {
          const isRefund = await _checkIsRefund(payResult.body.one_health_msg.paidInvId);
          expect(isRefund).to.equal(true, 'Hoá đơn chưa được hoàn tiền');
        } else {
          this.skip();
        }
      });
    });
  });

  describe('TẠM ỨNG NỘI TRÚ', function() {
    const findTreatmentUrl = '/his_api/collect_pay/treatment_info/' + configs.patientCode + queryParam;
    const cashInForTreatmentUrl = '/his_api/collect_pay/treatment_info/payment_tamung' + queryParam;
    let treatmentRequest;
    let validTreamentItem;
    before(async function() {
      treatmentRequest = await _get(findTreatmentUrl);
    });
    describe('DANH SÁCH NỘI TRÚ', function() {
      it('Kiểm tra dữ liệu trả về', function() {
        if (treatmentRequest.body.result == 'true') {
          expect(treatmentRequest.body.one_health_msg).to.have.property('treatment_list');
          expect(treatmentRequest.body.one_health_msg.treatment_list.length).to.gt(
            0,
            'Không tìm thấy thông tin nội trú'
          );
          if (treatmentRequest.body.one_health_msg.treatment_list.length > 0) {
            validTreamentItem = treatmentRequest.body.one_health_msg.treatment_list.find(
              item => item && item.closed == 0 && item.hasOwnProperty('check_in_out_hospital_record_id')
            );
            expect(validTreamentItem).to.not.equal(undefined, 'Bệnh nhân đã xuất viện !');
          }
        } else {
          this.skip();
        }
      });
      it('Gọi HIS không thành công', function() {
        if (treatmentRequest.body.result != 'true') {
          expect(ticketRequest.body.error).to.have.property('description');
          expect(ticketRequest.body.error.description).to.not.equal('');
        } else {
          this.skip();
        }
      });
    });
    describe('THỰC HIỆN TẠM ỨNG 100K', function() {
      let payResult;
      let paidInv;
      before(async function() {
        if (validTreamentItem) {
          const requestData = {
            one_health_msg: {
              patient_code: configs.patientCode,
              check_in_out_hospital_record_id: validTreamentItem.check_in_out_hospital_record_id,
              amount: 100000,
              hospital_source: 'hong_duc'
            }
          };
          payResult = await _post(cashInForTreatmentUrl, requestData);
        }
      });
      it('Kiểm tra dữ liệu trả về', function() {
        if (payResult && payResult.body.result == 'true') {
          expect(_checkHisRequestData(payResult.body.one_health_msg)).to.be.true;
          expect(_checkHisInvoiceExist(payResult.body.one_health_msg)).to.be.true;
        } else {
          this.skip();
        }
      });
      it('Trả về lỗi nếu thất bại', function() {
        if (payResult && payResult.body.result != 'true') {
          expect(payResult.body.error).to.have.property('description');
          expect(payResult.body.error.description).to.not.equal('');
        } else {
          this.skip();
        }
      });
      it('Kiểm tra data request bên HIS', async function() {
        if (payResult && payResult.body.result != 'true' && payResult.body.one_health_msg.paidInvId) {
          paidInv = await _checkHasHisDataRequest(payResult.body.one_health_msg.paidInvId);
          expect(paidInv).to.not.equal(null, 'Không tìm thấy data request bên HIS');
        } else {
          this.skip();
        }
      });
      it('Kiểm tra hoàn tiền', async function() {
        if (payResult && payResult.body.result != 'true' && paidInv && paidInv.status === 'paid') {
          const isRefund = await _checkIsRefund(payResult.body.one_health_msg.paidInvId);
          expect(isRefund).to.equal(true, 'Hoá đơn chưa được hoàn tiền');
        } else {
          this.skip();
        }
      });
    });
    describe('THỤC HIỆN TẠM ỨNG 80K < 100K', function() {
      it('Trả về lỗi', async function() {
        const requestData = {
          one_health_msg: {
            patient_code: configs.patientCode,
            check_in_out_hospital_record_id: validTreamentItem.check_in_out_hospital_record_id,
            amount: 80000,
            hospital_source: 'hong_duc'
          }
        };
        const payResult = await _post(cashInForTreatmentUrl, requestData);
        expect(payResult.body.result).to.not.satisfy(function(target) {
          return target == 'false';
        });
        expect(payResult.body.error).to.have.property('description');
        expect(payResult.body.error.description).to.not.equal('');
      });
    });
    describe('TÀI KHOẢN KHÔNG ĐỦ', function() {
      it('Trả về lỗi', async function() {
        const requestData = {
          one_health_msg: {
            patient_code: configs.patientCode,
            check_in_out_hospital_record_id: validTreamentItem.check_in_out_hospital_record_id,
            amount: 999999999,
            hospital_source: 'hong_duc'
          }
        };
        const payResult = await _post(cashInForTreatmentUrl, requestData);
        expect(payResult.body.result).to.not.satisfy(function(target) {
          return target == 'false';
        });
        expect(payResult.body.error).to.have.property('description');
        expect(payResult.body.error.description).to.not.equal('');
      });
    });
  });

  describe('THANH TOÁN TOA THUỐC', function() {
    const presListUrl = '/his_api/collect_pay/pres_list/' + configs.patientCode + queryParam;
    const payForPresUrl = '/his_api/collect_pay/pay_for_prescription' + queryParam;
    let presList;
    before(async function() {
      presList = await _get(presListUrl);
    });
    describe('LẤY DANH SÁCH TOA THUỐC', function() {
      it('Kiểm tra dữ liệu trả về', function() {
        if (presList.body.result == 'true') {
          expect(presList.body.one_health_msg).to.have.property('patient_info');
          expect(presList.body.one_health_msg).to.have.property('pres_list');
          expect(presList.body.one_health_msg.pres_list.length).to.gt(0, 'Danh sách thuốc rỗng !');
          expect(presList.body.one_health_msg.pres_list[0]).to.have.property('detail');
          expect(presList.body.one_health_msg.pres_list[0].detail).to.have.property('prescription_item');
          expect(presList.body.one_health_msg.pres_list[0].detail.prescription_item.length).to.gt(
            0,
            'Danh sách chi tiết thuốc rỗng !'
          );
        } else {
          this.skip();
        }
      });
      it('Hiển thị lỗi cho FE', function() {
        if (presList.body.result != 'true') {
          expect(presList.body.error).to.have.property('description');
          expect(presList.body.error.description).to.not.equal('');
        } else {
          this.skip();
        }
      });
    });
    describe('THỰC HIỆN THANH TOÁN', () => {
      let payResult;
      let paidInv;
      before(async function() {
        const { result, one_health_msg } = presList.body;
        if (result == 'true' && one_health_msg.pres_list.length > 0) {
          const requestData = {
            one_health_msg: {
              hospital_source: 'hong_duc',
              patient_info: one_health_msg.patient_info,
              pres_data: one_health_msg.pres_list[0],
              drug_list: one_health_msg.pres_list[0].detail.prescription_item
            }
          };
          payResult = await _post(payForPresUrl, requestData);
        }
      });
      it('Thanh toán thành công', function() {
        if (payResult && payResult.body.result == 'true') {
          expect(_checkHisRequestData(payResult.body.one_health_msg)).to.be.true;
          expect(_checkHisInvoiceExist(payResult.body.one_health_msg)).to.be.true;
        } else {
          this.skip();
        }
      });
      it('Trả về lỗi nếu thất bại', function() {
        if (payResult && payResult.body.result != 'true') {
          expect(payResult.body.error).to.have.property('description');
          expect(payResult.body.error.description).to.not.equal('');
        } else {
          this.skip();
        }
      });
      it('Kiểm tra data request bên HIS', async function() {
        if (payResult && payResult.body.result != 'true' && payResult.body.one_health_msg.paidInvId) {
          paidInv = await _checkHasHisDataRequest(payResult.body.one_health_msg.paidInvId);
          expect(paidInv).to.not.equal(null, 'Không tìm thấy data request bên HIS');
        } else {
          this.skip();
        }
      });
      it('Kiểm tra ẩn toa thuốc nếu thất bại', async function() {
        if (payResult && payResult.body.result != 'true' && paidInv) {
          expect(paidInv.his_meta).to.have.property('his_prescription');
          expect(paidInv.his_meta.his_prescription).to.have.property('hide_drug_list');
          expect(paidInv.his_meta.his_prescription.hide_drug_list.length).to.gt(0, 'Danh sách toa thuốc ẩn rỗng !');
          expect(paidInv.his_meta.his_prescription).to.have.property('drug_list');
          expect(paidInv.his_meta.his_prescription.drug_list.length).to.equal(0, 'Danh sách toa thuốc chưa bị ẩn !');
        } else {
          this.skip();
        }
      });
    });
  });
});
