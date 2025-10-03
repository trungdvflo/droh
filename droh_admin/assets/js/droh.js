function format_currency(num) {
    num = num.toString();
    num = (num != 0) ? num.split(',').join('') : 0;
    return num.toString().replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1,");
}

function unformat_currency(num) {
    return num.split(',').join('');
}

function showLoading() {
    $('.processing-modal').addClass('active')
}

function hideLoading(){
    $('.processing-modal').removeClass('active')
}