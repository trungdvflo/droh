const Cron = require('cron').CronJob;
const NodeCron = require('node-cron');
const { updateDailyHandler } = require('./helper');

const EVERY_8_HOUR = '0 0 */8 * * *';
const EVERY_TIME = '* 44 13 * * *';

// const UpdateUrboxDaily = new Cron(EVERY_8_HOUR, updateDailyHandler);
// const UpdateUrboxDaily = new Cron(EVERY_TIME, updateDailyHandler);

const UpdateUrboxDaily = NodeCron.schedule('* */4 * * *', () => {
  console.log('Update URBOX voucher !!!');
  updateDailyHandler();
});

module.exports = {
  UpdateUrboxDaily
};
