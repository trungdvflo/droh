const mysql = require('mysql');
const configData = require('./config.json');
const { ChangeNewNumber, ConvertNameToLastFrist } = require('../../helper/helper');
const userModel = require('../../models/user');
const AccountModel = require('../../models/account');
const { GeneraToken } = require('../../helper/token_security');
const Config = require('../../config/config.json');
const request = require('request');
const ExchangeModel = require('../exchange/exchangeVoucher');
const PromotionModel = require('../promotion/promotionModel');
const profileModel = require('../../models/profile');
const groupMapModel = require('../../groups_user/groupMapping/groupMapping');
const groupModel = require('../../groups_user/group/groups');
const autoApplyPromotionModel = require('./auto_apply_promotion.model');
const drfitnessConfig = require('./drfitnessConfig');

const FITNESS_PROMOTION_PREFIX = 'UU_DAI_HOI_VIEN_FITNESS';

const SERVICE_TYPES = [
  'video',
  'chat',
  'service',
  'prescription',
  'paraclinical',
  'appointment',
  'promo_exam',
  'other'
];

const connectData = mysql.createPool({
  host: drfitnessConfig.host,
  port: drfitnessConfig.port,
  user: drfitnessConfig.username,
  password: drfitnessConfig.password,
  database: drfitnessConfig.database
});

// ----------------- SQL QUERY STRING
// get all fitness's member with condition: package GOLD (14-15 month), end date > current date
const memberInfoQuery = (otherCondition = '') => {
  return `SELECT distinct \`df_payment_history\`.\`contract_id\` as ma_hop_dong, \`df_user\`.\`fullname\` as ho_ten, \`df_user\`.\`telephone\` as so_dien_thoai, \`df_user\`.\`birthday\` as ngay_sinh, IF(\`df_user\`.\`sex\`=1,'male','female') as gioi_tinh, \`df_user\`.\`email\` as email, \`df_user\`.\`address\`,
  \`df_membership\`.membership_name as loai_the, \`df_contract\`.\`contract_date\` as ngay_hop_dong, 
  \`df_contract_mbs\`.\`mbs_start_date\` as ngay_bat_dau, \`df_contract_mbs\`.\`mbs_end_date\` as ngay_ket_thuc, \`df_contract_mbs\`.mbs_total_money as tong_tien, TIMESTAMPDIFF(MONTH, \`df_contract_mbs\`.\`mbs_start_date\`, \`df_contract_mbs\`.\`mbs_end_date\`) as months
  FROM \`df_contract_mbs\`
  INNER JOIN \`df_payment_history\` ON \`df_contract_mbs\`.\`contract_id\` = \`df_payment_history\`.\`contract_id\`
  INNER JOIN \`df_contract\` ON \`df_contract_mbs\`.\`contract_id\` = \`df_contract\`.\`id\` 
  INNER JOIN \`df_membership\` ON \`df_contract\`.\`mbs_id\` = \`df_membership\`.\`id\` 
  INNER JOIN \`df_user\` ON \`df_contract\`.\`uid\` = \`df_user\`.\`id\` 
  INNER JOIN \`df_member\` ON \`df_member\`.\`uid\` = \`df_user\`.\`id\` 
  WHERE \`df_contract_mbs\`.\`deleted\` = 0 
    AND \`df_contract\`.\`type\` = 1
    AND \`df_contract\`.\`contract_status\` <> 3 
    AND \`df_payment_history\`.\`prepay\` > 0 AND \`df_payment_history\`.\`remain_money\` = 0 AND \`df_payment_history\`.\`confirmed_by_id\` <> 0
    ${otherCondition}
    ORDER BY \`df_contract_mbs\`.\`mbs_start_date\` ASC;`;
};

