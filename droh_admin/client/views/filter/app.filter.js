'use strict';

angular.module("myApp").filter('invoiceType', function () {
    return function (input) {
        switch (intut) {
            case 'prescription':
                return 'Toa thuốc';
            case 'paraclinical':
                return 'Cận lâm sàn';
            case 'service':
                return 'Dịch vụ';
            case 'appointment':
                return 'Lịch khám';
            case 'chat':
                return 'Chat';
            case 'call_his':
                return 'Gọi thoại';
            case 'top-up':
                return 'Top up';
            case 'one_pay':
                return 'Nạp thẻ cào';
            case 'napas':
                return 'Nạp thẻ ATM/Visa';
            case 'oh_card':
                return 'Nạp OH Card';
            case 'epay_bank':
                return 'Nạp thẻ Epay';
            case 'nganluong':
                return 'Nạp thẻ bằng tài khoản Ngân lượng';
            case 'oh_foundation':
                return 'Nạp thẻ DR.OH';
            case 'schedule_appointment':
                return 'đặt lịch khám bệnh viện';
            case 'refund_schedule_appointment':
                return 'Hoàn tiền đặt lịch khám bệnh viện';
            case 'refund_prescription':
                return 'Hoàn tiền toa thuốc';
            case 'refund_paraclinical':
                return 'Hoàn tiền cận lâm sàn';
            case 'refund_service':
                return 'Hoàn tiền dịch vụ';
            case 'refund_appointment':
                return 'Hoàn tiền lich khám';
            case 'refund_other':
                return 'Hoàn tiền khác';
            case 'lixi':
                return 'Lì xì';
            case 'debit':
                return 'Thu hồi điểm';
            default:
                return '';
        }
    };
});