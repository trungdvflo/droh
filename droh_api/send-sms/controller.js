const Helper = require('../helper/helper');
const templateSMS = require('../templateSMS');
const { SendSMSModel, orderType, orderStatus } = require('./model');
const { getOrSttByType, getSmsMessage } = require('./helpers');
const { SendSMS } = require('../service/sms');

// ----------- GET LIST

const GetList = async (req, res, next) => {
  try {
    const query = req.query;
    const page = query.page ? parseInt(query.page) : 1;
    const limit = query.limit ? parseInt(query.limit) : 20;
    const skip = (page - 1) * limit;
    const sort = { updatedAt: -1 };
    const groupName = typeof query.group_name === 'string' && query.group_name !== '' ? query.group_name : null;
    const phone = typeof query.phone_number === 'string' && query.phone_number !== '' ? query.phone_number : null;
    const queryCond = {};
    if (groupName) {
      queryCond['groupName'] = { $regex: groupName };
    }
    if (phone) {
      queryCond['phones'] = phone;
    }
    const getData = SendSMSModel.find(queryCond)
      .sort(sort)
      .skip(skip)
      .limit(limit);
    const getTotal = SendSMSModel.count(queryCond);
    const [data, total] = await Promise.all([getData, getTotal]);
    const finalResult = {
      data,
      total,
      orderType,
      orderStatus
    };
    return Helper.successHandler(res, true, 200, finalResult);
  } catch (error) {
    return Helper.exceptionHandler(res, error);
  }
};

// ----------- GET DETAIL

const GetDetail = async (req, res, next) => {
  try {
    const groupId = req.params.groupId;
    const groupDetail = await SendSMSModel.findById(groupId);
    if (!groupDetail) {
      return Helper.exceptionHandler(res, {
        status: 400,
        message: 'Không tìm thấy groupId'
      });
    }
    return Helper.successHandler(res, true, 200, groupDetail);
  } catch (error) {
    return Helper.exceptionHandler(res, error);
  }
};

// ----------- ADD NEW GROUP

const AddNewGroup = async (req, res, next) => {
  try {
    const clientData = req.body.one_health_msg;
    if (Object.keys(clientData).length <= 0) {
      throw new Error('Data không chính xác !');
    }
    // const missField = _checkFieldEnough(clientData);
    // if (typeof missField === 'string') {
    //   throw new Error(missField);
    // }
    const newGroup = await SendSMSModel.create(clientData);
    return Helper.successHandler(res, true, 200, newGroup);
  } catch (error) {
    return Helper.exceptionHandler(res, error);
  }
};

// --------- UPDATE BY _ID

const UpdateGroup = async (req, res, next) => {
  try {
    const groupId = req.params.groupId;
    const clientData = req.body.one_health_msg;
    const updateGroup = await SendSMSModel.findByIdAndUpdate(
      groupId,
      {
        $set: clientData
      },
      {
        new: true
      }
    );
    if (!updateGroup) {
      return Helper.exceptionHandler(res, {
        status: 400,
        message: 'Không tìm thấy groupId !'
      });
    }
    return Helper.successHandler(res, true, 200, updateGroup);
  } catch (error) {
    return Helper.exceptionHandler(res, error);
  }
};

// ----------- DELETE GROUP BY ID

const DeleteGroup = async (req, res, next) => {
  try {
    const groupId = req.params.groupId;
    const deleteResult = await SendSMSModel.findByIdAndRemove(groupId);
    if (!deleteResult) {
      return Helper.exceptionHandler(res, {
        status: 400,
        message: 'Không tìm thấy groupId !'
      });
    }
    return Helper.successHandler(res, true, 200, deleteResult);
  } catch (error) {
    return Helper.exceptionHandler(res, error);
  }
};

// ----------- GET ORDER STATUS BY TYPE

const GetStatusByType = (req, res, next) => {
  try {
    const orderType = req.params.orderType;
    const result = getOrSttByType(orderType);
    return Helper.successHandler(res, true, 200, result);
  } catch (error) {
    return Helper.exceptionHandler(res, error);
  }
};

