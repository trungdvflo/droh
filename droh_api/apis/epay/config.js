module.exports = {
  requestUrl:
    "http://bank.megapay.net.vn:10003/TransactionsMgt/MerchantTransaction.aspx",
  loginInfo: {
    username: "onehealth",
    password: "paymentdroh"
  },
  xpaths: {
    inpUsername: 'input[id="txtUserName"]',
    inpPassword: 'input[id="txtPassword"]',
    btnLogin: 'input[id="btnLogin"]',
    inpTransID: 'input[id="ctl00_ContentPlaceHolder1_txtMerTran"]',
    inpFromDate: 'input[id="ctl00_ContentPlaceHolder1_txtTxnDateFrom"]',
    inpToDate: 'input[id="ctl00_ContentPlaceHolder1_txtTxnDateTo"]',
    btnSearch: 'input[id="ctl00_ContentPlaceHolder1_btnSearch"]',
    transRow:
      'table[id="ctl00_ContentPlaceHolder1_grdTransaction"]  tbody tr[onclick]'
  }
};
