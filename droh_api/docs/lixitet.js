/**
 * @apiVersion 0.1.0
 */

/**
 * @api {post} /lucky-money Tặng lì xì
 * @apiVersion 0.1.0
 * @apiName TangLiXi
 * @apiGroup LiXi
 * @apiPermission none
 *
 * @apiDescription Tặng lì xì
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "User's token"
 *     }
 *
 *
 * @apiParam {String} lixiId Id bao lì xì
 * @apiParam {String[]} toUser Danh sách số điện thoại người được tặng
 * @apiParam {String} serviceType Loại hình được tặng "money"="tặng tiền", "service"="tặng dịch vụ"
 * @apiParam {String} message [Optional] nội dung câu chúc
 * @apiParam {Number} amount nếu serviceType="money" thì bắt buộc, còn không thì không bắt buộc
 * @apiParam {String} serviceId nếu serviceType="service" thì bắt buộc, còn không thì không bắt buộc
 * @aipParam {Number[]} service_regs mảng dịch vụ đăng ký
 *
 * @apiSuccess {Object}  one_health_msg  Thông tin bao lì xì vừa được tạo
 *
 * @apiError ImageUrlNotFound   Không tìm thấy dữ liệu gửi lên
 * @apiError TokenIsRequired   Không tìm thấy token
 */

/**
 * @api {get} /lucky-money/envelope/list Danh sách bao lì xì
 * @apiVersion 0.1.0
 * @apiName LixiList
 * @apiGroup LiXi
 * @apiPermission none
 *
 * @apiDescription Lây thông tin danh sách bao li xì
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "User's token"
 *     }
 *
 *
 * @apiSuccess {Object}  one_health_msg  Thông tin bao lì xì
 *
 * @apiError TokenIsRequired   Không tìm thấy token
 */

/**
 * @api {get} /lucky-money/envelope/:envolopeId Chi tiết bao lì xì
 * @apiVersion 0.1.0
 * @apiName ChiTietBaoLixi
 * @apiGroup LiXi
 * @apiPermission none
 *
 * @apiDescription Lấy thông tin chi tiết bao lì xì
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "User's token"
 *     }
 *
 * @apiParam {String} envolopeId Id bao lì xì
 *
 * @apiSuccess {Object}  one_health_msg  Thông tin bao lì xì
 *
 * @apiError TokenIsRequired   Không tìm thấy token
 */

/**
 * @api {post} /lucky-money/envelope Thêm mới bao lì xì
 * @apiVersion 0.1.0
 * @apiName LixiList
 * @apiGroup LiXi
 * @apiPermission none
 *
 * @apiDescription Thêm bao lì xì mới
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "User's token"
 *     }
 *
 *
 * @apiParam {String} imgageUrl Đường dẫn hình ảnh bao lì xì
 *
 * @apiSuccess {Object}  one_health_msg  Thông tin bao lì xì vừa được tạo
 *
 * @apiError ImageUrlNotFound   Không tìm thấy dữ liệu gửi lên
 * @apiError TokenIsRequired   Không tìm thấy token
 */

/**
 * @api {get} /lucky-money/wishes/list Danh sách lời chúc
 * @apiVersion 0.1.0
 * @apiName LoiChuc
 * @apiGroup LiXi
 * @apiPermission none
 *
 * @apiDescription Lấy danh sách lời chúc mẫu
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "User's token"
 *     }
 *
 *
 * @apiSuccess [String]  one_health_msg  Danh sách lời chúc
 *
 * @apiError TokenIsRequired   Không tìm thấy token
 */

/**
 * @api {get} /lucky-money/history/list Lịch sử lì xì
 * @apiVersion 0.1.0
 * @apiName LichSuLiXi
 * @apiGroup LiXi
 * @apiPermission none
 *
 * @apiDescription Lấy danh sách lịch sử lì xì
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "User's token"
 *     }
 *
 *
 * @apiSuccess [Object]  one_health_msg  Lịch sử lì xì
 *
 * @apiError TokenIsRequired   Không tìm thấy token
 * @apiError InvalidData   Dữ liệu gửi lên không đúng
 */

