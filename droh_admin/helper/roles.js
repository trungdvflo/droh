module.exports = {
    cancel_order : {
        "name" : "Huỷ dịch vụ trả trước từ admin",
        "alias" : "cancel_order",
        "rules" : [],
        "description" : "Huỷ dịch vụ trả trước từ admin",
        "route" : "/order/:id/cancel",
        "method" : "PUT",
        "show" : 1
    },
    "debit_noi4" : {
        "name" : "Hoàn tiền nội 4",
        "alias" : "debit_noi4",
        "rules" : [],
        "description" : "Hoàn tiền nội 4",
        "route" : "/invoices/debit-noi4",
        "method" : "POST",
        "show" : 1
    },
    "check_account" : {
        "name" : "Kiểm tra tài khoản",
        "alias" : "check_account",
        "rules" : [],
        "description" : "Kiểm tra tài khoản",
        "route" : "/accounts/phone/:phone",
        "method" : "GET",
        "show" : 1
    }
}