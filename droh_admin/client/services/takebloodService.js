/**
 * Created by Admin on 5/30/2017.
 */
angular.module("myApp").factory ('TakebloodService',function (commonService, $mdDialog) {
    var GetListVehicle = function (callback,options) {
        try{
            var url = "/takeblood/vehicle";
            commonService.sendData({}, url, 'GET', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    };

    var GetListTeam = function (data, callback, options) {
        try{
            var url = "/takeblood/team";
            commonService.sendData(data, url, 'GET', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var GetListSkill = function (data, callback, options) {
        try{
            var url = "/takeblood/setting/list-skill";
            commonService.sendData(data, url, 'GET', callback);
        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    var ShowOrderDetail = function (code) {
        return $mdDialog.show({
            templateUrl: 'client/views/manage_service/takeblood_service/plan/popup_order.html',
            locals: {
                code: code
            },
            controller: function (scope, locals) {
                var UPDATE_ORDER_STATUS = "/takeblood/order/:id";
                scope.orderSelectedStatus = 'draft';
                    scope.close = function () {
                    $mdDialog.hide();
                }
                scope.disabledEditPaid = true;
                scope.selectedTab   = 0;

                scope.listStatus = [{
                    key: "Chưa xác nhận",
                    value: 'draft'
                },
                {
                    key: "Đã hết hạn",
                    value: 'expired'
                },
                // {
                //     key: "Đã xác nhận HIS, chờ XN Dr.OH",
                //     value: 'wait_regis',
                //     disabled: true
                // },
                {
                    key: "Đã gọi điện XN, chờ XN Dr.OH",
                    value: 'call_regis'
                },
                {
                    key: "Đã xác nhận Dr.OH",
                    value: 'registed'
                },
                {
                    key: "Đã đăng ký Locus",
                    value: 'reg_locus'
                },
                {
                    key: "Huỷ",
                    value: 'cancel'
                },
                {
                    key: "Hoàn thành",
                    value: 'done'
                },
                // {
                //     key: 'Huỷ từ his',
                //     value: 'his_cancel',
                //     disabled: true
                // }
                ];

                scope.init = function () {
                    var code = locals.code;
                    var url = "/takeblood/order/get-by-code/" + code;
                    commonService.sendData({}, url, 'GET', function(error, result){
                        if(!result || !result.data){
                            alert("Lỗi kết nối.Không truy xuất được thông tin đơn hàng.");
                            return false;
                        }

                        if (!result.data.result || result.data.result == 'false') {
                            scope.errMessage = result.data.error.message || result.data.error.description;
                        }
                        
                        scope.order    = result.data.one_health_msg.order;
                        scope.shipper  = result.data.one_health_msg.shipper;
                        scope.user     = result.data.one_health_msg.user;
                        scope.profile  = result.data.one_health_msg.profile;
                        scope.service  = result.data.one_health_msg.service;
                        scope.feedback = result.data.one_health_msg.feedback;
                        scope.visits   = result.data.one_health_msg.visits;
                        scope.invoice  = result.data.one_health_msg.invoice;
                        scope.history  = result.data.one_health_msg.history;
                        scope.orderSelectedStatus = result.data.one_health_msg.order.order_status;

                        if (scope.invoice.status == 'paid') {
                            scope.chkPaid = true;
                        }
                        initMap(scope.order.takeblood_info);
                    });
                    scope.historyNote = "";
                }

                scope.TabHandle = function(type){
                    scope.selectedTab = type;
                }

                scope.onStatusChange = function(){
                    if(scope.orderSelectedStatus == 'done'){
                        scope.disabledEditPaid = false;
                        return;
                    }

                    scope.historyNote = "";
                    scope.disabledEditPaid = true;
                }

                scope.UpdateOrderStatus = function () {
                    let updateData = {
                        order_status: scope.orderSelectedStatus
                    }

                    console.log("scope.historyNote", scope.historyNote);

                    if (scope.orderSelectedStatus == 'done' && !scope.chkPaid) {
                        return scope.errMessage = "Bạn cần phải xác nhận thu tiền."
                    }

                    if(scope.orderSelectedStatus == 'cancel' && scope.historyNote == ""){
                        return scope.errMessage = "Bạn cần bắt buộc nhập lý do huỷ."
                    }

                    console.log(scope.orderSelectedStatus);
                    if(!confirm("Bạn có chắc chắn muốn thay đổi trạng thái đơn hàng")){
                        return false;
                    }

                    if (scope.chkPaid) {
                        updateData.paid = true;
                    }

                    if (scope.historyNote) {
                        updateData.history_note = scope.historyNote;
                    }

                    commonService.sendData({one_health_msg: updateData}, UPDATE_ORDER_STATUS.replace(":id", scope.order._id), 'PUT', function(error, success){
                        scope.errMessage = "Lỗi không thể cập nhật dữ liệu!";
                        if (!success.data.result || success.data.result == 'false') {
                            scope.errMessage = success.data.error.message || success.data.error.description;
                        }else{
                            scope.close();
                            location.reload();
                        }
                    });
                }

                scope.showDialogImage = function (src){
                    ShowDialogImage(src);
                }

                //------------------------- Google Map V3 -------------------
                var geocoder = new google.maps.Geocoder;
               function initMap (location){
                    var InfoWindow = new google.maps.InfoWindow();
                    var Latlngbounds = new google.maps.LatLngBounds();
                    var Marker = {
                        //"title": 'Bệnh viện Hồng Đức',
                        "lat": location.lat,
                        "lng": location.lng,
                        "description": location.address
                    }

                    //Setting the Map options.
                    var MapOptions = {
                        center: new google.maps.LatLng(Marker.lat, Marker.lng),
                        zoom: 12,
                        mapTypeId: google.maps.MapTypeId.ROADMAP
                    };

                    //Initializing the InfoWindow, Map and LatLngBounds objects.
                    var Map = new google.maps.Map(document.getElementById("map"), MapOptions);

                    //Looping through the Array and adding Marker.
                    var data = Marker;
                    var myLatlng = new google.maps.LatLng(data.lat, data.lng);

                    //Initializing the Marker object.
                    var marker = new google.maps.Marker({
                        position: myLatlng,
                        map: Map,
                        //title: data.title,
                    });

                    InfoWindow.setContent("<div style = 'width:200px;min-height:40px'>" + data.description + "</div>");
                    InfoWindow.open(Map, marker);

                    //Plotting the Marker on the Map.
                    Latlngbounds.extend(marker.position);

                    //Adjusting the Map for best display.
                    Map.setCenter(Latlngbounds.getCenter());
                    Map.fitBounds(Latlngbounds);
                    Map.setZoom(1)
                }
                //------------------------- -------------------
            }

        }).finally(() => {
            
        })
    }

    var ShowDialogImage = function (src) {
        var imageModal = angular.element( document.querySelector( '#imageModal' ) );
        var fullImage = angular.element( document.querySelector( '#fullImage' ) );
        console.log(fullImage);
        console.log(src);
        imageModal.css({display:"block"});
        fullImage.attr('src', src);
    }

    return {
        GetListVehicle : GetListVehicle,
        GetListTeam: GetListTeam,
        GetListSkill: GetListSkill,
        ShowOrderDetail: ShowOrderDetail
    }
});
