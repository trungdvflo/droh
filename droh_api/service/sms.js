var smsModel = require('mongoose').model('sms', require('../schema/sms'));
var Config = require('../config/config.json');
var smsHelper = require('../helper/soap');
const providerMobile = require('../helper/provider_mobile');
const provider = 'fibo';
const ProviderTypes = {
  minhphuc: true,
  azt_sms: true
};
var Helper = require('../helper/helper');
module.exports = {
  SendSMS: async function(phone, sms) {
    try {
      // Just send 1 phone
      var phone = Helper.ChangeNewNumber(phone);
      var newSMS = {};
      newSMS.message = sms;
      newSMS.phones = [
        {
          phone: phone,
          provider: providerMobile.phoneNumber(phone)
        }
      ];
      if (provider) newSMS.provider = provider;
      var createdSMS = await smsModel.create(newSMS);
      if (!createdSMS) return false;

      console.log('Config.sms.active', Config.sms);
      if (!Config.sms || !Config.sms.active) {
        //var sent = smsHelper.SendSMSPromise(phone, sms, true);
        var updated = await smsModel.update(
          { _id: createdSMS._id },
          { $set: { status: 'not_send', modified_time: new Date() } }
        );
        return updated;
      }

      if (provider == 'minhphuc') {
        var sent = await smsHelper.SendSMSPromise(phone, sms, true);
        console.log('send ==', sent);
        if (!sent) {
          var updated = await smsModel.update(
            { _id: createdSMS._id },
            { $set: { status: 'fail', modified_time: new Date() } }
          );
          return updated;
        }

        var result = sent;
        if (typeof sent == 'string') result = JSON.parse(sent);
        // For provider Minh Phuc
        if (result['return'] > 0) {
          // Success
          var updated = await smsModel.update(
            { _id: createdSMS._id },
            { $set: { status: 'sent', modified_time: new Date() } }
          );
          return updated;
        } else {
          var error = {
            code: -1,
            message: ''
          };

          var message = '';
          switch (result['return']) {
            case -3:
              message = 'Out of quota';
              break;
            case -4:
              message = 'Not enough params';
              break;
            case -5:
              message = 'Recipient invalid';
              break;
            case -6:
              message = 'Message is null';
              break;
            case -7:
              message = 'BrandName is null';
              break;
            case -8:
              message = 'Ip address Invalid';
              break;
            case -9:
              message = 'BrandName not register';
              break;
            case -10:
              message = 'Recipient not receiver SMS message';
              break;
            case -11:
              message = 'User postpaid';
              break;
            case -12:
              message = 'BrandName has existed in system';
              break;
            case -13:
              message = 'Ip has existed in system';
              break;
            case -14:
              message = 'Out of length message';
              break;
            case -15:
              message = 'Not support telcos';
              break;
            case -17:
              message = 'Authentication faild';
              break;
            case -20:
              message = 'Brandname existed';
              break;
            case -21:
              message = 'Out of limit recipient (500 recipients) (use for sendSmsToListPhone)';
              break;
            default:
              message = 'Unknown';
              break;
          }

          error.code = result['return'];
          error.message = message;
          var updated = await smsModel.update(
            { _id: createdSMS._id },
            { $set: { status: 'fail', modified_time: new Date(), error: error } }
          );
          return error;
        }
      }

      if (provider == 'azt_sms') {
      }

      if (provider == 'fibo') {
        var sent = await smsHelper.SendSMSFIBO(phone, sms, true);
        console.log('send ==', sent);
        if (!sent) {
          // Request Time out
          var updated = await smsModel.update(
            { _id: createdSMS._id },
            { $set: { status: 'fail', error: { message: 'Request Error' }, modified_time: new Date() } }
          );
          return updated;
        } else if (sent.string && sent.string.SMS && sent.string.SMS.Code == '200') {
          var updated = await smsModel.update(
            { _id: createdSMS._id },
            { $set: { status: 'sent', error: sent, modified_time: new Date() } }
          );
          return updated;
        } else {
          var updated = await smsModel.update(
            { _id: createdSMS._id },
            { $set: { status: 'fail', error: sent, modified_time: new Date() } }
          );
          return updated;
        }
      }
    } catch (ex) {
      console.error(ex);
      return false;
    }
  }
};

//
