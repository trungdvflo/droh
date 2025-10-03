const RootRoute = require('express').Router();
const { CheckTokenRequest } = require('../../helper/token_security');
const DoctorSettingRoute = require('./doctor_setting');
const GeneralSettingRoute = require('./general_setting');
const BookExamRoute = require('./book_exam');
const SpecialityRoute = require('./speciality');
const TokenSecurity = require('../../helper/token_security');
const { jobRoute } = require('../tasks/job_queue');

RootRoute.use('/jobs', jobRoute);

RootRoute.use(function(req, res, next) {
  // Check token here
  console.log('=============== REQUEST =================');
  console.info(req.method);
  console.info(req.originalUrl);
  console.info(req.headers);
  console.info(req.params);
  console.info(req.query);
  console.info(req.body);
  console.log('===============  /REQUEST =================');
  TokenSecurity.CheckTokenRequest(req, res, next);
});

RootRoute.use(CheckTokenRequest);

RootRoute.use('/doctor', DoctorSettingRoute);
RootRoute.use('/config', GeneralSettingRoute);
RootRoute.use('/exam', BookExamRoute);
RootRoute.use('/speciality', SpecialityRoute);

module.exports = RootRoute;