// get all fitness's member with condition: has contract and contract is available => HAS CONTRACT
const allMemberQuery = `SELECT distinct df_payment_history.contract_id as ma_hop_dong, df_user.fullname as ho_ten, df_user.telephone as so_dien_thoai, df_user.birthday as ngay_sinh, IF(df_user.sex=1,'male','female') as gioi_tinh, df_user.email as email, df_user.address,
  df_membership.membership_name as loai_the, df_contract.contract_date as ngay_hop_dong, 
  df_contract_mbs.mbs_start_date as ngay_bat_dau, df_contract_mbs.mbs_end_date as ngay_ket_thuc, df_contract_mbs.mbs_total_money as tong_tien, TIMESTAMPDIFF(MONTH, df_contract_mbs.mbs_start_date, df_contract_mbs.mbs_end_date) as months
  FROM df_contract_mbs
  INNER JOIN df_payment_history ON df_contract_mbs.contract_id = df_payment_history.contract_id
  INNER JOIN df_contract ON df_contract_mbs.contract_id = df_contract.id 
  INNER JOIN df_membership ON df_contract.mbs_id = df_membership.id 
  INNER JOIN df_user ON df_contract.uid = df_user.id 
  INNER JOIN df_member ON df_member.uid = df_user.id 
  WHERE df_contract_mbs.deleted = 0 
    AND df_contract.type = 1
    AND df_contract.contract_status <> 3 
    ORDER BY df_contract_mbs.mbs_start_date ASC;`;

// get all fitness's member with condition: user is member and isn't deleted => DON'T CARE ABOUT CONTRACT
const allMemberQueryWithoutContract = `SELECT df_user.fullname, df_user.telephone as phone, df_user.sex as sex 
FROM df_user 
INNER JOIN df_member ON df_member.uid = df_user.id 
WHERE df_user.deleted = 0 AND df_member.deleted = 0;`;

// ----------------- SQL QUERY STRING

