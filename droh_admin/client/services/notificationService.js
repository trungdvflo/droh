/**
 * Created by Admin on 5/17/2017.
 */
angular.module("myApp").factory('NotificationService', function (commonService, $http, $localStorage) {
    var SendNotificationByListPhone = function (userGroupId, listPhone, title, body, link, callback, options) {
        try {
            if (userGroupId) {
                var API_GET_PHONE_FROM_LIST_GROUP = commonService.PREFIX_SERVER_URL + '/api/user/group/phones/' + userGroupId;
                $http({
                    method: 'GET',
                    url: API_GET_PHONE_FROM_LIST_GROUP,
                    headers: {
                        "oh_token": $localStorage.token
                    }
                }).then(function (success) {
                    if (success.data && success.data.one_health_msg) {
                        listPhone = [...listPhone, ...success.data.one_health_msg];
                        send(options, title, body, listPhone, link, commonService, callback);
                    } else
                        send(options, title, body, listPhone, link, commonService, callback);
                }, function (err) {
                    send(options, title, body, listPhone, link, commonService, callback);
                });
            } else
                send(options, title, body, listPhone, link, commonService, callback);
        } catch (ex) {
            callback(ex);
        }
    }

    var SendNotificationUpdateApp = function (role, callback, options) {
        var url = "/firebase-token/notificationUpdate?"
        var symbol = ""
        if (options) {
            if (options.platform) {
                url += symbol + "platform=" + options.platform
                symbol = "&"
            }
        }
        var data = {
            one_health_msg: {
                role: role
            }
        }
        commonService.sendDataWithPermission('manage_system.notification', data, url, 'POST', callback);
    }
    return {
        SendNotificationByListPhone: SendNotificationByListPhone,
        SendNotificationUpdateApp: SendNotificationUpdateApp
    }
})

function send(options, title, body, listPhone, link, commonService, callback) {
    var url = "/firebase-token/phones/notification?";
    var symbol = "";
    if (options) {
        if (options.to) {
            url += symbol + "to=" + options.to;
        }
    }
    //console.log(listPhone);
    var data = {
        one_health_msg: {
            title: title,
            body: body,
            phones: listPhone,
            type: 1,
        }
    };
    if (link && link != "") {
        data.one_health_msg.extra = {
            url: link
        };
    }
    commonService.sendDataWithPermission('manage_system.notification', data, url, 'POST', callback);
};