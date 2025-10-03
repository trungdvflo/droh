+function($) {

    $(function() {
        $("[ui-jq]").each(function() {
            var self = $(this);
            var options = eval('[' + self.attr('ui-options') + ']');

            if ($.isPlainObject(options[0])) {
                options[0] = $.extend({}, options[0]);
            }

            uiLoad.load(jp_config[self.attr('ui-jq')]).then(function() {
                self[self.attr('ui-jq')].apply(self, options);
            });
        });
        $('.numbersOnly').keyup(function() {
            this.value = this.value.replace(/[^0-9\.]/g, '');
        });
        $('#modal_alert button').click(function() {
            $('#modal_alert').fadeOut(300);
        });
    });
}(jQuery);

function render_ui(element) {
    var self = $('#' + element);
    var options = eval('[' + self.attr('ui-options') + ']');

    if ($.isPlainObject(options[0])) {
        options[0] = $.extend({}, options[0]);
    }

    uiLoad.load(jp_config[self.attr('ui-jq')]).then(function() {
        self[self.attr('ui-jq')].apply(self, options);
    });
}
function render_ui_flex(element) {
    var self = $('.' + element);
    var options = eval('[' + self.attr('ui-options') + ']');

    if ($.isPlainObject(options[0])) {
        options[0] = $.extend({}, options[0]);
    }

    uiLoad.load(jp_config[self.attr('ui-jq')]).then(function() {
        self[self.attr('ui-jq')].apply(self, options);
    });
}
function s_alert(title, content) {
    $('#modal_alert #modal_title').empty().append(title);
    $('#modal_alert .md-body').empty().html(content);
    $('#modal_alert').fadeIn(300);
}
function s_alert_plan(title, content) {
    $('#modal_alert #modal_title').empty().append(title);
    $('#modal_alert .md-body').empty().html(content);
    $('#modal_alert .md-footer #btns').empty();
    $('.view-plan').click(function() {
        $('#modal_alert').hide();
        $('#modal_plan').modal('show');
        load_plan_details();
    });
    $('#modal_alert').fadeIn(300);
}
function printDiv(divID) {
    //Get the HTML of div
    var divElements = document.getElementById(divID).innerHTML;
    //Get the HTML of whole page
    var oldPage = document.body.innerHTML;

    //Reset the page's HTML with div's HTML only
    document.body.innerHTML =
            "<html><head><title></title></head><body>" +
            divElements + "</body>";

    //Print Page
    window.print();

    //Restore orignal HTML
    document.body.innerHTML = oldPage;

}
function printDiv(divID) {
// Print the DIV.
    $("#" + divID).print();

}
function loadCustomer()
{
    if ($('#input_search').val() != '')
    {

        setTimeout(function() {
            $.post(SITE_URL + '/search/GetListSuggestUser', {
                key: $('#input_search').val(),
            }, function(data) {
                if (typeof (data) == 'object') {
                    listSearchCustomers = [];
                    listSearchCustomers = data;
                    show_customer_list();
                }
            }, 'json');
        }, '500');
    }
}

function show_customer_list() {
    var str = '';
    if (listSearchCustomers.length > 0) {
        for (var i = 0; i < listSearchCustomers.length; i++) {
            str += '<li>';
            str += '<a href="' + SITE_URL_BASE + '/customer/update?ckey=' + listSearchCustomers[i].cus_key + '">';
            str += '<div class="row">';
            str += '<div class="col-xs-3">';
            str += '<img class="avatar" src="' + listSearchCustomers[i].photo + '">';
            str += '</div>';
            str += '<div class="col-xs-9">';
            str += '<b>';
            str += listSearchCustomers[i].firstname + ' ' + listSearchCustomers[i].lastname + '</b><br>';
            str += listSearchCustomers[i].mobile_phone + '<br>';
            str += listSearchCustomers[i].email + '<br>';
            str += '</div>';
            str += '</div>';
            str += '</a>';
            str += '</li>';
        }
        str += '<li class="text-center">';
        str += '<a href="' + SITE_URL_BASE + '/customer/create">';
        str += '<button class="btn btn-success btn-sm btn-rounded"><i class="fa fa-plus"></i> Add New Customer</button>';
        str += '</a>';
        str += '</li>';
    }
    else {
        if ($('#input_search').val() != '') {
            str += '<li class="text-center">There are no customer like ' + "'" + $('#input_search').val() + "'!" + '</li>';
        }
        str += '<li class="text-center">';
        str += '<a href="' + SITE_URL_BASE + '/customer/create">';
        str += '<button class="btn btn-success btn-sm btn-rounded"><i class="fa fa-plus"></i> Add New Customer</button>';
        str += '</a>';
        str += '</li>';
    }
    $(".suggest-list-search").empty().append(str);
}

