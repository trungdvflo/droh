const OHHelper = {

  //Date in server is Zulu type -> convert to UTC
  getDistanceTimeFormat: function (dateData) {
    let today = new Date()
    let date = new Date(dateData)
    let dayText = ""
    switch (date.getDay()) {
      case 0: dayText = 'CN'
        break;
      case 1: dayText = 'T2'
        break;
      case 2: dayText = 'T3'
        break;
      case 3: dayText = 'T4'
        break;
      case 4: dayText = 'T5'
        break;
      case 5: dayText = 'T6'
        break;
      case 6: dayText = 'T7'
        break;
      default: dayText = 'CN'
    }
    let dateText = date.getDate() < 10 ? '0' + date.getDate() : date.getDate()
    let monthText = (date.getMonth() + 1) < 10 ? '0' + (date.getMonth() + 1) : (date.getMonth() + 1)
    let yearText = date.getFullYear()
    // Hom nay
    let day = date.getDate() - today.getDate()
    let month = date.getMonth() - today.getMonth()
    let year = yearText - today.getFullYear()
    if (day === 0 && month === 0 && year === 0) {
      return 'Hôm nay'
    } else if (day === 1 && month === 0 && year === 0) {
      return 'Ngày mai'
    }

    return dayText + ', ' + dateText + '/' + monthText + '/' + yearText
  },

  getHourMinutesFormat: function (dateData) {
    let date = new Date(dateData)
    let minutes = (date.getMinutes() < 10) ? '0' + date.getMinutes() : date.getMinutes()
    let hour = date.getHours()
    return hour + ":" + minutes
  },

  numberWithCommas: function (x) { // convert to 350,000
    var parts = x.toString().split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return parts.join(".");
  },
  getHostname: function (url) {
    var match = url.match(/:\/\/(www[0-9]?\.)?(.[^/:]+)/i);
    if (match != null && match.length > 2 && typeof match[2] === 'string' && match[2].length > 0) return match[2];
  },

  parseStringToArray: function (statusText) {
    //define delimiter
    let delimiter = /\s+|(?:|^)#[A-Za-z0-9ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]+(?=#|$|.)/gim
    // /\s+/;

    //split string
    let _text = statusText;
    let token, index, parts = [];
    while (_text) {
      delimiter.lastIndex = 0;
      token = delimiter.exec(_text);
      if (token === null) {
        break;
      }
      index = token.index;
      if (token[0].length === 0) {
        index = 1;
      }
      parts.push(_text.substr(0, index));
      parts.push(token[0]);
      index = index + token[0].length;
      _text = _text.slice(index);
    }
    parts.push(_text);
    return parts
  },

  parseStringToArrayIndex: function (statusText) {
    //define delimiter
    let delimiter = /\s+|(?:|^)#[A-Za-z0-9ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]+(?=#|$|.)/gim
    // /\s+/;

    //split string
    let _text = statusText;
    let token, index, parts = [];
    var indexMain = 0;
    while (_text) {
      delimiter.lastIndex = 0;
      token = delimiter.exec(_text);
      if (token === null) {
        break;
      }
      index = token.index;
      if (token[0].length === 0) {
        index = 1;
      }
      var textIndex1 = {
        text: _text.substr(0, index),
        indexFrom: indexMain,
        indexTo: indexMain + index - 1,
      }
      parts.push(textIndex1);
      var textIndex2 = {
        text: token[0],
        indexFrom: indexMain + index,
        indexTo: indexMain + index
      }
      parts.push(textIndex2);
      index = index + token[0].length;
      _text = _text.slice(index);
      indexMain = indexMain + index;
    }
    if (_text != null && _text != "") {
      var textIndex3 = {
        text: _text,
        indexFrom: indexMain,
        indexTo: indexMain + _text.length - 1
      }
      parts.push(textIndex3);
    }
    return parts
  },


  replaceMentionToText: function (textInput, mentions) {
    for (i = mentions.length - 1; i >= 0; i--) {
      //textInput.slice(mentions[i].start, mentions[i].end)
      // var res = textInput.substring(mentions[i].start, mentions[i].end);
      textInput = textInput.slice(0, mentions[i].start) + `@${mentions[i]._id}` + textInput.slice(mentions[i].end);
      // textInput = [textInput.slice(0, mentions[i].start), `@${mentions[i]._id}`, textInput.slice(mentions[i].start)].join('');
      // var n = textInput.lastIndexOf(res);
      // textInput = textInput.slice(0, n) + textInput.slice(n).replace(res, `@${mentions[i]._id}`);
    }
    return textInput
  },

  getSenderInfo: function (item) {
    var result = "";
    if (item && item.sender) {
      var sex = "";
      switch (item.sender.sex) {
        case 1:
          sex = "Nam";
          break;
        case 2:
          sex = "Nữ";
          break;
        case 3:
          sex = "Kxđ";
          break;
        default:
          sex = "Kxđ";
          break;
      }

      var dateNow = new Date();
      var yearNow = dateNow.getFullYear();
      var dateBD = new Date(item.sender.birthday);
      var yearBD = dateBD.getFullYear();
      var yearOld = yearNow - yearBD;
      result = sex + " - " + yearOld + " tuổi";
    } else {
      result = "";
    }
    return result;
  },

}

module.exports = OHHelper;
