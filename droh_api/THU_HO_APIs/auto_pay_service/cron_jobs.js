const NodeCron = require('node-cron');
const AutoPayScheModel = require('./auto_pay_schedule.model');

const SET_EXPIRED_SCHEDULE = '0 59 23 * * *';

const setExpiredSchedules = NodeCron.schedule(
  SET_EXPIRED_SCHEDULE,
  async () => {
    try {
      const today = new Date();
      today.setHours(23, 59, 59, 59);
      const updateCond = {
        created_time: {
          $lt: today
        },
        status: {
          $in: ['draft', 'pending']
        }
      };
      const updateData = {
        status: 'expired',
        error_message: ''
      };
      await AutoPayScheModel.updateMany(updateCond, {
        $set: updateData
      });
    } catch (error) {
      console.error('[Check expired one day] has error: ', error.message);
    }
  },
  {
    scheduled: true,
    timezone: 'Asia/Ho_Chi_Minh'
  }
)

module.exports = {
  setExpiredSchedules
}