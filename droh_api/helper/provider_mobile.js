const providerList = {
    VTT: [
      /^096.+/,
      /^097.+/,
      /^098.+/,
      /^0162.+/,
      /^0163.+/,
      /^0164.+/,
      /^0165.+/,
      /^0166.+/,
      /^0167.+/,
      /^0168.+/,
      /^0169.+/,
      /^086.+/,
      /^032.+/,
      /^033.+/,
      /^034.+/,
      /^035.+/,
      /^036.+/,
      /^037.+/,
      /^038.+/,
      /^039.+/
    ],
    VMS: [
      /^0120.+/,
      /^0121.+/,
      /^0122.+/,
      /^0126.+/,
      /^0128.+/,
      /^090.+/,
      /^093.+/,
      /^089.+/,
      /^070.+/,
      /^079.+/,
      /^077.+/,
      /^076.+/,
      /^078.+/
    ],
    VNP: [
      /^091.+/,
      /^094.+/,
      /^088.+/,
      /^0123.+/,
      /^0124.+/,
      /^0125.+/,
      /^0127.+/,
      /^0129.+/,
      /^083.+/,
      /^084.+/,
      /^085.+/,
      /^081.+/,
      /^082.+/
    ],
    VNM: [/^092.+/, /^0188.+/, /^0186.+/, /^056.+/, /^058.+/]
  };
  
module.exports =  {
    phoneNumber  :  phoneNumber => {
    let result = null;
    for (const providerName of Object.keys(providerList)) {
      if (result) {
        break;
      } else {
        for (const prefix of providerList[providerName]) {
          if (result) {
            break;
          } else {
            if (phoneNumber.match(prefix) !== null) {
              result = providerName;
            }
          }
        }
      }
    }
    return result;
  }
}
  