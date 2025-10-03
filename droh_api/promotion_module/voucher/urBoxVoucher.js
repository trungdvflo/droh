const request = require("request");

// const PREFIX_URL = "https://api.urbox.vn"; // product
const PREFIX_URL = "https://devapi.urbox.vn"; //dev

var API_GETLIST = PREFIX_URL + "/2.0/gift/getlist";
var DETAIL = PREFIX_URL + "/2.0/gift/detail?id=";
var EXCHANGE_VOUCHER = PREFIX_URL + "/2.0/droh/payCart";
const access_urbox = `281cb24e8bcab0ca73ff71bf9c76075e`;
const agent_site = `5`;

const GETDATA = API => {
  return new Promise((resolve, reject) => {
    request(
      {
        method: "GET",
        url: API
      },
      function(err, res, body) {
        if (err) return reject(err);
        resolve(JSON.parse(body));
      }
    );
  });
};

const POSTDATA = (API, data) => {
  console.log("data", data);
  return new Promise((resolve, reject) => {
    request(
      {
        method: "POST",
        url: API,
        formData: data
      },
      function(err, res, body) {
        if (err) {
          console.log("err POST DATA", err);
          return reject(err);
        }
        console.log("body", typeof body);
        resolve(body);
      }
    );
  });
};
const Exchange = async data => {
  try {
    let dataBuy = [
      { quantity: 1, id: data.dataBuy.id, priceId: data.dataBuy.priceId }
    ];
    let order = {
      access_urbox,
      agent_site,
      thiep_id: `1`,
      ttphone: data.username,
      ttfullname: `${data.last_name} ${data.first_name}`,
      ttcoupon: ``,
      ttDateSend: ``,
      dataBuy: JSON.stringify(dataBuy),
      ttemail: `khang.tm@onehealth.vn`
    };
    let result = await POSTDATA(EXCHANGE_VOUCHER, order);
    console.log("BUY VOUCHER", result);
    return result;
  } catch (error) {
    console.log("error", error);
    throw error;
  }
};

const getLength = total => {
  let length = 0;
  if (total % 20 == 0) length == 20;
  else {
    if (total < 20) {
      length = 20 - total;
      return length;
    } else {
      length = total - 20;
      if (length > 20) {
        getLength(length);
      } else return length;
    }
  }
};

const getData = async (totalOH, page) => {
  let total_page = Math.ceil(totalOH / 20);
  page = page - total_page + 1;
  let short_data = totalOH % 20;
  let length = 20;
  if (short_data > 0) {
    if (page == 1) length = 20 - short_data;
  }

  let data = await GETDATA(
    API_GETLIST + `?per_page=${length}&page_no=${page}&id_gift_set=604`
  );

  let result = data.data.items.map(e => {
    if (e.detail[0].code_quantity > 0)
      return {
        _id: e.id,
        type: "voucher",
        image: {
          url: e.images_src
        },
        title: e.name,
        rewards: e.detail[0].price / 1000,
        urbox: true
      };
  });
  result.sort((a, b) => {
    return a.rewards - b.rewards;
  });
  return result;
};

const detail = async id => {
  let data = await GETDATA(DETAIL + id + "&id_gift_set=604");
  let offices = data.data.office.map(e => {
    return e.address;
  });
  let _content =
    data.data.article &&
    data.data.article.content[0].content.replace("75%", "50%");

  content = _content.replace("45%", "15%");
  let office = offices.join("<br/>\n + ");
  content += `<div> <h3> Địa chỉ áp dụng :  </h3> <br/> + ${office}  </div>`;

  let voucher = data.data.detail[0];
  return {
    _id: data.data.id,
    title: data.data.name,
    image: {
      url: data.data.image_src
    },
    rewards: voucher.price / 1000,
    priceId: voucher.id,
    content: content
  };
};
const CheckIdUrBox = id => {
  if (id.length < 24) return true;
  let arr = id.split("");
  let length = arr.filter(e => parseInt(e));
  if (length < 24) return true;
  else return false;
};

module.exports = {
  getData,
  detail,
  CheckIdUrBox,
  Exchange
};
