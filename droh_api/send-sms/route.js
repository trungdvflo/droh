const Router = require('express').Router();
const TokenSecuriy = require('../helper/token_security');
const {
  GetList,
  GetDetail,
  AddNewGroup,
  UpdateGroup,
  DeleteGroup,
  GetStatusByType,
  SendSMSFromOther,
  SendSmsFromAdmin
} = require('./controller');

Router.use(TokenSecuriy.CheckTokenRequest);

Router.route('/')
  .get(GetList)
  .post(AddNewGroup);

Router.post('/send-immediately', SendSMSFromOther);

Router.post('/send-sms-admin',SendSmsFromAdmin);

Router.get('/get-status/:orderType', GetStatusByType);

Router.route('/:groupId')
  .get(GetDetail)
  .put(UpdateGroup)
  .delete(DeleteGroup);

module.exports = Router;