//  ------------ SEND SMS FROM OTHER

const SendSMSFromOther = async (req, res, next) => {
  const orderData = req.body.one_health_msg;
  const requireFields = ['categoryType', 'order_status', 'code'];
  try {
    if (!orderData || typeof orderData !== 'object') {
      throw new Error('orderData is not found !');
    } else {
      let missedField;
      for (let i = 0; i < requireFields.length; i++) {
        const requireKey = requireFields[i];
        if (!Object.keys(orderData).includes(requireKey)) {
          missedField = requireKey;
          break;
        }
      }
      if (missedField) {
        throw new Error(`${missedField} is not found 1`);
      }
    }
    const checkOrderType = orderType.indexOf(orderData.categoryType) >= 0;
    const checkOrderStatus = orderStatus.indexOf(orderData.order_status) >= 0;
    if (checkOrderType && checkOrderStatus) {
      const groupList = await SendSMSModel.find({
        active: true,
        orderType: orderData.categoryType,
        orderStatus: orderData.order_status
      }).select({ phones: 1 });
      const isValid = groupList && groupList.length > 0 ? true : false;
      if (isValid) {
        const rawList = groupList.reduce((rs, groupItem) => {
          const groupPhones = groupItem._doc.phones;
          if (groupPhones.length > 0) {
            rs = rs.concat(groupPhones);
          }
          return rs;
        }, []);
        const clearList = [];
        if (rawList.length > 0) {
          const setOfList = new Set(rawList);
          if (setOfList.size > 0) {
            const iterList = setOfList.values();
            let iterItem = iterList.next();
            while (iterItem.done === false) {
              clearList.push(iterItem.value);
              iterItem = iterList.next();
            }
          }
        }
        if (clearList.length) {
          let appendOrderCode = '';
          if (orderData.code && typeof orderData.code === 'string') {
            appendOrderCode = `(${orderData.code})`;
          }
          const smsContent = await getSmsMessage(orderData.categoryType, orderData.order_status, appendOrderCode);
          const sendSMSPromise = [];
          for (let i = 0; i < clearList.length; i++) {
            const sendSMSProItem = SendSMS(clearList[i], smsContent);
            sendSMSPromise.push(sendSMSProItem);
          }
          Helper.successHandler(res, true, 200, {});
          return await Promise.all(sendSMSPromise);
        }
      }
    }
  } catch (error) {
    console.error('[SendSMSFromOther] error: ', error);
  }
  return Helper.successHandler(res, true, 200, {});
};

//  ------------ SEND SMS FROM ADMIN
const SendSmsFromAdmin = async (req, res, next) => {
  try {
    var data = req.body.one_health_msg ? req.body.one_health_msg : {};

    if (!data.phones) {
      return Helper.exceptionHandler(res, new Error("Not have Phonenumber"));
    }

    if (!data.key && !templateSMS[data.key]) {
      return Helper.exceptionHandler(res, new Error("Missing key template"));
    }

    let content = templateSMS[data.key];
    if (data.key_replace){
      for(let i=0 ;i < data.key_replace.length;i++){
        content = content.replace(`{{${data.key_replace[i].key}}}`,data.key_replace[i].value);
      }
    }
    var phones = data.phones;
    let results = [];
    if (phones && phones.length > 0)
      for (let i = 0; i < phones.length; i++) {
        let phone = phones[i];
        let sendSms = await SendSMS(phone, content, { send: true });
        if (!sendSms) {
          Helper.exceptionHandler(res, new Error(`Can't send sms phone : ${phone}`));
        }
        results.push(phone);
      }
      return Helper.successHandler(res, true, 200, { phones: results });      

  } catch (ex) {
    console.error(ex);
    return Helper.exceptionHandler(res, ex);
  }
};

module.exports = {
  GetList,
  GetDetail,
  AddNewGroup,
  UpdateGroup,
  DeleteGroup,
  GetStatusByType,
  SendSMSFromOther,
  SendSmsFromAdmin
};
