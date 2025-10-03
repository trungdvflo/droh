//------ 24/10/2019 Module Khám ngoại viện ----
    var SEARCH_EXAM       = "/report/out-hospital/list";
    	+ report_out_hospital_list
    	+ "/report/out-hospital/list?:params"
    	+ "Báo cáo list ngoại viện"

    var SEARCH_EXAM_TOTAL = "/report/out-hospital/total";
        + report_out_hospital_total
    	+ "/report/out-hospital/total?:params"
    	+ "Báo cáo total ngoại viện"

    var UPDATE_ORDER = "/order/out-hospital/:id";
    	+ [OutHospital] Update order
    	+ "/order/out-hospital/:id"
    	+ "Cập nhật đơn hàng cho khám ngoại viện"

//------ 13/11/2019 Module Takeblood ----
    var GET_TIMES = "/takeblood/order/times?:params"
        + manager_service.takeblood_service.order.times
        + "/takeblood/order/times?:params"
        + "[Takeblood]_order_times" - GET

    var CREATE_ORDER = "/takeblood/order"
        + manager_service.takeblood_service.order.create
        + "/takeblood/order"
        + "[Takeblood]_order_create" - POST

    var CHANGE_BATCH = "/takeblood/order/change-batch"
        + manager_service.takeblood_service.order.change-batch
        + "/takeblood/order/change-batch"
        + "[Takeblood]_order_change-batch" - POST

     var LIST_SKILL = "/takeblood/setting/list-skill"
        + manager_service.user_management.shipper.list-skill
        + "/takeblood/setting/list-skill"
        + "[Takeblood]_shipper_get_list_skill" - GET

    var LIST_SERVICE = "/healthService/find-list?:params"
        + manager_service.user_management.order.find-list-service
        + "/healthService/find-list?:params"
        + "[Takeblood]_order_health_service" - GET

    var LIST_SHIPPER = "/takeblood/shipper/list-available?:params";
        + manager_service.takeblood_service.batch.detail.get_list_shipper
        + "/takeblood/shipper/list-available?:params";
        + "[TakeBlood]_Shipper_List_Available_V2" - GET

    var REPORT_TAKEBLOOD = "/report_takeblood";
        + report_takeblood
        + "/report_takeblood"
        +"Quản lý lấy máu tại nhà" - GET

    var REPORT_TAKEBLOOD = "/report/takeblood/list?:params";
        + manage_report.takeblood.report_takeblood_list
        + "/report/takeblood/list?:params";
        +"[Report]_Takeblood_list" - GET

    var FEEDBACK_MENU = "/"
        + takeblood_menu.feedback
        + "/"
        + "[Takeblood_menu Sub]_Feedback" + GET

     var FEEDBACK_LIST = "/takeblood/order/feedback-report?:params"
        + manager_service.takeblood_service.feedback.list
        + "/takeblood/order/feedback-report?:params"
        + "[Takeblood]_feedback_list" + GET

    var CALLBACK_PLAN = "/takeblood/callback/plan/:id"
        + manager_service.takeblood_service.batch.plan_callback
        + "/takeblood/callback/plan/:id"
        + "[Takeblood]_plan_callback" + GET

    var CALLBACK_TASK = "/takeblood/callback/task/:id"
        + manager_service.takeblood_service.batch.task_callback
        + "/takeblood/callback/task/:id"
        + "[Takeblood]_task_callback" + GET


//----- 8/12 - Dice Game ----
    var DICE_GAME_MENU = "dice_game"
        + dice_game
        + "dice_game"
        + "dice_game" + GET

    var DICE_GIFT_LIST = "dice_game_config_gifts"
        + [Dice Gift]_Lấy danh sách quà tặng
        + "/dice-game/gift?:params"
        + [Dice Gift]_Lấy danh sách quà tặng + GET

    var DICE_GIFT_PROMOTION_SEARCH = "/dice-game/gift/search-promotion?:params"
        + [Dice Promotion]_Lấy danh sách khuyến mãi
        + "/dice-game/gift/search-promotion?:params"
        + [Dice Promotion]_Lấy danh sách khuyến mãi  + GET

     var DICE_GIFT_CREATE = "/dice-game/gift"
        + [Dice Gift]_Tạo mới quà 
        + "/dice-game/gift"
        + [Dice Gift]_Tạo mới quà tặng + POST

    var DICE_GIFT_DETAIL = "/dice-game/gift/:id"
        + [Dice Gift]_Chi tiết qùa
        + "/dice-game/gift/:id"
        + [Dice Gift]_Chi tiết qùa + GET

    var DICE_GIFT_EDIT = "/dice-game/gift/:id"
        + [Dice Gift]_Chi tiết qùa
        + "/dice-game/gift/:id"
        + [Dice Gift]_Chi tiết qùa + PUT

    var DICE_GIFT_UPDATE_IMAGE = "/dice-game/gift/:id/img"
        + [Dice Gift]_Cap nhat hinh anh
        + "/dice-game/gift/:id/img"
        + [Dice Gift]_Cap nhat hinh anh + POST

//----- 18/12 - Services -----
    var manager_service.health_service.service.group = "/services/group"
        + [Mysql Services] Danh sách nhóm dịch vụ
        + "/services/group"
        + [Mysql Services] Danh sách nhóm dịch vụ + GET

    var manager_service.health_service.service.list = "/services/v2/list?:param"
        + [Mysql Services] Danh sách dịch vụ
        + "/services/v2/list?:param"
        + [Mysql Services] Danh sách dịch vụ + GET

    var manager_service.health_service.service.detail = "/services/v2/:id"
        + [Mysql Services] Chi tiết dịch vụ
        + "/services/v2/:id"
        + [Mysql Services] Chi tiết dịch vụ + GET

    var manager_service.health_service.service.update = "/services/v2/:id"
        + [Mysql Services] Cập nhật dịch vụ
        + "/services/v2/:id"
        + [Mysql Services] Cập nhật dịch vụ + PUT

//----- 08/01/2019 - View BADT request ----
    var badt_managerment = "/"
        + [View BADT] Menu Danh sách các yêu cầu xem BADT
        + "/"
        + [View BADT] Menu Danh sách các yêu cầu xem BADT + GET

    var manager_service.user_management.view_badt = "/benh-an-dt/:id"
        + [View BADT] Danh các yêu cầu xem bệnh án
        + "/benh-an-dt/:id"
        + [View BADT] Danh các yêu cầu xem bệnh án + PUT

//----- 12/03/2020 - Withdraw  ----
    var refund_withdraw.withdraw.withdraw.get_withdraw_account = "/accounts/withdraw/get-balance/:phone"
        + [Withdraw] Thông tin tài khoản mới
        + "/accounts/withdraw/get-balance/:phone"
        + [Withdraw] Thông tin tài khoản mới + GET





