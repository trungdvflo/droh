const mongoose = require("mongoose");
mongoose
  .connect("mongodb://mobile:123456@192.168.3.238:27017/OneHealthDB")
  .then(() => console.log("connect DB success !"))
  .catch(err => {
    console.log("connect db fail", err);
  });
const autoApplyModel = require("./auto_apply_promotion.model");

// (async () => {
//   try {
//     console.log("auto reset db !");
//     let allData = await autoApplyModel.find({ "serviceType.chat": true });
//     let totalMonths = 0;
//     for (const item of allData) {
//       totalMonths += item.contractMonths;
//     }
//     console.log("done !", totalMonths);
//   } catch (error) {
//     console.log("something went wrong", error);
//   }
// })();

(async () => {
  try {
    console.log("auto reset db !");
    await autoApplyModel.updateMany(
      {
        "serviceType.chat": true
      },
      {
        $set: {
          serviceType: {
            other: false,
            promo_exam: false,
            appointment: false,
            paraclinical: false,
            prescription: false,
            service: false,
            chat: false,
            video: false
          }
        }
      }
    );
    console.log("done !");
  } catch (error) {
    console.log("something went wrong", error);
  }
})();