//Hide search customer box
function hideSuggestCustomer() {
    $('html').click(function(e) {
        if (e.target.parentElement.className != "suggest-list-search") {
            _hideSearchbox();
        }
    });
}
function _hideSearchbox()
{
    $(".suggest-list-search").empty();
    if ($(".suggest-list-search").parent('.slimScrollDiv').size() > 0)
    {
        $(".suggest-list-search").parent().replaceWith($(".suggest-list-search"));
        $(".suggest-list-search").attr('style', '');
    }
}
function disable_btn() {
    $('.tab-setting button').attr('disabled', 'disabled');
}
function disable_area() {
    $('.tab-setting').prepend('<div class="loading height-100p"></div>');
    $('.tab-setting .loading').fadeIn(300);
}
function show_error() {
    var eles = arr_tab.length;
    if (eles > 0) {
        for (var i = 0; i < eles; i++) {
            var count_ = 0;
            $('#' + arr_tab[i] + ' .errorMessage').each(function() {
                if ($(this).css('display') != 'none')
                    count_++;
            });
            if (count_ > 0) {
                $('.nav-tabs li a[href$="#' + arr_tab[i] + '"] .bg-danger').remove();
                $('.nav-tabs li').find('a[href$="#' + arr_tab[i] + '"]').append('<span class="badge badge-sm up bg-danger pull-right-xs">' + count_ + '</span>');
            }
        }
    }
}
function check_code() {
    if ($('#input_redeem').val() == '') {
        $('#input_redeem').focus();
        s_alert('Notification', 'Please input redeem code');
        return false;
    }
    var obj;
    $('#btn_checkcode').attr('disabled', 'disabled');
    $('#btn_checkcode').empty().append('<div class="bg-loading"></div>');
    //ajax check code here
    $.ajax({
        method: "POST",
        url: SITE_URL_BASE + '/appointment/checkredeem',
        data: {"redeem_code": $('#input_redeem').val()},
        dataType: 'json',
    }).done(function(msg) {
        if (msg.stt == 'err') {
            s_alert('Notification', 'There is no record match');
            $('#btn_checkcode').removeAttr('disabled');
            $('#btn_checkcode').empty().append('Check Code');
        } else if (msg.stt == 'ok') {
            obj = msg.appoinmnet_info;
            show_apt_detail(obj);
        }
    });
    return false;
    //end of ajax here
}
function show_apt_detail(obj) {
    var str = '';
    str += "<h2 class='text-center text-info'>Appointment Detail</h2>";
    str += "<div class='group-control'>";
    str += "    <span class='rd-title'>Appointment Date:</span>";
    str += "    <span class'rd-value'>" + obj.appoint_date + "</span>";
    str += "</div>";
    str += "<div class='group-control'>";
    str += "    <span class='rd-title'>Order date:</span>";
    str += "    <span class'rd-value'>" + obj.order_date + "</span>";
    str += "</div>";
    str += "<div class='group-control'>";
    str += "    <span class='rd-title'>Order number:</span>";
    str += "    <span class'rd-value'>" + obj.order_key + "</span>";
    str += "</div>";
    str += "<div class='group-control'>";
    str += "    <span class='rd-title'>Customer name:</span>";
    str += "    <span class'rd-value'>" + obj.customer_name + "</span>";
    str += "</div>";
    str += "<div class='group-control'>";
    str += "    <span class='rd-title'>Customer email:</span>";
    str += "    <span class'rd-value'>" + obj.customer_email + "</span>";
    str += "</div>";
    str += "<div class='group-control'>";
    str += "    <span class='rd-title'>Price:</span>";
    str += "    <span class'rd-value'>" + obj.orginal_price + "</span>";
    str += "</div>";
    str += "<div class='group-control'>";
    str += "    <span class='rd-title'>Service name:</span>";
    str += "    <span class'rd-value'>" + obj.service_name + "</span>";
    str += "</div>";
    str += "<div class='group-control'>";
    str += "    <span class='rd-title'>Redemption price:</span>";
    str += "    <span class'rd-value'>" + obj.merchant_get + "/ " + obj.customer_pay + "</span>";
    str += "</div>";

    str += "<div class='group-control'>";
    str += "    <span class='rd-title'>Status:</span>";

    if (obj.status == 0) {
        str += "    <span class='rd-value label label-info rounded apt-status'>Pending</span>";
    } else {
        str += "    <span class='rd-value label label-info rounded apt-status'>Redeemed</span>";
    }

    str += "</div>";

    if (obj.status == 0) {
        str += "<div class='group-control text-right'>";
        str += "    <button id='btn_redeem' onclick='return redeem_code();' class='btn btn-sm btn-rounded btn-success'>Redeem</button>";
        str += "</div>";
    }
    $('.wrap-rd-dt').empty().append(str).show();
    $('.wrap-rd').hide();
    var position = $('#redeem_btn + .popover').position();
    $('#redeem_btn + .popover').css('top', (position.top - 109) + 'px');
    $('#redeem_btn + .popover').css('left', (position.left - 138) + 'px');
}

function redeem_code() {
    if ($('.apt-status').text() == 'Pending') {
        $('#btn_redeem').attr('disabled', 'disabled');
        $('#btn_redeem').empty().append('<div class="bg-loading"></div>');
        //ajax redeem here
        $.ajax({
            method: "POST",
            url: SITE_URL_BASE + '/appointment/redeem',
            data: {"redeem_code": $('#input_redeem').val()},
            dataType: 'json',
        }).done(function(msg) {
            if (msg.stt == 'err') {
                s_alert('Notification', 'Cannot redeem');
            } else if (msg.stt == 'ok') {
                $('#redeem_btn').click();
                s_alert('Notification', 'Redeem successfully');
            }
        });
    }
}