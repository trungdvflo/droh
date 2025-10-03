module.exports = {
    "groupsList": [
        "dice_game",
        "dice_game_config_gifts",
        "dice_game_config_general",
        "dice_game_gamer",
        "dice_game_exchange_gifts",
        "dice_game_gift_code",
        "dice_game_history",
        "dice_game_gamer_detail",
        "dice_game_gift_detail",
        "turn-update",
        "dice_game_gamer_banned",
        "dice_gift_promition_search",
        "dice_gift_create",
        "dice_gift_detail",
        "dice_gift_edit",
        "dice_gift_update_image",
        "dice_game_create_setting",
        "dice_game_update_setting_day",
        "dice_game_create_setting_day",
        "dice_game_gift_get_user",
        "dice_game_image",
        "dice_game_history_turn_update",
        "report_overall",
        "find-by-type",
        "user_installed_device_hong_duc",
        "user_installed_device_ung_buou",
        "user_installed_device_nhi_dong",
        "user_installed_device_cod",
        "user_installed_device_examination_personal",
        "user_installed_device_take_blood",
        "user_installed_device_bhyt",
        "user_installed_enterise_telesale",
        "user_installed_enterise_bsnhatoi",
        "report-created-user",
        "report-created-user-daily-month",
        "all-account-balance",
        "all-account-balance-daily-month",
        "all-invoice-daily-month",
        "all-order-daily-month",
        "all-schedule-appointment-daily-month",
        "cod-presciption-report",
        "cashier-topup-report",
        "export_user",
        "invoice_all_report",
        "debit-credit",
        "withdraw",
        "report-debit",
        "debit-withdraw",
        "health_service",
        "cod-general-report",
        "cod-general-droh-report",
        "return-money-report",
        "auto_pay_service_config",
        "send-sms",
        "confirm-widthdraw-cash",
        "confirm-widthdraw-all",
        "history_add_credit",
        "acct_withdraw_get_by_phone",
        "acct_withdraw_update",
        "acct_withdraw_detail",
        "acct_withdraw_change_cash_in_source",
        "video_call_schedule",
        "cancel_booking",
        "push-notification",

    ],

    "permissionList": ["GET", "POST", "PUT", "DELETE"],

    "permissionResources": {
        "dice_game": {
            "GET": ["/dice-game?:params"],
        },
        "dice_game_config_gifts": {
            "GET": ["/dice-game/gift?:params"]
        },
        "dice_game_config_general": {
            "GET": ["/dice-game/setting?:params"],
        },
        "dice_game_gamer": {
            "GET": ["/dice-game/gamer?:params"],
        },
        "dice_game_exchange_gifts": {
            "GET": ["/dice-game/gift?:params"],
        },
        "dice_game_gift_code": {
            "GET": [""],
        },
        "dice_game_history": {
            "GET": ["/dice-game/history?:params"],
        },
        "dice_game_gamer_detail": {
            "GET": ["/dice-game/gamer/:gamer_id"],
        },
        "dice_game_gift_detail": {
            "GET": ["/dice-game/gift/get-user-by-gift/:gift_id"],
        },
        "turn-update": {
            "POST": ["/dice-game/gamer/turn-update"],
        },
        "dice_game_gamer_banned": {
            "PUT": ["/dice-game/gamer/banned/:gamer_id"],
        },
        "dice_gift_promition_search": {
            "GET": ["/dice-game/search-promotion?:params"]
        },
        "dice_gift_create": {
            "POST": ["/dice-game/gift"]
        },
        "dice_gift_detail": {
            "GET": ["/dice-game/gift/:id"]
        },
        "dice_gift_edit": {
            "PUT": ["/dice-game/gift/:id"]
        },
        "dice_gift_update_image": {
            "POST": ["/dice-game/gift/:id/img"]
        },
        "dice_game_update_setting_day": {
            "PUT": ["/dice-game/days/:id"]
        },
        "dice_game_create_setting_day": {
            "POST": ["/dice-game/days/"]
        },
        "dice_game_create_setting": {
            "POST": ["/dice-game/setting"]
        },
        "dice_game_gift_get_user": {
            "GET": ["/dice-game/gift/get-user-by-gift/:gift_id"]
        },
        "dice_game_image": {
            "POST": ["/dice-game/image"]
        },
        "dice_game_history_turn_update":{
            "POST" : ["/dice-game/history/turn-update"]
        },
        "report_overall":{
            "GET" : ["/report/overall/list?:params"]
        },
        "find-by-type":{
            "GET" : ["/invoices/findInvType?:params"]
        },
        "user_installed_device_hong_duc":{
            "GET":["/report/export_excel?:param"]
        },
        "user_installed_device_ung_buou":{
            "GET":["/report/export_excel?:param"]
        },
        "user_installed_device_nhi_dong":{
            "GET":["/report/export_excel?:param"]
        },
        "user_installed_device_cod":{
            "GET":["/report/export_excel?:param"]
        },
        "user_installed_device_examination_personal":{
            "GET":["/report/export_excel?:param"]
        },
        "user_installed_device_take_blood":{
            "GET":["/report/export_excel?:param"]
        },
        "user_installed_device_bhyt":{
            "GET":["/report/export_excel?:param"]
        },
        "user_installed_enterise_telesale":{
            "GET":["/report/export_excel?:param"]
        },
        "user_installed_enterise_bsnhatoi":{
            "GET":["/report/export_excel?:param"]
        },
        "report-created-user":{
            "GET" : ["/report/report-created-user"]
        },
        "report-created-user-daily-month":{
            "GET" : ["/report/report-created-user/daily-month?:param"]
        },
         "all-account-balance":{
            "GET" : ["/accounts/all-account-balance"]
        },
        "all-account-balance-daily-month":{
            "GET" : ["/accounts/all-account-balance-daily-month?:param"]
        },
        "all-invoice-daily-month":{
            "GET" : ["/report/overall/invoce-daily-month?:param"]
        },
        "all-order-daily-month":{
            "GET" : ["/report/overall/order-daily-month?:param"]
        },
        "all-schedule-appointment-daily-month":{
            "GET" : ["/report/overall/schedule-appointment-daily-month?:param"]
        },
        "cod-presciption-report":{
            "GET" : ["/report/cod-presciption-report?:param"]
        },
        "cashier-topup-report":{
            "GET" : ["/report/cashier-topup-report?:param"]
        },
        "export_user":{
            "GET" : ["/report/export_excel?:param"]
        },
        "invoice_all_report":{
            "GET" : ["/report/export_excel?:param"]
        },
        "debit-credit":{
            "POST" : ["/invoices/debit"]
        },
        "withdraw":{
            "POST" : ["/invoices/debit"]
        },
        "report-debit":{
            "GET" : ["/report/report-debit?:param"]
        },
        "debit-withdraw":{
            "GET" : ["/invoices/debit"]
        },
        "health_service":{
            "GET" : ["/services/v3/list"]
        },

        "cod-general-report": {
            "GET" : ["/report/cod-general-report?:param"]
        },
        "cod-general-droh-report":{
            "GET" : ["/report/cod-general-droh-report?:param"]
        },
        "return-money-report": {
            "POST" : ["/invoices/debit/update-returneds"]
        },
        "auto_pay_service_config" : {
            "GET" : ["/auto-pay-service-config"]
        },
        "send-sms": {
            "POST" : ["/sms/send-sms"]
        },
        "confirm-widthdraw-cash":{
            "POST" : ["/invoices/debit/update-returneds"]
        },
        "confirm-widthdraw-all":{
            "POST" : ["/invoices/debit/update-returneds"]
        },
        "history_add_credit" : {
            "GET" : ["/history-add-credit"]
        },
        "acct_withdraw_get_by_phone": {
            "GET" : ["/acct-withdraw/get-by-phone?:params"]
        },
        "acct_withdraw_update": {
            "PUT" : ["/acct-withdraw/:id"]
        },
        "acct_withdraw_detail": {
            "GET" : ["/acct-withdraw/:id"]
        },
        "acct_withdraw_change_cash_in_source": {
            "POST" : ["/acct-withdraw/exchange-cash-in-source"]
        },
        "video_call_schedule":{
            "GET" : ["/video_call_schedule?:params"]
        },
        "cancel_booking":{
            "POST" : ["/video_call_schedule/cancel_booking"]
        },
        "push-notification":{
            "POST" : ["/firebase-token/push-notification"]
        },
        "report_cashier" : {
            "GET" : ["/report/cashier-report"]
        },
        "payment-hospital" : {
            "POST" : ["/auto-pay/payment"]
        },
        "detail_treatment" : {
            "GET" : ["/his/find-treatment-service"]
        },
        "report_out_hospital" : {
            "GET" : ["/report/out-hospital"]
        }
    },

    "groups": [
        {
            "title": "Game lắc xí ngầu",
            "key": "dice_game",
            "permissions": [
                {
                    "title": "Xem menu lắc xí ngầu",
                    "key": "GET"
                }
            ]
        },
        {
            "title": "Lấy danh sách quà tặng",
            "key": "dice_game_config_gifts",
            "permissions": [
                {
                    "title": "Lấy danh sách quà tặng",
                    "key": "GET"
                }
            ]
        },
        {
            "title": "Cài đặt chung game lắc xí ngầu",
            "key": "dice_game_config_general",
            "permissions": [
                {
                    "title": "Cài đặt chung game lắc xí ngầu",
                    "key": "GET"
                }
            ]
        },
        {
            "title": "Thống kê người chơi game lắc xí ngầu",
            "key": "dice_game_gamer",
            "permissions": [
                {
                    "title": "Thống kê người chơi game lắc xí ngầu",
                    "key": "GET"
                }
            ]
        },
        {
            "title": "Thống kê Quà đổi game lắc xí ngầu",
            "key": "dice_game_exchange_gifts",
            "permissions": [
                {
                    "title": "Thống kê Quà đổi game lắc xí ngầu",
                    "key": "GET"
                }
            ]
        },
        {
            "title": "Kiểm tra thông tin mã đổi game lắc xí ngầu",
            "key": "dice_game_gift_code",
            "permissions": [
                {
                    "title": "Kiểm tra thông tin mã đổi game lắc xí ngầu",
                    "key": "GET"
                }
            ]
        },
        {
            "title": "Lịch sử rớt quà, lịch sử trúng giải game lắc xí ngầu",
            "key": "dice_game_history",
            "permissions": [
                {
                    "title": "Lịch sử rớt quà, lịch sử trúng giải game lắc xí ngầu",
                    "key": "GET"
                }
            ]
        },
        {
            "title": "Thông tin chi tiết người chơi",
            "key": "dice_game_gamer_detail",
            "permissions": [
                {
                    "title": "Thông tin chi tiết người chơi",
                    "key": "GET"
                }
            ]
        },
        {
            "title": "Thông tin chi tiết quà tặng",
            "key": "dice_game_gift_detail",
            "permissions": [
                {
                    "title": "Thông tin chi tiết quà tặng",
                    "key": "GET"
                }
            ]
        },
        {
            "title": "Cập nhật điểm người chơi",
            "key": "turn-update",
            "permissions": [
                {
                    "title": "Cập nhật điểm người chơi",
                    "key": "POST"
                }
            ]
        },
        {
            "title": "Banned người chơi",
            "key": "dice_game_gamer_banned",
            "permissions": [
                {
                    "title": "Banned người chơi",
                    "key": "PUT"
                }
            ]
        },
        {
            "title": "Lấy danh sách khuyến mãi",
            "key": "dice_gift_promition_search",
            "permissions": [
                {
                    "title": "Lấy danh sách khuyến mãi",
                    "key": "GET"
                }
            ]
        },
        {
            "title": "Tạo mới quà ",
            "key": "dice_gift_create",
            "permissions": [
                {
                    "title": "Tạo mới quà",
                    "key": "POST"
                }
            ]
        },
        {
            "title": "Chi tiết quà",
            "key": "dice_gift_detail",
            "permissions": [
                {
                    "title": "Chi tiết quà",
                    "key": "GET"
                }
            ]
        },
        {
            "title": "Cập nhật quà",
            "key": "dice_gift_edit",
            "permissions": [
                {
                    "title": "Cập nhật quà",
                    "key": "PUT"
                }
            ]
        },
        {
            "title": "Cập nhật hình ảnh",
            "key": "dice_gift_update_image",
            "permissions": [
                {
                    "title": "Cập nhật hình ảnh",
                    "key": "POST"
                }
            ]
        },
        {
            "title": "Cập nhật ngày",
            "key": "dice_game_update_setting_day",
            "permissions": [
                {
                    "title": "Cập nhật ngày",
                    "key": "GET"
                }
            ]
        },
        {
            "title": "Tạo ngày",
            "key": "dice_game_create_setting_day",
            "permissions": [
                {
                    "title": "Tạo ngày",
                    "key": "POST"
                }
            ]
        },
        {
            "title": "Tạo cài đặt",
            "key": "dice_game_create_setting",
            "permissions": [
                {
                    "title": "Tạo cài đặt",
                    "key": "POST"
                }
            ]
        },
        {
            "title": "Lấy thông tin người chơi theo quà tặng",
            "key": "dice_game_gift_get_user",
            "permissions": [
                {
                    "title": "Lấy thông tin người chơi theo quà tặng",
                    "key": "GET"
                }
            ]
        },
        {
            "title": "Tạo hình ảnh",
            "key": "dice_game_image",
            "permissions": [
                {
                    "title": "Tạo hình ảnh",
                    "key": "POST"
                }
            ]
        },
        {
            "title" : "Chỉnh lượt",
            "key" : "dice_game_history_turn_update",
            "permissions": [
                {
                    "title": "Chỉnh lượt",
                    "key": "POST"
                }
            ]
        },
        {
            "title" : "Thóng kê tất cả",
            "key" : "report_overall",
            "permissions": [
                {
                    "title": "Thóng kê tất cả",
                    "key": "POST"
                }
            ]
        },
        {
            "title" : "Chi tiết thống kê",
            "key" : "find-by-type",
            "permissions": [
                {
                    "title": "Chi tiết thống kê",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Người dùng cài App Hồng Đức",
            "key" : "user_installed_device_hong_duc",
            "permissions": [
                {
                    "title": "Người dùng cài App Hồng Đức",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Người dùng cài App Ung Bướu",
            "key" : "user_installed_device_ung_buou",
            "permissions": [
                {
                    "title": "Người dùng cài App Ung Bướu",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Người dùng cài App Nhi Đồng",
            "key" : "user_installed_device_nhi_dong",
            "permissions": [
                {
                    "title": "Người dùng cài App Nhi Đồng",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Người dùng cài App Thu hộ, Chi hộ",
            "key" : "user_installed_device_cod",
            "permissions": [
                {
                    "title": "Người dùng cài App Thu hộ, Chi hộ",
                    "key": "GET"
                }
            ]
        },

        {
            "title" : "Người dùng cài App theo Gói khám tổng quát cá nhân",
            "key" : "user_installed_device_examination_personal",
            "permissions": [
                {
                    "title": "Người dùng cài App theo Gói khám tổng quát cá nhân",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Người dùng cài App theo Lấy máu tại nhà",
            "key" : "user_installed_device_take_blood",
            "permissions": [
                {
                    "title": "Người dùng cài App theo Lấy máu tại nhà",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Người dùng cài App theo Bảo hiểm y tế",
            "key" : "user_installed_device_bhyt",
            "permissions": [
                {
                    "title": "Người dùng cài App theo Bảo hiểm y tế",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Người dùng cài App theo Gói khám Doanh nghiệm telesales",
            "key" : "user_installed_enterise_telesale",
            "permissions": [
                {
                    "title": "Người dùng cài App theo Gói khám Doanh nghiệm telesales",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Người dùng cài App theo Gói khám Doanh nghiệm Sale doanh nghiệp",
            "key" : "user_installed_enterise_bsnhatoi",
            "permissions": [
                {
                    "title": "Người dùng cài App theo Gói khám Doanh nghiệm Sale doanh nghiệp",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Tổng người dùng cài App",
            "key" : "report-created-user",
            "permissions": [
                {
                    "title": "Tổng người dùng cài App",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Tổng số dư người dùng",
            "key" : "all-account-balance",
            "permissions": [
                {
                    "title": "Tổng số dư người dùng",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Tổng số người dùng đăng ký hàng tháng",
            "key" : "report-created-user-daily-month",
            "permissions": [
                {
                    "title": "Tổng số người dùng đăng ký hàng tháng",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Tổng số dư người dùng hàng tháng",
            "key" : "all-account-balance-daily-month",
            "permissions": [
                {
                    "title": "Tổng số dư người dùng hàng tháng",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Tổng hoá đơn tháng",
            "key" : "all-invoice-daily-month",
            "permissions": [
                {
                    "title": "Tổng hoá đơn tháng",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Tổng đơn hàng tháng",
            "key" : "all-order-daily-month",
            "permissions": [
                {
                    "title": "Tổng đơn hàng tháng",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Tổng đặt khám hàng tháng",
            "key" : "all-schedule-appointment-daily-month",
            "permissions": [
                {
                    "title": "Tổng đặt khám hàng tháng",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Báo cáo thu ngân Hồng Đức",
            "key" : "cod-presciption-report",
            "permissions": [
                {
                    "title": "Báo cáo thu ngân Hồng Đức",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Báo cáo thu ngân Hồng Đức",
            "key" : "cashier-topup-report",
            "permissions": [
                {
                    "title": "Báo cáo thu ngân Hồng Đức",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Dữ liệu người dùng",
            "key" : "export_user",
            "permissions": [
                {
                    "title": "Dữ liệu người dùng",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Thống kê tổng hoá đơn",
            "key" : "invoice_all_report",
            "permissions": [
                {
                    "title": "Thống kê tổng hoá đơn",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Hoàn tiền (Top up)",
            "key" : "debit-credit",
            "permissions": [
                {
                    "title": "Hoàn tiền (Top up)",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Rút tiền",
            "key" : "withdraw",
            "permissions": [
                {
                    "title": "Rút tiền",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Báo cáo rút tiền",
            "key" : "report-debit",
            "permissions": [
                {
                    "title": "Báo cáo rút tiền",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Hoàn tiền - Rút tiền",
            "key" : "debit-withdraw",
            "permissions": [
                {
                    "title": "Hoàn tiền - Rút tiền",
                    "key": "GET"
                }
            ]
        },
         {
            "title" : "Dịch vụ",
            "key" : "health_service",
            "permissions": [
                {
                    "title": "Danh sách dịch vụ V3",
                }
            ]
        },
        {
            "title" : "Báo cáo tổng hợp thu chi",
            "key" : "cod-general-report",
            "permissions": [
                {
                    "title": "Báo cáo tổng hợp thu chi",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Báo cáo tổng hợp thu chi Dr.OH",
            "key" : "cod-general-droh-report",
            "permissions": [
                {
                    "title": "Báo cáo tổng hợp thu chi Dr.OH",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Báo cáo chuyển/trả tiền",
            "key" : "return-money-report",
            "permissions": [
                {
                    "title": "Báo cáo chuyển/trả tiền",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Cấu hình tự động thanh toán dịch vụ",
            "key" : "auto_pay_service_config",
            "permissions": [
                {
                    "title": "Cấu hình tự động thanh toán dịch vụ",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Tìm kiếm thông tin Ví mới theo số điện thoại",
            "key" : "acct_withdraw_get_by_phone",
            "permissions": [
                {
                    "title": "Tìm kiếm thông tin Ví mới theo số điện thoại",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Gửi Sms",
            "key" : "send-sms",
            "permissions": [
                {
                    "title": "Gửi Sms",
                    "key": "POST"
                }
            ]
        },
        {
            "title" : "Xác nhận chuyển trả tiền mặt",
            "key" : "confirm-widthdraw-cash",
            "permissions": [
                {
                    "title": "Xác nhận chuyển trả tiền mặt",
                    "key": "POST"
                }
            ]
        },
        {
            "title" : "Lịch sử nạp tiền theo tài khoản",
            "key" : "history_add_credit",
            "permissions": [
                {
                    "title": "Danh sách hoá đơn nạp tiền theo tài khoản",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Cập nhật tài khoản withdraw",
            "key" : "acct_withdraw_update",
            "permissions": [
                {
                    "title": "Cập nhật tài khoản withdraw",
                    "key": "PUT"
                }
            ]
        },
        {
            "title" : "Chi tiết tài khoản withdraw",
            "key" : "acct_withdraw_detail",
            "permissions": [
                {
                    "title": "Chi tiết tài khoản withdraw",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Xác nhận chuyển trả tất cả",
            "key" : "confirm-widthdraw-all",
            "permissions": [
                {
                    "title": "Xác nhận chuyển trả tất cả",
                }
            ]
        },
        {
            "title" : "Thay đổi hình thức nạp tiền withdraw",
            "key" : "acct_withdraw_change_cash_in_source",
            "permissions": [
                {
                    "title": "Thay đổi hình thức nạp tiền withdraw",
                    "key": "POST"
                }
            ]
        },
        {
            "title" : "Đặt khám video call",
            "key" : "video_call_schedule",
            "permissions": [
                {
                    "title": "Đặt khám video call",
                    "key": "GET"
                }
            ]
        },
        {
            "title" : "Huỷ đặt khám video call",
            "key" : "cancel_booking",
            "permissions": [
                {
                    "title": "Huỷ đặt khám video call",
                    "key": "POST"
                }
            ]
        },
        {
            "title" : "Gửi thông báo",
            "key" : "push-notification",
            "permissions": [
                {
                    "title": "Gửi thông báo",
                    "key": "POST"
                }
            ]
        },
    ],

    "roles": [
        {
            "title": "Admin",
            "key": "admin",
            "groups": [
                "*"
            ]
        },
        {
            "title": "User",
            "key": "user",
            "groups": [
                "orders"
            ],
            "permissions": {
                "orders": ["*"]
            }
        }
    ]

}
