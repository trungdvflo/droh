let targetConfig = {
  host: '192.168.1.228',
  port: 3306,
  username: 'dev_droh',
  password: 'bvdkbotui2020',
  database: 'dev_drfitness'
};

if (process.env.ENV === 'production') {
  targetConfig = {
    host: '192.168.1.228',
    port: 3306,
    username: 'droh',
    password: 'droh2020',
    database: 'drfitness'
  };
}

module.exports = targetConfig;

// Terminal connect command: mysql -h 192.168.1.228 -P 3306 -u droh -D drfitness -p
