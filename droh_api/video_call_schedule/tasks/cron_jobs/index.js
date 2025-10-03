// =============================== CRON JOBS ===============================

// Send remind noti to doctor + set expire schedule
require('./send_remind_noti');

// Check expire one week before
require('./check_expire');

// send remind noti to user
require('./send_remind_user')