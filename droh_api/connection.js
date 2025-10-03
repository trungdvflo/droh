var mongoose = require("mongoose");
var serverConfig = require("./config/config.json");
const Connection = {
  social: mongoose.createConnection(serverConfig.socialUrlDB, {
    useNewUrlParser: true,
    useMongoClient: true,
    // connectTimeoutMS: 500000,
    // socketTimeoutMS: 500000,
    keepAlive: true,
    reconnectTries: 30000
  }),
  epay: mongoose.createConnection(serverConfig.epayDB, {
    useNewUrlParser: true,
    useMongoClient: true,
    // connectTimeoutMS: 500000,
    // socketTimeoutMS: 500000,
    keepAlive: true,
    reconnectTries: 30000
  })
};

Connection.social.on("connected", () => {
  console.log("Connect to database social network success!");
});

Connection.epay.on("connected", () => {
  console.log("Connect to database epay network success!");
});

module.exports = Connection;