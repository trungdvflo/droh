const Soap = require('soap');
const moment = require('moment');


const Merchant_send_key = 'reesatersuusrtiy12312kty';
const Merchant_recieve_key = 'k43423553535gsgrthkladgt';
const request = require('request');

/**
 * @name EbayConnect 
 * @param userName   - Thẻ nội địa thì là thông tin user của khách hàng
                     - Với thẻ quốc tế: [Họ]|[Tên]|[Email]|[Số điện thoại]|[username]|[currency]|[lo cate]
                        Currency : VND (VNĐ), USD (Đô la Mỹ)
                        Locate : vi-VN(Tiếng Việt) , en-us (Tiếng Anh)
 */

const URL_Connect = 'http://113.164.227.19:8015/service.asmx?wsdl';

var URL_DEMAS = `http://192.168.3.238:4000/api.php?key=`


const params = {
    merchantid: 'TA123', //String 200
    stan: '1',
    termtxndatetime: moment().format('YYYYMMDDHHmmss'), // yyyyMMddHHmmss
    txnAmount: '10000', //String 
    fee: '0', //String
    userName: 'NGUYEN HONG NHUNG',
    IssuerID: 'EPAY', //String 50
    bankID: '999999', // Mã ngân hàng Bankpayment gateway cung cấp cho các merchant
    tranID: 'cle22ar444142ss', //String 50
    respUrl: 'https://dev-mobile.onehealth.vn:3000/ePay/payment', //String (500)
    key: 'reesatersuusrtiy12312kty',
    mac: '', //String
};






function CreateSoap(params) {
    var data_desmac = params.merchantid + params.stan +
        params.termtxndatetime + params.txnAmount + params.fee +
        params.userName + params.IssuerID + params.tranID +
        params.bankID + params.respUrl;
    // console.log('emcde', ecn(Merchant_send_key, data_desmac))

    var Resquest_DEMAS = URL_DEMAS + `${Merchant_send_key}&msg=` + data_desmac;

    request({
        method: "GET",
        url: Resquest_DEMAS,
    }, function (err, response, body) {
        if (err) {
            console.log(err);
            return;
        }
        var data = JSON.parse(body);
        var mac = data && data.one_health_msg && data.one_health_msg.mac || null
        if (mac) {
            params.mac = mac;
            Soap.createClient(URL_Connect, function (error, success) {
                success.Deposit(params, function (error, results) {
                    console.log('?? ebay ', error, results) ;
                    //reponse code + trainID + status
                    if (error) {
                        return;
                    }
                    var msg = results.responsecode + results.tranid + results.status
                    var Reponse_DEMAS = URL_DEMAS + `${Merchant_recieve_key}&msg=` + msg;

                    request({
                        method: "GET",
                        url: Reponse_DEMAS,
                    }, function (err, response, body) {
                        if (err) {
                            console.log(err);
                            return;
                        };
                        console.log(body)
                    })
                })
            })
        }
    })


};
CreateSoap(params)

module.exports = CreateSoap;