
function convertBodyMsg(body) {
  var _body = {
      one_health_msg: body
  };
  return _body;
};

export function sendMsgToBackend(url, ohmsg, type, onDataReceived, onError) {

  var d = new Date();
  var time = d.getTime();
  var temp = "14265dded8b731f9efe81aaf30e1072f";
  var key = (temp + time);
  var sig = cryptojsmd5(key).toString() + '[$]' + time;

  var _ohmsg = this.convertBodyMsg(ohmsg);

  console.log("[DoctorOH] url request:" + url);

  console.log("[DoctorOH] body request:" + JSON.stringify(_ohmsg));

  OHReactToNative.getDeivceId((deviceId) => {
      AsyncStorage.getItem("OH_TOKEN").then((result) => {
          var app_code = 200;
          try {
              app_code = parseInt(VersionNumber.buildVersion);
          } catch (ex) {

          }

          var headers = {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
              'Cache-Control': 'no-cache',
              'token': sig,
              "deviceId": deviceId,
              "app_code": app_code,
              "app_version": VersionNumber.appVersion,
              "platform": Platform.OS,
              "type": OHConfig.typeApp,
              "oh_token": result
          };

          console.log("[DoctorOH] headers request:" + JSON.stringify(headers));

          fetch(url, {
              method: type,
              headers: headers,
              body: (type != "GET") ? JSON.stringify(_ohmsg) : null,
          })
              .then((response) => response.json())
              .then((responseData) => {
                  console.log("[DoctorOH] body response:" + JSON.stringify(responseData));
                  onDataReceived(responseData)
              })
              .catch((error) => {
                  if (onError) {
                      onError(error);
                  }
                  console.warn(error);
              })
              .done();
      }).done();
  });
}