/**
 * @api {get} /lucky-money/history/owner-list Lịch sử gửi lì xì
 * @apiVersion 0.1.0
 * @apiName LichSuNhanLiXi
 * @apiGroup LiXi
 * @apiPermission none
 *
 * @apiDescription Lấy danh sách lịch sử lì xì gửi
 *
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "User's token"
 *     }
 *
 *
 * @apiSuccess [Object]  one_health_msg  Lịch sử lì xì
 *
 * @apiError TokenIsRequired   Không tìm thấy token
 * @apiError InvalidData   Dữ liệu gửi lên không đúng
 */

/**
 * @api {get} /lucky-money/history/receiver-list Lịch sử nhận lì xì
 * @apiVersion 0.1.0
 * @apiName LichSuGuiLiXi
 * @apiGroup LiXi
 * @apiPermission none
 *
 * @apiDescription Lấy danh sách lịch sử lì xì nhận
 *
 * @apiParam {String} isChecked true or false
 * @apiParam {String} isUsed true or false
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "User's token"
 *     }
 *
 *
 * @apiSuccess [Object]  one_health_msg  Lịch sử lì xì
 *
 * @apiError TokenIsRequired   Không tìm thấy token
 * @apiError InvalidData   Dữ liệu gửi lên không đúng
 */

/**
 * @api {get} /lucky-money/history/check-all Checked all
 * @apiVersion 0.1.0
 * @apiName CheckAllLixi
 * @apiGroup LiXi
 * @apiPermission none
 *
 * @apiDescription Check tất cả các bao lì xì đã nhận
 *
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "User's token"
 *     }
 *
 *
 * @apiSuccess [Object]  one_health_msg  Các bao lì xì đã check
 *
 * @apiError TokenIsRequired   Không tìm thấy token
 * @apiError InvalidData   Dữ liệu gửi lên không đúng
 */

/**
 * @api {get} /lucky-money/history/:lichsuId Chi tiết lịch sử lì xì
 * @apiVersion 0.1.0
 * @apiName ChiTietLichSuLiXi
 * @apiGroup LiXi
 * @apiPermission none
 *
 * @apiDescription Lấy chi tiết lịch sử lì xì
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "User's token"
 *     }
 *
 * @apiParam {String} lichsuId Id lịch sử lì xì
 *
 * @apiSuccess [Object]  one_health_msg  Chi tiết lịch sử lì xì
 *
 * @apiError TokenIsRequired   Không tìm thấy token
 * @apiError InvalidData   Dữ liệu gửi lên không đúng
 */

/**
 * @api {get} /lucky-money/service Danh sách dịch vụ lì xì
 * @apiVersion 0.1.0
 * @apiName DanhSachDichVu
 * @apiGroup LiXi
 * @apiPermission none
 *
 * @apiDescription Lấy danh sách dich vụ được lì xì
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "User's token"
 *     }
 *
 *
 * @apiSuccess [Object]  one_health_msg  Danh sách dịch vụ lì xì
 *
 * @apiError TokenIsRequired   Không tìm thấy token
 * @apiError InvalidData   Dữ liệu gửi lên không đúng
 */

/**
 * @api {get} /lucky-money/service/:serviceId Chi tiết dịch vụ lì xì
 * @apiVersion 0.1.0
 * @apiName ChiTietDichVu
 * @apiGroup LiXi
 * @apiPermission none
 *
 * @apiDescription Lấy chi tiết dich vụ được lì xì
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "User's token"
 *     }
 *
 *@apiParam {String} serviceId Id dịch vụ
 *
 * @apiSuccess {Object}  one_health_msg  Chi tiết dịch vụ lì xì
 *
 * @apiError TokenIsRequired   Không tìm thấy token
 * @apiError InvalidData   Dữ liệu gửi lên không đúng
 */

/**
 * @api {get} /lucky-money/service/use/:historyId Sử dụng dịch vụ từ lì xì
 * @apiVersion 0.1.0
 * @apiName SuDungDichVu
 * @apiGroup LiXi
 * @apiPermission none
 *
 * @apiDescription Sử dụng dịch vụ từ lì xì
 *
 * @apiHeaderExample {json} Header-Example:
 *     {
 *       "oh_token": "User's token"
 *     }
 *
 *@apiParam {String} historyId Id lịch sử lì xì
 *
 * @apiSuccess {Object}  one_health_msg  Chi tiết hoá đơn dịch vụ
 *
 * @apiError TokenIsRequired   Không tìm thấy token
 * @apiError InvalidData   Dữ liệu gửi lên không đúng
 */
