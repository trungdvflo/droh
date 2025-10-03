const Router = require('express').Router();
const {
  GetListCtrl,
  CreateNewCtrl,
  GetProfilesCtrl,
  UpdateConfigCtrl,
  DeleteConfigCtrl,
  CheckAutoPay,
  CustomUpdateCtrl,
  GetScheduleList,
  RepaySchedule,
  AutoPayImmediately
} = require('./controllers');
const { CheckTokenRequest } = require('../../helper/token_security');

Router.use(CheckTokenRequest);

Router.route('/schedule/:scheduleId').get(RepaySchedule);
Router.route('/schedule').get(GetScheduleList);

Router.get('/check-auto-pay/:user_id', CheckAutoPay);
Router.post('/pay-immediately', AutoPayImmediately);

Router.get('/search/:username/:source', GetProfilesCtrl);

Router.route('/:id')
  .put(UpdateConfigCtrl)
  .delete(DeleteConfigCtrl);

Router.route('/')
  .get(GetListCtrl)
  .post(CreateNewCtrl)
  .put(CustomUpdateCtrl);

module.exports = Router;
