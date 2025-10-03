const { exceptionHandler, ResponseFormat } = require('../../../helper/helper');
const PromotionModel = require('../promotionModel').Model;

const GetPromoByCode = async (req, res, next) => {
  const promotionCode = req.params.promotionCode;
  try {
    const queryCond = [
      {
        $match: {
          promotionCodes: {
            $elemMatch: {
              code: promotionCode
            }
          },
          serviceType: 'dice_game'
        }
      },
      {
        $project: {
          promotionCode: {
            $filter: {
              input: '$promotionCodes',
              as: 'item',
              cond: {
                $eq: ['$$item.code', promotionCode]
              }
            }
          },
          useMore: 1,
          title: 1,
          content: 1,
          count: 1,
          used: 1,
          start: 1,
          end: 1,
          active: 1,
          type: '$serviceType',
          urboxId: 1,
          totalCodes: { $size: '$promotionCodes' }
        }
      },
      {
        $lookup: {
          from: 'exchangeVoucher',
          localField: 'promotionCode.code',
          foreignField: 'promotionCode',
          as: 'exchange_voucher'
        }
      },
      {
        $unwind: {
          path: '$exchange_voucher',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $lookup: {
          from: 'users',
          let: {
            buyerId: '$exchange_voucher.buyer'
          },
          pipeline: [
            {
              $match: {
                $expr: { $and: [{ $eq: ['$_id', '$$buyerId'] }] }
              }
            }
          ],
          as: 'user'
        }
      },
      {
        $unwind: {
          path: '$user',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $lookup: {
          from: 'voucher',
          localField: 'urboxId',
          foreignField: '_id',
          as: 'voucher'
        }
      },
      {
        $unwind: {
          path: '$voucher',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          user: {
            username: '$user.username',
            username2: '$user.username2',
            first_name: '$user.first_name',
            last_name: '$user.last_name'
          },
          promotion: {
            title: '$title',
            content: '$content',
            count: '$count',
            used: '$used',
            start: '$start',
            end: '$end',
            active: '$active',
            type: '$type',
            useMore: '$useMore',
            code_info: { $arrayElemAt: ['$promotionCode', 0] },
            total_code: '$totalCodes'
          },
          exchange_info: {
            _id: '$exchange_voucher._id',
            status: '$exchange_voucher.status',
            time: '$exchange_voucher.created_time',
            expire: '$exchange_voucher.expire'
          }
        }
      }
    ];
    const dbData = await PromotionModel.aggregate(queryCond);
    const result = dbData.length > 0 ? { ...dbData[0] } : null;
    if (result) {
      Object.keys(result).forEach(obKey => {
        if (
          !result[obKey] ||
          (typeof result[obKey] === 'object' && result[obKey] !== null && Object.keys(result[obKey]).length <= 0)
        ) {
          result[obKey] = null;
        }
      });
      return ResponseFormat(res, true, result);
    }
    return exceptionHandler(res, new Error('Không tìm thấy khuyến mãi !'));
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

module.exports = {
  GetPromoByCode
};
