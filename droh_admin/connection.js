var mongoose = require('mongoose');
var serverConfig = require('./config/config.json') 
const Connection = {
    social: mongoose.createConnection(serverConfig.socialUrlDB),
    log : mongoose.createConnection(serverConfig.log_db),
}

Connection.social.on("connected",() => {
    console.log("Connect to database social network success!");
})


Connection.log.on("connected",() => {
    console.log("Connect to database log success!");
})




module.exports = Connection;