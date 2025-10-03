const cron = require("node-cron");
const axios = require("axios");
const download = require("download");
const ImageModel = require("../../models/image");
const VoucherModel = require("./voucherModel");
const VoucherTypeModel = require("./voucherType");
const fs = require("fs");
// PRODUCT `?per_page=${length}&page_no=${page}&id_gift_set=604`
// const URL_GET_DATA =
//   "https://api.urbox.vn/2.0/gift/getlist?per_page=1000&page_no=1&id_gift_set=604";
// const URL_GET_TYPES = "https://api.urbox.vn/2.0/category/catbyparent";
// const URL_GET_DETAIL = id =>
//   `https://api.urbox.vn/2.0/gift/detail?id=${id}&id_gift_set=604`;
// const IMAGE_DIST = "images/voucher";
// const IMAGE_DIST_PATH = "/usr/share/nginx/images/voucher";

// DEV
// const URL_GET_DATA = "https://devapi.urbox.vn/2.0/gift/getlist?id_gift_set=604";
// const URL_GET_TYPES = "https://devapi.urbox.vn/2.0/category/catbyparent";
// const URL_GET_DETAIL = id =>
//   `https://api.urbox.vn/2.0/gift/detail?id=${id}&id_gift_set=604`;
// const IMAGE_DIST = "images/voucher";
// const IMAGE_DIST_PATH = "/usr/share/nginx/images/voucher";

// DEV
// const URL_GET_DATA =
//   "https://devapi.urbox.vn/2.0/gift/getlist?per_page=100&page_no=1&id_gift_set=604";
// const URL_GET_TYPES = "https://devapi.urbox.vn/2.0/category/catbyparent";
// const URL_GET_DETAIL = id =>
//   `https://devapi.urbox.vn/2.0/gift/detail?id=${id}&id_gift_set=604`;
// const IMAGE_DIST = "images/voucher";
// const IMAGE_DIST_PATH = "/usr/share/nginx/images/voucher";

// const IMAGE_DIST_TYPE = "images/voucher-type";
const IMAGE_DIST_PATH_TYPE = "/usr/share/nginx/images/voucher-type";
const IsFileExist = path => fs.existsSync(path);

const saveImage = (src, id, type = "voucher", cb) => {
  let distPath = IMAGE_DIST_PATH;
  if (type !== "voucher") {
    distPath = IMAGE_DIST_PATH_TYPE;
  }
  if (IsFileExist(`${distPath}/urbox_${id}.png`)) {
    return fs.unlink(`${distPath}/urbox_${id}.png`, err => {
      if (err) {
        console.log("Error when delete file !", err.message);
      } else {
        return download(src).then(data => {
          fs.writeFileSync(`${distPath}/urbox_${id}.png`, data);
          return cb();
        });
      }
    });
  } else {
    return download(src).then(data => {
      fs.writeFileSync(`${distPath}/urbox_${id}.png`, data);
      return cb();
    });
  }
};

const addImageToDB = async id => {
  try {
    let exists = await ImageModel.Model.findOne({
      url: `${IMAGE_DIST}/urbox_${id}.png`
    });
    if (!exists) {
      let newImage = {
        url: `${IMAGE_DIST}/urbox_${id}.png`,
        physical_path: `${IMAGE_DIST_PATH}/urbox_${id}.png`,
        created_time: new Date()
      };
      return await ImageModel.Model.create(newImage);
    }
    return exists;
  } catch (error) {
    throw new Error(error);
  }
};

const getDetail = async id => {
  try {
    let request = await axios.get(URL_GET_DETAIL(id));
    let result = {
      content: "",
      price: 0,
      urboxId: ""
    };
    if (request) {
      let data = request.data;
      if (data && data.data) {
        let offices = (data.data.office || []).map(e => {
          return e.address;
        });
        let _content = data.data.article && data.data.article.content[0].content.replace("75%", "50%");

        let content = _content.replace("45%", "15%");
        let office = offices.join("<br/>\n + ");
        content += `<div> <h3> Địa chỉ áp dụng :  </h3> <br/> + ${office}  </div>`;
        let voucher = data.data.detail[0];
        result["content"] = content;
        result["price"] = parseInt(voucher.price) / 1000;
        result["urboxId"] = data.data.id;
        result["urboxPriceId"] = voucher.id;
      } else {
        return null;
      }
    }
    return result;
  } catch (error) {
    throw new Error(error);
  }
};

