'use strict';
const Config = require("../config/config.json");
const request_promise = require('request-promise');
class SendSmsService {

    constructor(keyTemplate, keyReplace, phones, token) {
        this.keyTemplate = keyTemplate || "";
        this.keyReplace = Array.isArray(keyReplace) ? keyReplace : [];
        this.phones = Array.isArray(phones) ? phones : [];
        this.token = token || "";
    }

    async sendSms() {
        try {
            let url = `${Config.droh_api}/order-notify/send-sms-admin`;
            let header = { oh_token: this.token, 'content-type': 'application/json' };
            
            let bodyData = {
                one_health_msg: {
                    key_replace: this.keyReplace,
                    key: this.keyTemplate,
                    phones: this.phones,
                    token: this.token
                }
            }

            let result = await request_promise.post({ uri: url, method: 'POST', headers: header, body: bodyData, json: true });
            if (!result) {
                throw new Error("Send sms to Api failed.");
            }
            return result;
        } catch (error) {
            throw new Error(error);
        }
        
    }
}

module.exports = SendSmsService;