const cron = require('node-cron');
const { autoApplyPromotion, checkAndDelete, memberInfoQuery, autoUpdateFitnessUsers } = require('./autoApplyPromotion');

const applyChatPromotion = cron.schedule('15 * * * *', () => {
  console.log('AUTO APPLY PROMOTION CHAT FITNESS IS RUNNING !');
  (async () => {
    try {
      await autoApplyPromotion(
        memberInfoQuery(`AND DATEDIFF(\`df_contract_mbs\`.\`mbs_end_date\`, NOW()) > 0`),
        'chat',
        'percent',
        100,
        'Miá»…n phÃ­ sá»‘ láº§n Ä‘áº·t cÃ¢u há»i cÃ¹ng bÃ¡c sÄ© = sá»‘ thÃ¡ng Ä‘Äƒng kÃ½ há»™i viÃªn'
      );
      console.log("=====> Check and auto apply promotion chat code for fitness's member is DONE !");
    } catch (error) {
      console.log('has error', error);
    }
  })();
});

const checkingChatPromotion = cron.schedule('25 * * * *', () => {
  (async () => {
    try {
      await checkAndDelete('chat');
      console.log("=====> Check and delete apply promotion chat code for fitness's member is DONE !");
    } catch (error) {
      console.log('has error', error);
    }
  })();
});

const applyVideoCallPromotion = cron.schedule('35 * * * *', () => {
  console.log('AUTO APPLY PROMOTION VIDEO FITNESS IS RUNNING !');
  (async () => {
    await autoApplyPromotion(
      memberInfoQuery(`AND DATEDIFF(\`df_contract_mbs\`.\`mbs_end_date\`, NOW()) > 0`),
      'video',
      'amount',
      60000,
      'Miá»…n phÃ­ sá»‘ láº§n video call = sá»‘ thÃ¡ng Ä‘Äƒng kÃ½ há»™i viÃªn'
    );
    console.log("=====> Check and auto apply promotion video code for fitness's member is DONE !");
    await checkAndDelete('video');
  })();
});

const checkingVideoCallPromotion = cron.schedule('45 * * * *', () => {
  (async () => {
    await checkAndDelete('video');
    console.log("=====> Check and delete apply promotion video code for fitness's member is DONE !");
  })();
});

const updateFitnessTime = `10 10 * * *`;
const updateFitnessUsers = cron.schedule(updateFitnessTime, () => {
  console.log('AUTO UPDATE FITNESS USERS');
  autoUpdateFitnessUsers();
});

module.exports = {
  applyChatPromotion,
  checkingChatPromotion,
  applyVideoCallPromotion,
  checkingVideoCallPromotion,
  updateFitnessUsers
};