const autoApplyPromotion = async (query, serviceType, discountType, discount, content) => {
  try {
    if (SERVICE_TYPES.indexOf(serviceType) < 0) {
      console.log(`[AUTO_ERROR] serviceType is not found !`);
      return true;
    } else {
      let now = new Date();
      let _title = `${FITNESS_PROMOTION_PREFIX}_${serviceType.toUpperCase()}`;
      let _code = `${FITNESS_PROMOTION_PREFIX}_${now.getTime()}`;
      // Check user group is existed
      let groupInfo = await groupModel.Model.findOne({
        name: _title,
        active: true
      });
      if (!groupInfo) {
        // if group is not exist => create
        groupInfo = await groupModel.Model.create({
          name: _title,
          active: true
        });
      }
      // let userData = await _getDataFromFitness2();
      let userData = await _getDataFromFitness(query);
      if (userData && userData.length > 0) {
        for (let user of userData) {
          console.log('[AUTO_LOG] data', user);
          let { so_dien_thoai, ma_hop_dong, ngay_hop_dong, ngay_bat_dau, ngay_ket_thuc, months } = user;
          if (
            !so_dien_thoai ||
            so_dien_thoai === '' ||
            !ma_hop_dong ||
            ma_hop_dong === '' ||
            !ngay_hop_dong ||
            ngay_hop_dong === '0000-00-00' ||
            !ngay_bat_dau ||
            ngay_bat_dau === '0000-00-00' ||
            !ngay_ket_thuc ||
            ngay_ket_thuc === '0000-00-00'
          ) {
            console.log('[AUTO_ERROR] Data is invalid !');
          } else {
            // Check apply promotion
            let isNewContract = false;
            let isNewService = false;
            let contractExist = await autoApplyPromotionModel.findOne({
              contractId: user.ma_hop_dong
            });
            let newUpdateMonth = 0;
            if (contractExist) {
              newUpdateMonth = months - contractExist.contractMonths;
              if (!contractExist['serviceType'][serviceType]) {
                isNewService = true;
              } else if (contractExist['serviceType'][serviceType] && newUpdateMonth === 0) {
                console.log(`[AUTO_LOG] contract id: ${user.ma_hop_dong} is applied, month: ${newUpdateMonth} !`);
              } else if (contractExist['serviceType'][serviceType] && newUpdateMonth !== 0) {
                let newBeforeUpdate = [...contractExist.beforeUpdates];
                let newItem = { ...contractExist._doc };
                delete newItem['beforeUpdates'];
                newBeforeUpdate.push(newItem);
                await autoApplyPromotionModel.findOneAndUpdate(
                  {
                    _id: contractExist._id
                  },
                  {
                    $set: {
                      [`serviceType.${serviceType}`]: false,
                      contractMonths: months,
                      contractEndDate: ngay_ket_thuc,
                      contractStartDate: ngay_bat_dau,
                      beforeUpdates: newBeforeUpdate
                    }
                  }
                );
                console.log(`[AUTO_LOG] update contract info DONE !`);
              }
            } else {
              // If contract is not exist, create new contract
              contractExist = await autoApplyPromotionModel.create({
                contractId: ma_hop_dong,
                contractName: user.ho_ten || '',
                contractPhone: user.so_dien_thoai || '',
                contractDate: ngay_hop_dong,
                contractStartDate: ngay_bat_dau,
                contractEndDate: ngay_ket_thuc,
                contractMonths: user.months
              });
              isNewContract = true;
            }
            // Check user is exist and create new user if not exist
            let userInfo = await userModel.Model.findOne({
              username: user.so_dien_thoai
            });
            if (!userInfo) {
              try {
                userInfo = await _createUserNoPassword(user);
              } catch (error) {
                console.log('[AUTO_ERROR] create user is failed', error);
              }
            }

            // Check user in group
            let isNewMember = false;
            let isUserInGroup = await groupMapModel.Model.findOne({
              user: userInfo._id
            });
            if (!isUserInGroup) {
              await groupMapModel.Model.create({
                user: userInfo._id,
                groups: [groupInfo._id]
              });
              isNewMember = true;
            } else if (
              isUserInGroup &&
              (isUserInGroup.groups.indexOf(groupInfo._id) < 0 ||
                !isUserInGroup.groups ||
                isUserInGroup.groups.length === 0)
            ) {
              let newGroups = [...isUserInGroup.groups, groupInfo._id];
              await groupMapModel.Model.findOneAndUpdate(
                {
                  _id: isUserInGroup._id
                },
                {
                  $set: {
                    groups: newGroups
                  }
                }
              );
              isNewMember = true;
            }
            // Check promotion exist and create new promotion if not exist
            let promotionInfo = await PromotionModel.Model.findOne({
              title: _title,
              userGroups: groupInfo._id,
              delete: false,
              active: true
            });
            let userGroups = [];
            if (!promotionInfo) {
              userGroups.push(groupInfo._id);
              let newPromotionInfo = {
                title: _title,
                useMore: true,
                count: user.months,
                used: user.months,
                targetType: 'special',
                serviceType,
                discountType,
                discount,
                payment: 'prepay',
                content,
                userGroups,
                start: new Date(user.ngay_bat_dau),
                end: new Date(user.ngay_ket_thuc),
                createdBySystem: true,
                promotionCodes: [
                  {
                    code: _code
                  }
                ]
              };
              promotionInfo = await PromotionModel.Create(newPromotionInfo);
            } else {
              console.log('[AUTO_LOG] ===========> APPLY PROMOTION', {
                isNewMember,
                isNewContract,
                isNewService
              });
              if (isNewMember || isNewContract || isNewService) {
                let newPrEndDate = new Date(user.ngay_ket_thuc);
                let currentPrEndDate = new Date(promotionInfo.end);
                let newPrStartDate = new Date(user.ngay_bat_dau);
                let currentPrStartDate = new Date(promotionInfo.start);
                let newCount = promotionInfo.count + user.months;
                let updateQuery = {
                  count: newCount,
                  used: newCount
                };
                if (newPrEndDate.getTime() > currentPrEndDate.getTime()) {
                  updateQuery['end'] = newPrEndDate;
                }
                if (newPrStartDate.getTime() < currentPrStartDate.getTime()) {
                  updateQuery['start'] = newPrStartDate;
                }
                await PromotionModel.Model.findOneAndUpdate(
                  {
                    _id: promotionInfo._id
                  },
                  {
                    $set: updateQuery
                  }
                );
              }
            }
            if (isNewContract || isNewService) {
              // let newPrEndDate = new Date(user.ngay_ket_thuc);
              // let currentPrEndDate = new Date(promotionInfo.end);
              // let newPrStartDate = new Date(user.ngay_bat_dau);
              // let currentPrStartDate = new Date(promotionInfo.start);
              // let newCount = promotionInfo.count + months;
              // let updateQuery = {
              //   count: newCount,
              //   used: newCount
              // };
              // if (newPrEndDate.getTime() > currentPrEndDate.getTime()) {
              //   updateQuery["end"] = newPrEndDate;
              // }
              // if (newPrStartDate.getTime() < currentPrStartDate.getTime()) {
              //   updateQuery["start"] = newPrStartDate;
              // }
              // await PromotionModel.Model.findOneAndUpdate(
              //   {
              //     _id: promotionInfo._id
              //   },
              //   {
              //     $set: updateQuery
              //   }
              // );
              let newExchangeInfo = {
                status: 'new',
                expire: new Date(user.ngay_ket_thuc),
                buyer: userInfo._id,
                promotion: promotionInfo._id,
                promotionCode: promotionInfo.promotionCodes[0].code
              };
              for (let i = 0; i < months; i++) {
                await _createExchange(newExchangeInfo);
              }
            } else {
              // Create exchange = months for user
              let countExchange = await ExchangeModel.Model.count({
                promotion: promotionInfo._id,
                buyer: userInfo._id
              });
              if (countExchange === months) {
                console.log('[AUTO_LOG] exchange is created !');
              } else {
                if (countExchange === 0) {
                  let newExchangeInfo = {
                    status: 'new',
                    expire: new Date(user.ngay_ket_thuc),
                    buyer: userInfo._id,
                    promotion: promotionInfo._id,
                    promotionCode: promotionInfo.promotionCodes[0].code
                  };
                  for (let i = 0; i < months; i++) {
                    await _createExchange(newExchangeInfo);
                  }
                } else if (countExchange > 0 && newUpdateMonth > 0) {
                  let newExchangeInfo = {
                    status: 'new',
                    expire: new Date(user.ngay_ket_thuc),
                    buyer: userInfo._id,
                    promotion: promotionInfo._id,
                    promotionCode: promotionInfo.promotionCodes[0].code
                  };
                  for (let i = 0; i < newUpdateMonth; i++) {
                    await _createExchange(newExchangeInfo);
                  }
                } else if (countExchange > 0 && newUpdateMonth < 0) {
                  for (let i = 0; i < Math.abs(newUpdateMonth); i++) {
                    await ExchangeModel.Model.findOneAndUpdate(
                      {
                        promotion: promotionInfo._id,
                        buyer: userInfo._id,
                        status: 'new'
                      },
                      {
                        $set: {
                          status: 'expire'
                        }
                      }
                    );
                  }
                }
              }
            }
            await autoApplyPromotionModel.findOneAndUpdate(
              {
                _id: contractExist._id
              },
              {
                $set: {
                  [`serviceType.${serviceType}`]: true
                }
              }
            );
          }
        }
        // for (const user of userData) {

        // }
      } else {
        console.log(`[AUTO_ERROR] userData is not found !`);
      }
    }
  } catch (e) {
    console.log(`[AUTO_ERROR] has error:`, e);
    throw new Error(e);
  }
};

