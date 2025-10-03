const puppeteer = require("puppeteer");
const config = require("./config");

const getTransInfo = async (transID, fromDate, toDate) => {
  let finalResult = {};
  if (
    transID ||
    transID !== "" ||
    fromDate ||
    fromDate !== "" ||
    toDate ||
    toDate !== ""
  ) {
    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox"]
    });
    try {
      // Create page constant
      const page = await browser.newPage();
      // Goto login page and do login
      await page.goto(config.requestUrl);
      await page.type(config.xpaths.inpUsername, config.loginInfo.username);
      await page.type(config.xpaths.inpPassword, config.loginInfo.password);
      await page.click(config.xpaths.btnLogin);
      // Goto dashboard and query data
      await page.waitFor(config.xpaths.inpTransID);
      await page.type(config.xpaths.inpTransID, transID);
      await page.click(config.xpaths.btnSearch);
      // Get data from epay
      await page.waitForSelector(config.xpaths.transRow, {
        timeout: 5000
      });
      const dataElements = await page.$$(
        config.xpaths.transRow + " td",
        divs => divs
      );
      if (dataElements && dataElements.length === 12) {
        const clearedDatas = await Promise.all(
          dataElements.map(async element => {
            let innerText = await element.getProperty("innerText");
            return await innerText.jsonValue();
          })
        );
        finalResult["ID"] = clearedDatas[1];
        finalResult["transID"] = clearedDatas[3];
        finalResult["bank"] = clearedDatas[4];
        finalResult["amount"] = clearedDatas[5];
        finalResult["currency"] = clearedDatas[6];
        finalResult["fee"] = clearedDatas[7];
        finalResult["merchantFee"] = clearedDatas[8];
        finalResult["date"] = clearedDatas[9];
        finalResult["status"] = clearedDatas[10];
        finalResult["period"] = clearedDatas[11];
      }
    } catch (error) {
      console.log("Has error", error.message);
    }
    await browser.close();
  }
  return finalResult;
};

module.exports = {
  getTransInfo
};

// (async () => {
//   let test = await getTransInfo(
//     "6e80feb3254d6972822e62b46035b75d",
//     "06/05/2019",
//     "07/05/2019"
//   );
//   console.log("test", test);
// })();

// Output Data

// {
//   ID: '2196628',
//   transID: '6e80feb3254d6972822e62b46035b75d',
//   bank: 'MB',
//   amount: '30,000.00',
//   currency: ' ',
//   fee: '0',
//   merchantFee: '0',
//   date: '7/05/2019 1:26:52 p.m.',
//   status: 'I',
//   period: '1'
// }