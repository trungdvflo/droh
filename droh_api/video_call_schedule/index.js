const VideoCallRoutes = require('./routes')
const VideoCallModels = require('./models')
require('./tasks/cron_jobs')

module.exports = {
  Route: VideoCallRoutes,
  Models: VideoCallModels
}