const _createExchange = exchangeData => {
  return new Promise((resolve, reject) => {
    return ExchangeModel.Exchange(exchangeData, (err, result) => {
      if (err) {
        return reject(err);
      }
      resolve(result);
    });
  });
};

const _getDataFromFitness2 = () => {
  return new Promise((resolve, reject) => {
    const autoApplyModel = require('./auto_apply_promotion.model');
    return autoApplyModel
      .find()
      .then(rs => {
        if (rs && rs.length > 0) {
          let result = rs.map(item => {
            return {
              ma_hop_dong: item.contractId,
              ho_ten: item.contractName,
              so_dien_thoai: item.contractPhone,
              ngay_hop_dong: item.contractDate,
              ngay_bat_dau: item.contractStartDate,
              ngay_ket_thuc: item.contractEndDate,
              months: item.contractMonths
            };
          });
          resolve(result);
        }
      })
      .catch(err => {
        reject(err);
      });
  });
};

const _getDataFromFitness = query => {
  return new Promise((resolve, reject) => {
    return connectData.query(query, (err, result) => {
      if (err) {
        return reject(err);
      }
      resolve(result);
    });
  });
};

const _notiUseAPP = token => {
  let pathRegister = '/api/contact/register';
  let fullRegisterURL = Config.social_api_server + pathRegister;
  request(
    {
      method: 'GET',
      url: fullRegisterURL,
      headers: {
        oh_token: token
      }
    },
    function(err, response, body) {
      if (err) {
        console.log('[AUTO_ERROR]', err);
        return;
      }

      console.log('[AUTO_LOG]', body);
    }
  );
};

