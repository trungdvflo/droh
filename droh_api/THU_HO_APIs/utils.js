const InvoiceModel = require('../models/invoice');
const AccountModel = require('../models/account');
const InvoiceService = require('../service/invoice');

const getDiffDate = (currentDate, fromDate) => {
  const date1 = new Date(currentDate);
  const date2 = new Date(fromDate);
  const diffTime = Math.abs(date1 - date2);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

const updateHisRequestForInv = async (invId, requestData) => {
  try {
    let updateStatus = await InvoiceModel.Model.findByIdAndUpdate(
      invId,
      {
        $set: {
          'his_meta.requestData': requestData
        }
      },
      { new: true }
    );
    return updateStatus;
  } catch (error) {
    console.error('[updateHisRequest]', error);
  }
};

const updateHisResponseForInv = async (invId, responseData) => {
  try {
    let updateStatus = await InvoiceModel.Model.findByIdAndUpdate(
      invId,
      {
        $set: {
          'his_meta.responseData': responseData
        }
      },
      { new: true }
    );
    return updateStatus;
  } catch (error) {
    console.error('[updateHisResponse]', error);
  }
};

const waitFor = second => {
  return new Promise((resolve, reject) => {
    try {
      return setTimeout(function() {
        return resolve();
      }, second * 1000);
    } catch (error) {
      return reject(error.message);
    }
  });
};

const payForInvoice = async invId => {
  try {
    return await InvoiceService.PaymentInvoice(invId);
  } catch (error) {
    throw new Error(error.message);
  }
};

const CheckAccountAndCreateInvoice = async (userId, totalPrice, invInfo, payIt = true) => {
  const accountInfo = await AccountModel.Model.findOne({
    user: userId
  });
  const accountBalance = parseFloat(accountInfo.balance);
  totalPrice = parseFloat(totalPrice);
  if (invInfo.cashType === 'out' && (!accountInfo || accountBalance < 0 || accountBalance < totalPrice)) {
    throw new Error('balanceIsNotEnough');
  }
  const invoiceInfo = await InvoiceModel.Model.create(invInfo);
  if (payIt === true) {
    await waitFor(2);
    await payForInvoice(invoiceInfo._id);
  }
  return invoiceInfo;
};

const _checkExist = async invId => {
  const invInfo = await InvoiceModel.Model.findOne({
    _id: invId
  });
  if (!invInfo) {
    throw new Error('Hoá đơn được hoàn tiền không tồn tại !');
  }
  return invInfo;
};

const _checkRefundedBefore = async invId => {
  const refundInv = await InvoiceModel.Model.findOne({
    invoiceRefund: invId
  });
  if (refundInv) {
    throw new Error('Hoá đơn đã đươc hoàn tiền trước đó !');
  }
  return true;
};

const checkRefunded = async invId => {
  const promiseArr = [];
  promiseArr.push(_checkExist(invId));
  promiseArr.push(_checkRefundedBefore(invId));
  return await Promise.all(promiseArr);
};

const hideDrugList = async cashInInvoice => {
  const updateData = {
    'his_meta.his_prescription.drug_list': [],
    'his_meta.his_prescription.hide_drug_list': [
      ...cashInInvoice['_doc']['his_meta']['_doc']['his_prescription']['_doc']['drug_list']
    ]
  };
  return await InvoiceModel.Model.findByIdAndUpdate(cashInInvoice._id, {
    $set: updateData
  });
};

const CreateRefundInvoice = async cashInInvoice => {
  try {
    await checkRefunded(cashInInvoice._id);
    let refundInvType = cashInInvoice.invoiceType;
    if (cashInInvoice.invoiceType === 'his_thuho_toathuoc') {
      refundInvType = 'refund_his_thuho_toathuoc';
      if (cashInInvoice.his_meta.his_prescription.drug_list.length > 0) {
        await hideDrugList(cashInInvoice);
      }
    } else if (cashInInvoice.invoiceType === 'his_thuho_ngoaitru') {
      refundInvType = 'refund_his_thuho_ngoaitru';
    } else if (cashInInvoice.invoiceType === 'his_tamung_noitru') {
      refundInvType = 'refund_his_tamung_noitru';
    } else if (cashInInvoice.invoiceType === 'his_thanhtoan_xuatvien') {
      refundInvType = 'refund_his_thanhtoan_xuatvien';
    }
    const refundData = {
      invoiceType: refundInvType,
      invoiceRefund: cashInInvoice._id,
      his_meta: cashInInvoice.his_meta,
      cashType: 'in',
      payment: 'prepay',
      creator: cashInInvoice.creator,
      user: cashInInvoice.user,
      originMoney: cashInInvoice.originMoney,
      totalMoney: cashInInvoice.totalMoney,
      originCredit: cashInInvoice.originCredit,
      totalCredit: cashInInvoice.totalCredit,
      thuho_source: cashInInvoice.thuho_source
    };
    if (cashInInvoice.hospital_source !== '') {
      refundData['hospital_source'] = cashInInvoice.hospital_source;
    }
    if (refundInvType === 'refund_his_thanhtoan_xuatvien') {
      const cashType = cashInInvoice.cashType === 'in' ? 'out' : 'in';
      refundData['cashType'] = cashType;
    }
    const invoiceInfo = await InvoiceModel.Model.create(refundData);
    await waitFor(2);
    await payForInvoice(invoiceInfo._id);
    return invoiceInfo;
  } catch (error) {
    console.log('[CreateRefundInvoice] ', error);
    throw new Error(error.message);
  }
};

module.exports = {
  getDiffDate,
  updateHisRequest: updateHisRequestForInv,
  updateHisResponse: updateHisResponseForInv,
  payForInvoice,
  hideDrugList,
  CheckAccountAndCreateInvoice,
  CreateRefundInvoice
};
