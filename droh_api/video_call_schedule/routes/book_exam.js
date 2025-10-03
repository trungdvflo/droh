const BookExamRoute = require('express').Router();
const { BookExamCtrl } = require('../controllers');
BookExamRoute.get('/check-price', BookExamCtrl.CheckPrice);
BookExamRoute.route('/')
  .get(BookExamCtrl.List)
  .post(BookExamCtrl.Create);
BookExamRoute.route('/admin').get(BookExamCtrl.ListAdmin);

BookExamRoute.route('/:id/confirm').get(BookExamCtrl.UserConfirmUpdateTime);

BookExamRoute.route('/:id')
  .put(BookExamCtrl.UpdateByID)
  .get(BookExamCtrl.Detail);
module.exports = BookExamRoute;