const _createUserNoPassword = async userData => {
  try {
    if (!userData) {
      console.log('[AUTO_LOG] userData', userData);
      throw new Error('userData is not found !');
    }
    let data = { ...userData };
    let newphone = ChangeNewNumber(data.so_dien_thoai);
    let cond = {
      $or: [{ username: data.so_dien_thoai }, { username2: data.so_dien_thoai }]
    };

    if (newphone != data.so_dien_thoai) {
      cond['$or'] = [
        { username: data.so_dien_thoai },
        { username2: data.so_dien_thoai },
        { username: newphone },
        { username2: newphone }
      ];
    }
    let existed = await userModel.Model.findOne(cond);

    if (existed) {
      console.log('[AUTO_ERROR] exited user', existed);
      return existed;
    }
    data.status = 1;
    if (!data.type) data.type = 3; // Patient
    data.wait_regis = true;
    if (data.ho_ten) {
      let info = ConvertNameToLastFrist(data.ho_ten);
      data.last_name = info.last_name.trim();
      data.first_name = info.first_name.trim();
    }
    // let provinceDetect = await getProvince(data.province);
    // if (!provinceDetect) {
    //   console.log("Province not found !");
    //   return null;
    // }
    // data.province = provinceDetect;
    // let districtDetect = await getDistrictByProvince(
    //   provinceDetect.province_id,
    //   data.district
    // );
    // if (!districtDetect) {
    //   console.log("District not found !");
    //   return null;
    // }
    // data.district = districtDetect;
    // let wardDetect = await getWardByDistrict(
    //   districtDetect.district_id,
    //   data.ward
    // );
    // if (!wardDetect) {
    //   console.log("Ward not found !");
    //   return null;
    // }
    // data.ward = wardDetect;
    data.username2 = newphone;
    let createUser = await userModel.Model.create({
      ...data,
      username: data.so_dien_thoai,
      sex: data.gioi_tinh === 'male' ? 1 : 2
    });
    if (!createUser) {
      console.log('[AUTO_ERROR] createUser', createUser);
      throw new Error('createUser is not found !');
    }

    // Generatoken
    let secret = createUser._id + new Date().getTime();
    let token = GeneraToken(secret, createUser._id);
    await userModel.Model.update(
      { _id: createUser._id },
      {
        secret: secret,
        token: token
      }
    );
    await AccountModel.Model.create({
      user: createUser._id,
      balance: 0,
      //current_payment : "",
      pendingPayments: []
    });

    let newProfile = {
      user: createUser._id,
      sex: data.gioi_tinh,
      first_name: createUser.first_name,
      last_name: createUser.last_name,
      phone: createUser.phone,
      name: createUser.name
    };
    await profileModel.Model.create(newProfile);
    _notiUseAPP(token);
    return createUser;
  } catch (ex) {
    console.error(ex);
    throw new Error(ex);
  }
};

const checkAndDelete = async serviceType => {
  try {
    if (SERVICE_TYPES.indexOf(serviceType) < 0) {
      console.log('[AUTO_ERROR] serviceType is not found !');
    } else {
      // let userData = await _getDataFromFitness(
      //   memberInfoQuery(
      //     `AND DATEDIFF(\`df_contract_mbs\`.\`mbs_end_date\`, NOW()) < 0`
      //   )
      // );
      let userData = await autoApplyPromotionModel.find({
        [`serviceType.${serviceType}`]: true
      });
      if (userData && userData.length > 0) {
        let promotionInfo = await PromotionModel.Model.findOne({
          title: `${FITNESS_PROMOTION_PREFIX}_${serviceType.toUpperCase()}`
        });
        if (!promotionInfo) {
          console.log('[AUTO_ERROR] promotionInfo is not found !');
        } else {
          for (const user of userData) {
            let newphone = ChangeNewNumber(user.contractPhone);
            let cond = {
              username: user.contractPhone
            };
            if (newphone != user.contractPhone)
              cond = {
                $or: [{ username: user.contractPhone }, { username: newphone }]
              };
            let userInfo = await userModel.Model.findOne(cond);
            if (!userInfo) {
              console.log('[AUTO_ERROR] userInfo is not found !');
            } else {
              let endDate = new Date(user.contractEndDate);
              let now = new Date();
              if (now.getTime() > endDate.getTime()) {
                await ExchangeModel.Model.updateMany(
                  {
                    promotion: promotionInfo._id,
                    buyer: userInfo._id
                  },
                  {
                    $set: {
                      status: 'expire'
                    }
                  }
                );
              }
            }
          }
        }
      } else {
        console.log('[AUTO_ERROR] userData is not found !');
      }
    }
  } catch (e) {
    console.log('[AUTO_ERROR] has error:', e);
    throw new Error(e);
  }
};

