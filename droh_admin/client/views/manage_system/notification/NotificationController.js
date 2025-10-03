/**
 * Created by Admin on 5/9/2017.
 */
angular
  .module("myApp")
  .controller("NotificationController", function(
    $localStorage,
    $scope,
    $http,
    commonService,
    $location,
    $cookies,
    $routeParams,
    $mdDialog,
    NotificationService
  ) {
    const URL = commonService.NOTI_URL;
    const URL_GET = commonService.SOCIAL_URL;
    let API_GET_LIST_ADMIN_POST =
      URL_GET + "/api/post/admin_posts/lists/push_notis";
    let API_SEND_NOTI = URL + "/api/notification/send/with-data";

    $scope.updateAppType = "patient";
    $scope.notiSelect = "all";
    $scope.platform = "android";

    var API_LIST_GROUP = commonService.PREFIX_SERVER_URL + "/api/user/groups";
    $scope.headers = {
      oh_token: $localStorage.token,
      limit: 1000
    };

    $scope.changeTypeSendNoti = function(notiSelect) {
      if (notiSelect == "custom") initListGroups($scope.headers);
    };
    $scope.changeGroup = function(groupId) {
      $scope.group = groupId;
    };
    $scope.changeInputPhone = function(phone) {
      $scope.phones = phone;
    };

    $scope.Submit = function(evt) {
      evt.preventDefault();
      if ($scope.mainForm.$valid) {
        var options = {
          to: $scope.notiSelect
        };
        // Change string phones to list phones
        var listPhone = null;
        console.log($scope.notiSelect);
        if ($scope.notiSelect == "custom") {
          listPhone = $scope.phones ? $scope.phones.split(",") : [];
          for (var i = 0; i < listPhone.length; i++) {
            listPhone[i] = listPhone[i].trim();
          }
        }

        $http({
          url: API_SEND_NOTI,
          method: "POST",
          data: {
            one_health_msg: {
              group: $scope.group,
              phones: listPhone,
              title: $scope.title,
              body: $scope.body,
              extra: {
                url: $scope.link
              },
              target: $scope.notiSelect
            }
          },
          headers: $scope.headers
        }).then(function(success) {
          console.log(success);
        });

        // Call Service Notification
        // NotificationService.SendNotificationByListPhone($scope.group, listPhone, $scope.title, $scope.body, $scope.link, function (err, result) {
        //     $mdDialog.hide()
        //     if (err || !result.data || !result.data.result || result.data.result == "false") {
        //         $mdDialog.show($mdDialog.alert()
        //             .clickOutsideToClose(true)
        //             .title('Thông báo')
        //             .textContent('Xảy ra lỗi cập nhật dữ liệu.')
        //             .ariaLabel('Cảnh báo')
        //             .ok('Đóng'))
        //         if (err) {
        //             console.log(err)
        //         }
        //         return;
        //     }

        //     $mdDialog.show($mdDialog.alert()
        //         .clickOutsideToClose(true)
        //         .title('Thông báo')
        //         .textContent('Gữi thông báo thành công')
        //         .ariaLabel('Cảnh báo')
        //         .ok('Đóng'))

        //     // Reset data
        //     $scope.title = "";
        //     $scope.body = ""
        //     $scope.phones = ""
        //     $scope.link = "";
        //     $scope.mainForm.$setPristine()
        // }, options)
      }
    };
    //Send Update App Action
    $scope.SendNotiUpdateApp = function() {
      var options = {
        platform: $scope.platform
      };
      NotificationService.SendNotificationUpdateApp(
        $scope.updateAppType,
        function(err, result) {
          if (
            err ||
            !result.data ||
            !result.data.result ||
            result.data.result == "false"
          ) {
            $mdDialog.show(
              $mdDialog
                .alert()
                .clickOutsideToClose(true)
                .title("Thông báo")
                .textContent("Xảy ra lỗi cập nhật dữ liệu.")
                .ariaLabel("Cảnh báo")
                .ok("Đóng")
            );
            if (err) {
              console.log(err);
            }
            return;
          }

          $mdDialog.show(
            $mdDialog
              .alert()
              .clickOutsideToClose(true)
              .title("Thông báo")
              .textContent("Gữi thông báo thành công")
              .ariaLabel("Cảnh báo")
              .ok("Đóng")
          );

          // Reset data
          $scope.title = "";
          $scope.body = "";
          $scope.phones = "";
          $scope.mainForm.$setPristine();
        },
        options
      );
    };

    function openModal() {
      $mdDialog.show({
        templateUrl: "client/views/manage_system/notification/_pupwait.html"
      });
    }

    //Auto notification

    $scope.init = function() {
      $scope.headers = {
        oh_token: $localStorage.token,
        "content-type": "application/json"
      };
      var API_LIST = URL_GET + "/api/schedule/list";
      $http({
        method: "GET",
        url: API_LIST,
        headers: $scope.headers
      }).then(function(result) {
        console.log(result);
        $scope.schedules =
          (result && result.data && result.data.one_health_msg) || [];
      });
    };

    $scope.edit = function(data) {
      $scope.open(data);
    };

    $scope.delete = function(data) {
      $http({
        url: URL_GET + "/api/schedule/delete/" + data._id.toString(),
        method: "PUT",
        data: {
          one_health_msg: {}
        },
        headers: $scope.headers
      }).then(function(success) {
        $scope.init();
      });
    };

    $scope.open = function(data) {
      var mdModal = $mdDialog.show({
        templateUrl: "client/views/manage_system/notification/_puAutoNoti.html",
        locals: {
          data: data || null
        },
        controller: function(
          $scope,
          locals,
          $localStorage,
          $http,
          commonService
        ) {
          var API_LIST_GROUP =
            commonService.PREFIX_SERVER_URL + "/api/user/groups";
          $scope.init = function() {
            $scope.headers = {
              oh_token: $localStorage.token,
              "content-type": "application/json"
            };
            $scope.today = new Date();
            console.log("locals", locals, $localStorage.token);

            $scope.schedule = locals.data || {
              option: "schedule",
              target: "all",
              hour: 1,
              minute: 0,
              extra: {},
              action: "info",
              type: 1,
              phones: [""]
            };
            // $scope.schedule.date = $scope.schedule.date ? moment($scope.schedule.date).format('MM/DD/YYYY') : '';

            $scope.sendLists = [
              {
                name: "Tất cả",
                value: "all"
              },
              {
                name: "Bác sĩ",
                value: "doctor"
              },
              {
                name: "Bệnh nhân",
                value: "patient"
              },
              {
                name: "Tuỳ chọn",
                value: "custom"
              }
            ];

            $scope.items = [
              {
                name: "Hẹn giờ",
                value: "schedule"
              },
              {
                name: "Sinh nhật",
                value: "birthday"
              }
            ];
            $scope.times = getTime();
            if ($scope.schedule.target == "custom")
              initListGroups($scope.headers);
            if ($scope.schedule.group)
              $scope.changeGroup($scope.schedule.group);
          };

          $scope.close = function(e) {
            $mdDialog.hide();
          };
          $scope.changeTypeSendNoti = function(notiSelect) {
            $scope.schedule.phones = [""];
            if (notiSelect == "custom") initListGroups($scope.headers);
          };
          $scope.changeGroup = function(groupId) {
            $scope.schedule.group = groupId;
          };

          //private func
          function initListGroups(headers, page) {
            $http({
              method: "GET",
              url: API_LIST_GROUP,
              headers: headers
            }).then(
              function(success) {
                console.log("suc", success);
                if (success.data) {
                  $scope.groups = success.data.one_health_msg.result;
                }
              },
              function(err) {
                console.log("err", err);
              }
            );
          }

          $scope.save = function() {
            $scope.schedule.date =
              moment($("#scheduleDate").val())
                .hour(23)
                .minute(59)
                .second(59) || $scope.schedule.date;

            if ($scope.schedule.group) {
              var API_GET_PHONE_FROM_LIST_GROUP =
                commonService.PREFIX_SERVER_URL +
                "/api/user/group/phones/" +
                $scope.schedule.group;

              $http({
                method: "GET",
                url: API_GET_PHONE_FROM_LIST_GROUP,
                headers: {
                  oh_token: $localStorage.token
                }
              }).then(
                function(success) {
                  if (success.data && success.data.one_health_msg) {
                    $scope.schedule.phones = $scope.schedule.phones.concat(
                      success.data.one_health_msg
                    );
                    newFunction($http, $scope.headers, $scope.schedule);
                  } else newFunction($http, $scope.headers, $scope.schedule);
                },
                function(err) {
                  newFunction($http, $scope.headers, $scope.schedule);
                }
              );
            } else newFunction($http, $scope.headers, $scope.schedule);
          };

          $scope.addPhone = function() {
            $scope.schedule.phones.push("");
            console.log("??", $scope.schedule.phones);
          };

          //Private func

          function newFunction($http, headers, schedule) {
            $http({
              method: "PATCH",
              url: URL_GET + "/api/schedule/update",
              headers: headers,
              data: {
                one_health_msg: schedule
              }
            }).then(
              function(success) {
                console.log("suc", success);
                $scope.close();
              },
              function(err) {
                console.log("err", err);
                error("Có lỗi xảy ra, vui lòng thử lại");
              }
            );
          }

          function error(error) {
            $mdDialog.show(
              $mdDialog
                .alert()
                .clickOutsideToClose(true)
                .title("Thông báo")
                .textContent(error)
                .ariaLabel("Cảnh báo")
                .ok("Đóng")
            );
          }

          function getTime() {
            var i = 0,
              times = {
                hours: [],
                minutes: []
              };

            while (i < 60) {
              if (i % 5 == 0) times.minutes.push(i);
              if (0 < i && i < 25) times.hours.push(i);
              i++;
            }
            return times;
          }
        }
      });

      mdModal.finally(function() {
        $scope.init();
      });
    };

    //social push noti

    $scope.initSocial = function() {
      $scope.headers = {
        oh_token: $localStorage.token,
        limit: 20,
        page: 1
      };

      initDataSocial($scope.headers);
    };

    $scope.SetPage = function(page) {
      $scope.current_page = page;
      initDataSocial($scope.headers, page);
    };

    $scope.PreviousPage = function() {
      if ($scope.current_page > 1) {
        $scope.current_page--;
        $scope.SetPage($scope.current_page);
      }
    };

    $scope.NextPage = function() {
      if ($scope.current_page < $scope.total_page) {
        $scope.current_page++;
        $scope.SetPage($scope.current_page);
      }
    };

    function initDataSocial(headers, page) {
      $scope.pages = [];

      if (page) headers["page"] = page;
      $http({
        method: "GET",
        url: API_GET_LIST_ADMIN_POST,
        headers: headers
      }).then(function(data) {
        console.log("list admin social", data);
        if (data && data.data && data.data.one_health_msg) {
          $scope.listPosts = data.data.one_health_msg.results;

          var page = Math.ceil(data.data.one_health_msg.totals / 20);
          var i = 1;
          while (i <= page) {
            $scope.pages.push(i);
            i++;
          }
          $scope.total_page = $scope.pages.length;
        }
      });
    }

    $scope.showName = function(item) {
      var name = item.creator.last_name + " " + item.creator.first_name;
      return name;
    };

    $scope.sendNotiSocial = function(item) {
      var mdModal = $mdDialog.show({
        templateUrl: "client/views/manage_system/notification/_puAutoNoti.html",
        locals: {
          data: item || null
        },
        controller: function($scope, locals, $localStorage, $http) {
          $scope.init = function() {
            $scope.headers = {
              oh_token: $localStorage.token,
              "content-type": "application/json"
            };
            $scope.today = new Date();
            console.log("locals", locals, $localStorage.token);
            $scope.notLink = true;

            $scope.schedule = {
              option: "schedule",
              target: "all",
              hour: 1,
              minute: 0,
              extra: {
                postId: locals.data._id,
                urlAvatar:
                  (locals.data.creator.avatar &&
                    locals.data.creator.avatar.url) ||
                  ""
              },
              action: "post",
              type: 100,
              content: locals.data.content,
              phones: [""]
            };

            // $scope.schedule.date = $scope.schedule.date ? moment($scope.schedule.date).format('MM/DD/YYYY') : '';

            $scope.sendLists = [
              {
                name: "Tất cả",
                value: "all"
              },
              {
                name: "Bác sĩ",
                value: "doctor"
              },
              {
                name: "Bệnh nhân",
                value: "patient"
              },
              {
                name: "Tuỳ chọn",
                value: "custom"
              }
            ];

            $scope.items = [
              {
                name: "Hẹn giờ",
                value: "schedule"
              }
            ];
            $scope.schedule.option = "schedule";

            $scope.times = getTime();
          };

          $scope.close = function(e) {
            $mdDialog.hide();
          };

          $scope.save = function() {
            $scope.schedule.date =
              moment($("#scheduleDate").val())
                .hour(23)
                .minute(59)
                .second(59) || $scope.schedule.date;

            console.log(
              "token here",
              $scope.schedule.date,
              $localStorage.token
            );
            $http({
              method: "PATCH",
              url: URL_GET + "/api/schedule/update",
              headers: $scope.headers,
              data: {
                one_health_msg: $scope.schedule
              }
            }).then(
              function(success) {
                console.log("suc", success);
                $scope.close();
              },
              function(err) {
                console.log("err", err);
                error("Có lỗi xảy ra, vui lòng thử lại");
              }
            );
          };

          $scope.addPhone = function() {
            $scope.schedule.phones.push("");
            console.log("??", $scope.schedule.phones);
          };

          //Private func

          function error(error) {
            $mdDialog.show(
              $mdDialog
                .alert()
                .clickOutsideToClose(true)
                .title("Thông báo")
                .textContent(error)
                .ariaLabel("Cảnh báo")
                .ok("Đóng")
            );
          }

          function getTime() {
            var i = 0,
              times = {
                hours: [],
                minutes: []
              };

            while (i < 60) {
              if (i % 5 == 0) times.minutes.push(i);
              if (0 < i && i < 25) times.hours.push(i);
              i++;
            }
            return times;
          }
        }
      });

      mdModal.finally(function() {
        $scope.init();
      });
    };

    //private func
    function initListGroups(headers, page) {
      $http({
        method: "GET",
        url: API_LIST_GROUP,
        headers: headers
      }).then(
        function(success) {
          console.log("suc", success);
          if (success.data) {
            $scope.groups = success.data.one_health_msg.result;
          }
        },
        function(err) {
          console.log("err", err);
        }
      );
    }
  });
