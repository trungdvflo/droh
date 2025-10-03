import gcm from 'node-gcm';
import Helper from './helper';
import { fail } from 'assert';

// Api key
const serverApiKey = "AIzaSyCnzHi6QG4V5qxK9mLXEyRgi_2mt3Qkcmg";
const sender = new gcm.Sender(serverApiKey);
const senderGCM = async (message, options) => {
    return await new Promise((resolve, reject) => {
        sender.send(message, options, (err, result) => {
            if (err) {
                reject(err);
            }

            resolve(result);
        })
    })
}

const PushNotification = {
    FormatDataSendNotification: (title, body, type, extra, badge, sound) => {
        if (body.length > 255) {
            body = body.substring(0, 252) + "..."
        }
        var data = {
            title: "",
            body: "",
            type: null,
            extra: null,
            badge: '',
            sound: ''

        }
        try {
            data = {
                title: title,
                body: body,
                type: type,
                extra: extra,
                badge: badge,
                sound: sound
            }
            if (data.type) {
                data.type = JSON.stringify(data.type);
            }

            if (data.extra) {
                data.extra = JSON.stringify(data.extra);
            }
        } catch (ex) {
            Helper.ConsoleLog(ex);
        }
        return data
    },
    SendNotification: async (data, profileFireBase) => {
        let result = null;
        try {
            //console.log("Send Notificattion ", profileFireBase);
            if (!data) {
                return false;
            }

            if (!profileFireBase) {
                return false;
            }

            let to = profileFireBase && profileFireBase.token || null;

            let notificationData = PushNotification.FormatDataSendNotification(data.title, data.body, data.type, data.extra, data.badge, data.sound);
            var regTokens = [];
            regTokens.push(to);

            var message = new gcm.Message({
                data: {
                    data: notificationData
                },
                // collapseKey: 'onehealth',
                priority: 'high',
                "content-available": 1,
                notification: {
                    badge: notificationData.badge
                }
            })

            // Helper.ConsoleLog(JSON.stringify(message));

            result = await senderGCM(message, { registrationTokens: regTokens });

            // Helper.ConsoleLog("Send Message result :");
            // Helper.ConsoleLog(result);

            // console.log('??~~~~~~~0', data)
            if (data.os && data.os.trim().toUpperCase() == "IOS") {
                var messageInfo = {
                    title: notificationData.title,
                    body: notificationData.body,
                    sound: notificationData.sound || "default",
                    badge: notificationData.badge
                }

                var message2 = new gcm.Message({
                    notification: messageInfo,
                    //priority: 'high',
                    "content-available": 1,
                    data: {
                        data: notificationData
                    }
                })

                // Helper.ConsoleLog("Send notifocation for ios");
                let resultSendIos = await senderGCM(message2, { registrationTokens: regTokens });
                // Helper.ConsoleLog(resultSendIos);
            }
        } catch (ex) {
            Helper.ConsoleLog(ex);
        }

        if (result) {
            return result;
        }

        return false;
    }
}

export default PushNotification