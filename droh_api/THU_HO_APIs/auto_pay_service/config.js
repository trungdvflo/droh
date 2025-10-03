const LIMIT_AJUST_MILISECOND = 1000 * 60 * 3; // 3 minutes
const EXPIRE_PENDING_TIME = 1000 * 60 * 60 * 2; // 2 HOURS

const NOT_DELAY_TYPES = {
  'pay_pres': {
    delayTime: 0
  }
}

module.exports = {
  LIMIT_AJUST_MILISECOND,
  EXPIRE_PENDING_TIME,
  NOT_DELAY_TYPES
}