const getName = userData => {
  const newUserData = { ...userData };
  const fullname = newUserData.vi_fullname;
  let nameArr = fullname.split(' ');
  const nameLength = nameArr.length;
  newUserData['first_name'] = nameArr[nameLength - 1];
  if (nameLength > 1) {
    nameArr.splice(-1, 1);
  }
  newUserData['last_name'] = nameArr.join(' ');
  return newUserData;
};

const autoUpdateFitnessUsers = async () => {
  try {
    const _title = `ALL_FITNESS_MEMBERS`;
    // Check user group is existed
    let groupInfo = await groupModel.Model.findOne({
      name: _title,
      active: true
    });
    if (!groupInfo) {
      // if group is not exist => create
      groupInfo = await groupModel.Model.create({
        name: _title,
        active: true
      });
    }
    // let userData = await _getDataFromFitness2();
    let userData = await _getDataFromFitness(allMemberQueryWithoutContract);
    if (typeof userData === 'string' && userData !== '') {
      userData = JSON.parse(userData);
    }
    if (userData && userData.length > 0) {
      for (let user of userData) {
        // console.log("[AUTO_LOG] data", user);
        const phoneRegex = /^[0-9]*$/gm;
        let { fullname, phone, sex } = user;
        fullname = fullname.trim();
        phone = phone.trim();
        sex = parseInt(+sex);
        const userIsAvailable = fullname !== '' && phoneRegex.test(phone) && !isNaN(sex);
        if (userIsAvailable) {
          // Check user is exist and create new user if not exist
          let userInfo;
          const checkUsername1 = await userModel.Model.findOne({
            username: phone
          });
          const checkUsername2 = await userModel.Model.findOne({
            username2: phone
          });
          if (!checkUsername1 && !checkUsername2) {
            try {
              let newUserData = {
                fromFitness: true,
                so_dien_thoai: phone,
                ho_ten: fullname,
                gioi_tinh: sex === 2 ? 'female' : 'male'
              };
              userInfo = await _createUserNoPassword(newUserData);
            } catch (error) {
              console.log('[AUTO_ERROR] create user is failed', error);
            }
          } else {
            if (checkUsername1) {
              userInfo = { ...checkUsername1._doc };
            } else if (checkUsername2) {
              userInfo = { ...checkUsername2._doc };
            }
          }
          // Check user in group
          let isUserInGroup = await groupMapModel.Model.findOne({
            user: userInfo._id
          });
          if (!isUserInGroup) {
            await groupMapModel.Model.create({
              user: userInfo._id,
              groups: [groupInfo._id]
            });
          } else if (
            isUserInGroup &&
            (isUserInGroup.groups.indexOf(groupInfo._id) < 0 ||
              !isUserInGroup.groups ||
              isUserInGroup.groups.length === 0)
          ) {
            let newGroups = [...isUserInGroup.groups, groupInfo._id];
            await groupMapModel.Model.findOneAndUpdate(
              {
                _id: isUserInGroup._id
              },
              {
                $set: {
                  groups: newGroups
                }
              }
            );
          }
        }
      }
    } else {
      console.log(`[AUTO_ERROR] userData is not found !`);
    }
  } catch (e) {
    console.log(`[AUTO_ERROR] has error:`, e);
    throw new Error(e);
  }
};

module.exports = {
  autoApplyPromotion,
  checkAndDelete,
  memberInfoQuery,
  autoUpdateFitnessUsers
};