const addVoucherToDB = async gift => {
  try {
    let { id, name, images_src, detail, cat_id, brand } = gift;
    if (detail && detail[0].code_quantity) {
      return saveImage(images_src, id, "voucher", async () => {
        let imageInfo = await addImageToDB(id);
        if (!imageInfo) {
          return null;
        }
        let voucherDetail = await getDetail(id);
        if (voucherDetail) {
          let { content, price, urboxId, urboxPriceId } = voucherDetail;
          // let typeInfo = await VoucherTypeModel.findOne({ id: cat_id });
          let urBoxVoucher = {
            title: name,
            image: imageInfo._id,
            rewards: price,
            urbox: true,
            urboxPriceId,
            content,
            urbox_brand: brand || {},
            created_time: new Date()
          };
          // if (typeInfo) {
          //   urBoxVoucher["voucherTypeId"] = typeInfo._id;
          // }
          let updateIfExist = await VoucherModel.Model.findOneAndUpdate(
            { urboxId },
            {
              $set: urBoxVoucher
            },
            { new: true }
          );
          if (updateIfExist) {
            return updateIfExist;
          }
          urBoxVoucher["urboxId"] = urboxId;
          return await VoucherModel.Model.create(urBoxVoucher);
        } else {
          return null;
        }
      });
    }
    return null;
  } catch (error) {
    throw new Error(error);
  }
};

// console.log("AUTO UPDATE URBOX VOUCHER !!!");
// cron.schedule("16 17 * * *", () => {
//   (async () => {
//     console.time();
//     try {
//       let gitfRequest = await axios.get(URL_GET_DATA);
//       let allGifts = gitfRequest.data.data.items || [];
//       if (allGifts.length) {
//         let promiseArr = [];
//         allGifts.forEach(async gift => {
//           promiseArr.push(await addVoucherToDB(gift));
//         });
//         let vourcherAddeds = await Promise.all(promiseArr);
//         let updatedResult = vourcherAddeds.filter(item => item !== null);
//         console.log("Update UrBoxVoucher:", updatedResult.length);
//       }
//     } catch (error) {
//       console.log("Cannot request to UrBox API !", error.message);
//     }
//     console.timeEnd();
//   })();
// });

// const addVoucherTypeToDB = async type => {
//   try {
//     let { images, id, title } = type;
//     let shouldUpdate = await VoucherTypeModel.findOne({ id, name: title });
//     if (!shouldUpdate) {
//       let newTypeId = `type_${id}`;
//       return saveImage(images, newTypeId, async () => {
//         let imageInfo = await addImageToDB(newTypeId);
//         if (!imageInfo) {
//           return null;
//         }
//         let newTypeInfo = {
//           id,
//           name: title,
//           icon_image: imageInfo._id,
//           createdDate: new Date()
//         };
//         return await VoucherTypeModel.create(newTypeInfo);
//       });
//     }
//     return null;
//   } catch (error) {
//     throw new Error(error);
//   }
// };

// console.log("AUTO UPDATE URBOX VOUCHER's TYPE !!!");
// cron.schedule("30 23 * * *", () => {
//   (async () => {
//     console.time();
//     try {
//       let typeRequest = await axios.get(URL_GET_TYPES);
//       let allTypes = typeRequest.data.data || [];
//       if (allTypes.length) {
//         let promiseArr = [];
//         allTypes.forEach(type => {
//           promiseArr.push(addVoucherTypeToDB(type));
//         });
//         let typeAddeds = await Promise.all(promiseArr);
//         let updatedResult = typeAddeds.filter(item => item !== null);
//         console.log("Update VoucherTypes:", updatedResult.length);
//       }
//     } catch (error) {
//       console.log("Cannot request to UrBox API !", error.message);
//     }
//     console.timeEnd();
//   })();
// });
