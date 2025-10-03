angular
  .module('myApp')
  .controller('PromotionFormCtrl', function(
    $scope,
    $window,
    $http,
    $location,
    $filter,
    commonService,
    $routeParams,
    PromotionCodeService,
    $cookies,
    $mdDialog,
    HealthService,
    $timeout,
    $localStorage
  ) {
    $scope.id = $routeParams.id;
    $scope.sources = [
      {
        name: 'Chọn bệnh viện',
        value: ''
      },
      {
        name: 'Hồng Đức',
        value: 'hong_duc'
      },
      {
        name: 'Ung Bướu',
        value: 'ung_buou'
      },
      {
        name: 'Nhi đồng 2',
        value: 'nhi_dong'
      },
      {
        name: 'Dr Khoa',
        value: 'drkhoa'
      }
    ];

    var PREFIX = commonService.PREFIX_SERVER_URL;
    var API_UPDATE_PROMOTION = PREFIX + '/api/promotion/create',
      API_DETAIL = PREFIX + '/api/promotion/',
      API_UPLOAD_IMG = PREFIX + '/images/create-image',
      API_CHECK_CODE = PREFIX + '/api/promotion/search/',
      APPLY_CODE_FOR_USER = PREFIX + '/api/exchange/admin/apply-promotion',
      API_LIST_GROUP = PREFIX + '/api/user/groups',
      API_GET_URBOX_LIST = PREFIX + '/urbox/droh/list',
      API_GET_IMAGE_BASE64 = PREFIX + '/urbox/droh/get-blob-from-url';
    showLoading();
    function getUrboxList(page = 1, limit = 10, title = null, reward = null) {
      return new Promise((resolve, reject) => {
        let url = `${API_GET_URBOX_LIST}?page=${page}&limit=${limit}`;
        if (title && title !== '') {
          url += `&title=${title}`;
        }
        if (reward && !isNaN(parseInt(reward))) {
          url += `&reward=${reward}`;
        }
        return $http({
          url,
          method: 'GET'
        })
          .then(res => {
            resolve(res);
          })
          .catch(err => {
            reject(err);
          });
      });
    }

    function getUrboxBanner(bannerUrl = '') {
      return new Promise((resolve, reject) => {
        const data = {
          one_health_msg: {
            link: bannerUrl
          }
        };
        return $http({
          url: `${API_GET_IMAGE_BASE64}`,
          method: 'POST',
          data
        })
          .then(res => {
            resolve(res);
          })
          .catch(err => {
            reject(err);
          });
      });
    }

    function getCreatedDate(createdDate) {
      const date = new Date(createdDate);
      if (isNaN(date.getTime())) {
        return '';
      }
      return `${date.getDate()}/${date.getMonth() +
        1}/${date.getFullYear()} ${date.getHours()}:${date.getMinutes()}:${date.getSeconds()}`;
    }

    function getUrboxData(rawData) {
      return (rawData || []).map(item => ({
        _id: item._id,
        title: item.title || '',
        rewards: item.rewards || '0',
        created_time: getCreatedDate(item.created_time),
        price:
          item.urboxInfo && item.urboxInfo.price && !isNaN(parseInt(item.urboxInfo.price))
            ? parseInt(item.urboxInfo.price).toLocaleString()
            : 0,
        image: item.urboxInfo && item.urboxInfo.image ? item.urboxInfo.image : ''
      }));
    }

    //init
    $scope.init = function() {
      $scope.isInit = true;
      $scope.selectedSource = '';
      $scope.headers = {
        oh_token: $localStorage.token
      };
      $scope.limitLoad = 50;

      getData($scope.id);
      $scope.addNewBanner = false;
      $scope.conf = {
        thumbnails: true,
        inline: false,
        bubbles: true,
        imgBubbles: true,
        bgClose: false
      };
      $scope.methodBanner = {};
    };

    $scope.addTarget = function() {
      if ($scope.phone) {
        if ($scope.phone.length < 10 || $scope.phone.length > 11)
          return error('Số điện thoại không được vượt quá 11 ký tự và ít hơn 10 ký tự');
        if (!checkSpecialCharacters($scope.phone))
          return error('Vui lòng không nhập khoảng trống, chữ và kí tự đặc biệt');
        var check = $scope.promotion.targets.filter(function(element) {
          if (element == $scope.phone) return element;
        });
        if (check.length) return error('Số điện thoại đã tồn tại');
        $scope.promotion.targets.push($scope.phone);
        $scope.phone = '';
      }
    };

    $scope.keyUp = function(e) {
      if (e && e.key.toLowerCase() == 'enter') $scope.addTarget();
    };

    $scope.changeServiceType = function(type) {
      console.log('type', type);
      const openUrBoxCond = $scope.isInit === false && type === 'urbox_tet2020';
      if (openUrBoxCond) {
        return $mdDialog
          .show({
            templateUrl: 'client/views/module_promotion/urbox_list_selector.html',
            locals: {
              data: {}
            },
            controller: function(scope, locals, $localStorage, $http) {
              async function setupScopeData(page = 1, inputLimit = 8, title = null, reward = null) {
                scope.pages = [];
                try {
                  const fetchData = await getUrboxList(page, inputLimit, title, reward);
                  if (!fetchData.data || fetchData.data.result != 'true') {
                    throw new Error('Có lỗi xảy ra !');
                  }
                  const listData = fetchData.data.one_health_msg;
                  const { giftList, limit, totalPage, currentPage, totalRecord } = listData;
                  scope.urboxList = getUrboxData([...giftList]);
                  scope.current_page = currentPage;
                  scope.limit = limit;
                  if (currentPage > 0) {
                    for (let i = 0; i < totalPage; i++) {
                      scope.pages.push(i + 1);
                    }
                  }
                  scope.total_page = totalPage;
                  scope.total_record = totalRecord;
                  $scope.$apply();
                } catch (error) {
                  throw new Error(error.message);
                }
              }

              scope.init = async function() {
                scope.urboxList = [];
                scope.pages = [];
                scope.current_page = 1;
                scope.limit = 10;
                scope.selectedRowId = null;
                try {
                  await setupScopeData();
                } catch (error) {
                  console.error('Get urbox failed with error: ', error);
                  alert('Không thể lấy danh sách quà urbox !');
                }
                // console.log('scope', scope)
              };

              scope.SetPage = async function(page) {
                scope.current_page = page;
                try {
                  await setupScopeData(page);
                } catch (error) {
                  throw new Error(error.message);
                }
              };

              scope.PreviousPage = async function() {
                if (scope.current_page > 1) {
                  scope.current_page--;
                  try {
                    await scope.SetPage(scope.current_page);
                  } catch (error) {
                    console.error('Get urbox failed with error: ', error);
                    alert('Không thể lấy danh sách quà urbox !');
                  }
                }
              };

              scope.NextPage = async function() {
                if (scope.current_page < scope.total_page) {
                  scope.current_page++;
                  try {
                    await scope.SetPage(scope.current_page);
                  } catch (error) {
                    console.error('Get urbox failed with error: ', error);
                    alert('Không thể lấy danh sách quà urbox !');
                  }
                }
              };

              scope.selectRow = function(rowId) {
                const targetRecord = scope.urboxList.find(item => item._id === rowId);
                scope.selectedRowId = rowId;
                scope.banner = targetRecord.image;
              };

              scope.searchVoucher = async function() {
                if (scope.searchTitle || scope.searchReward) {
                  try {
                    await setupScopeData(1, 10, scope.searchTitle, scope.searchReward);
                  } catch (error) {
                    console.error('[searchVoucher] error: ', error);
                  }
                }
              };

              scope.cancel = function() {
                $mdDialog.hide();
              };

              scope.confirm = function() {
                $mdDialog.hide({
                  urboxId: scope.selectedRowId,
                  banner: scope.banner
                });
              };
            }
          })
          .then(
            ({ urboxId, banner }) => {
              console.log('[then] urboxId:', {
                urboxId,
                banner
              });
              $scope.urboxId = urboxId;
              if (urboxId) {
                $scope.promotion.urboxId = urboxId;
              }
              // update banner image from urbox image
              if (typeof banner === 'string' && banner !== '') {
                $scope.addNewBanner = true;
                $scope.banner_img = [];
                getUrboxBanner(banner).then(rs => {
                  $scope.$apply(function($scope) {
                    let id = Math.floor(Math.random() * 9999999999) + 1;
                    let imgBase64 = {
                      id: id,
                      url: rs.data,
                      deletable: true
                    };
                    $scope.banner_img.push(imgBase64);
                    $scope.promotion.targetType = 'special';
                  });
                });
              }
            },
            deny => {
              console.log('[deny] data', deny);
            }
          )
          .catch(error => {
            console.log('[catch] error: ', error);
            $scope.urboxId = null;
            $scope.promotion.serviceType = '';
          });
      }
      if (type == 'allService') {
        changeDisablePayment(true, true);
      } else if (type == 'video' || type == 'chat') {
        changeDisablePayment(true);
      } else changeDisablePayment();

      if (type == 'service' || type == 'promo_exam') initServices();
      else delete $scope.promotion.serviceId;
    };

    // $scope.changePackageService = function (type) {
    //     if ($scope.servicePackges)
    //         $scope.sltservice = $scope.servicePackges.filter(function (element) {
    //             return element._id == id
    //         })[0];
    // }

    $scope.changeService = function(id) {
      if ($scope.services)
        $scope.sltservice = $scope.services.filter(function(element) {
          return element._id == id;
        })[0];
    };

    $scope.checkDiscount = function(discount) {
      var check;
      switch ($scope.promotion.discountType) {
        case 'amount': {
          if ($scope.sltservice) {
            if (discount > $scope.sltservice.price) {
              check = 'Khuyến mãi không được lớn hơn ' + $scope.sltservice.price;
              $scope.promotion.discount = 0;
            }
          }
          break;
        }
        case 'percent': {
          if (discount > 100) {
            check = 'Chỉ nhâp giá trị phần trăm từ 1% - 100%';
            $scope.promotion.discount = 0;
          }
          break;
        }
        default: {
          check = null;
          break;
        }
      }
      if (check) return error(check);
    };

    //image
    $scope.AddImageBanner = function(event) {
      setTimeout(function() {
        angular.element('#imgBannerPromotion').trigger('click');
      }, 50);
      // $timeout
    };
    angular.element(document.querySelector('#imgBannerPromotion')).on('change', imgBannerChange);
    $scope.delete = function(img, cb) {
      cb();
    };
    // gallery methods
    $scope.openGallery = function() {
      $scope.methodBanner.open();
    };
    // Similar to above function
    $scope.closeGallery = function() {
      $scope.methodBanner.close();
    };
    $scope.nextImg = function() {
      $scope.methodBanner.next();
    };
    $scope.prevImg = function() {
      $scope.methodBanner.prev();
    };

    //end imgae

    //create & edit
    $scope.save = function() {
      console.log('$scope.promotion', $scope.promotion);

      // if ($scope.promotion._id && ($scope.promotion.used || countUsedCode($scope.promotion.promotionCodes)))
      //     return error('Không thể thay đổi khuyến mãi đã áp dụng')

      return success();
    };

    function countUsedCode(codes) {
      var count = 0;
      codes.forEach(element => {
        if (element && element.isUsed) count++;
      }, this);
      return count;
    }

    //done
    $scope.cancel = function() {
      $location.path('/module-promotion');
      // $window.history.go(-1)
    };
    //popup
    $scope.openCreateCode = function(data) {
      var mdModal = $mdDialog.show({
        templateUrl: 'client/views/module_promotion/_popupPromotionCode.html',
        locals: {
          data: data || null
        },
        controller: function($scope, locals, $localStorage, $http) {
          $scope.init = function() {
            $scope.headers = {
              oh_token: $localStorage.token
            };

            $scope.index = null;
            $scope.promotion = locals.data;
            $scope.promotion.promotionCodes = $scope.promotion.promotionCodes || [];
            $scope.TypePromotionCode = [
              {
                name: 'Tự động',
                value: 'auto'
              },
              {
                name: 'Nhập tay',
                value: 'normal'
              }
            ];

            if ($scope.promotion.options == 'only one') {
              $scope.promotion.type = 'auto';
              $scope.choice = false;
            } else {
              $scope.promotion.type = 'normal';
              $scope.choice = true;
            }

            $scope.choices = [
              {
                name: 'Chữ Cái (A, B, C ....)',
                hasUpperCaseChars: false
              },
              // {
              //     name: "Chữ Thường (a, b, c ....)",
              //     hasLowerCaseChars: false
              // },
              {
                name: 'Số (1, 2, 3 ....)',
                hasNumericChars: false
              }
            ];
          };
          $scope.changeType = function(type) {
            if (type == 'normal') $scope.choice = true;
            else {
              $scope.changeChoices($scope.index);
            }
          };

          $scope.changeChoices = function(index) {
            if (index || index == '0') {
              $scope.choice = true;
              $scope.index = index;
              $scope.choices[0].hasUpperCaseChars = false;
              // $scope.choices[1].hasLowerCaseChars = false;
              $scope.choices[1].hasNumericChars = false;

              switch (index) {
                case 0: {
                  $scope.choices[0].hasUpperCaseChars = true;
                  break;
                }
                // case 1:
                //     {
                //         $scope.choices[1].hasLowerCaseChars = true;
                //         break;
                //     }
                case 1: {
                  $scope.choices[1].hasNumericChars = true;
                  break;
                }
              }
            } else $scope.choice = false;
          };
          $scope.checkCode = function(code) {
            if ((code && code.indexOf(' ') > -1) || code !== removeDiacritics(code)) {
              $scope.checkCodeError = true;
              $('#promotionCode').addClass('error-field');
            } else {
              $scope.checkCodeError = false;
              $('#promotionCode').removeClass('error-field');
            }
          };
          $scope.checkprefix = function(prefix) {
            checkDiacritics(prefix, $scope.isprefix);
          };
          $scope.checksuffix = function(suffix) {
            checkDiacritics(suffix, $scope.issuffix);
          };

          $scope.checkCodeLength = function(length) {
            checkInput(length, $scope.iscodeLength);
          };
          $scope.checkQuantity = function(q) {
            checkInput(q, $scope.isQuantity);
          };

          function checkInput(input, isCheck) {
            if (!checkSpecialCharacters(input)) {
              isCheck = true;
              $('#promotionCode').addClass('error-field');
              return;
            } else {
              isCheck = false;
              $('#promotionCode').removeClass('error-field');
              return;
            }
          }

          function checkDiacritics(text, isCheck) {
            if (text !== removeDiacritics(text)) {
              isCheck = true;
              $('#promotionCode').addClass('error-field');
              return;
            } else {
              isCheck = false;
              $('#promotionCode').removeClass('error-field');
              return;
            }
          }

          $scope.close = function(e) {
            $mdDialog.hide();
          };
          $scope.save = function() {
            if ($scope.promotion.type == 'normal') {
              checkHaveCode($scope.code.toUpperCase());
            } else {
              $scope.promotion.promotionCodes = $scope.promotion.promotionCodes.concat(
                generatePromoCodes(
                  $scope.prefix,
                  $scope.suffix,
                  $scope.codeLength,
                  $scope.quantity,
                  $scope.choices[1].hasNumericChars,
                  false,
                  $scope.choices[0].hasUpperCaseChars
                )
              );
              $scope.close();
            }
          };

          function checkSpecialCharacters(str) {
            var regex = /^\d+$/;
            return regex.test(str);
          }

          function checkHaveCode(code) {
            $http({
              method: 'GET',
              url: API_CHECK_CODE + code,
              headers: $scope.headers
            }).then(
              function(data) {
                if (data && data.data && data.data.one_health_msg.length) {
                  error('Mã khuyến mãi đã tồn tại');
                } else {
                  var check = true;
                  $scope.promotion.promotionCodes.forEach(function(c) {
                    if (c && c.code === $scope.code.toUpperCase()) check = false;
                  }, this);

                  if (check)
                    $scope.promotion.promotionCodes.push({
                      code: $scope.code.toUpperCase(),
                      isUsed: false
                    });

                  $scope.close();
                }
              },
              function(error) {
                console.log('err', error);
                $scope.close();
              }
            );
          }

          function error(error) {
            $mdDialog.show(
              $mdDialog
                .alert()
                .clickOutsideToClose(true)
                .title('Thông báo')
                .textContent(error)
                .ariaLabel('Cảnh báo')
                .ok('Đóng')
            );
          }
          // Usage: generatePromoCodes("OH", "I", 4, 20, true, true, true)
          function generatePromoCodes(
            prefix,
            suffix,
            length,
            quantity,
            hasNumericChars,
            hasLowerCaseChars,
            hasUpperCaseChars
          ) {
            var result = [];
            var charSet = [];
            var codeMap = {};

            if (hasNumericChars) {
              charSet = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
            }

            if (hasLowerCaseChars) {
              charSet = charSet.concat('abcdefghijklmnopqrstuvwxyz'.split(''));
            }

            if (hasUpperCaseChars) {
              charSet = charSet.concat('abcdefghijklmnopqrstuvwxyz'.toUpperCase().split(''));
            }

            var charSetCount = charSet.length;

            for (var i = 0; ; i++) {
              var code = prefix;

              var midCodes = [];
              for (var j = 0; j < length; j++) {
                var c;
                for (var k = 0; ; k++) {
                  c = charSet[Math.floor(Math.random() * charSetCount) + 1];
                  if (c) {
                    break;
                  } else {
                    continue;
                  }
                }
                midCodes.push(c);
              }

              midCodes = midCodes.join('');

              code = prefix + midCodes + suffix;

              // code is duplicated
              if (codeMap[code]) {
                console.log('duplicated');
                continue;
              }

              result.push({
                code: code.toUpperCase(),
                isUsed: false
              });

              codeMap[code] = true;

              if (result.length == quantity) break;
            }

            return result;
          }

          function removeDiacritics(str) {
            var defaultDiacriticsRemovalMap = [
              {
                base: 'A',
                letters:
                  '\u0041\u24B6\uFF21\u00C0\u00C1\u00C2\u1EA6\u1EA4\u1EAA\u1EA8\u00C3\u0100\u0102\u1EB0\u1EAE\u1EB4\u1EB2\u0226\u01E0\u00C4\u01DE\u1EA2\u00C5\u01FA\u01CD\u0200\u0202\u1EA0\u1EAC\u1EB6\u1E00\u0104\u023A\u2C6F'
              },
              {
                base: 'AA',
                letters: '\uA732'
              },
              {
                base: 'AE',
                letters: '\u00C6\u01FC\u01E2'
              },
              {
                base: 'AO',
                letters: '\uA734'
              },
              {
                base: 'AU',
                letters: '\uA736'
              },
              {
                base: 'AV',
                letters: '\uA738\uA73A'
              },
              {
                base: 'AY',
                letters: '\uA73C'
              },
              {
                base: 'B',
                letters: '\u0042\u24B7\uFF22\u1E02\u1E04\u1E06\u0243\u0182\u0181'
              },
              {
                base: 'C',
                letters: '\u0043\u24B8\uFF23\u0106\u0108\u010A\u010C\u00C7\u1E08\u0187\u023B\uA73E'
              },
              {
                base: 'D',
                letters: '\u0044\u24B9\uFF24\u1E0A\u010E\u1E0C\u1E10\u1E12\u1E0E\u0110\u018B\u018A\u0189\uA779'
              },
              {
                base: 'DZ',
                letters: '\u01F1\u01C4'
              },
              {
                base: 'Dz',
                letters: '\u01F2\u01C5'
              },
              {
                base: 'E',
                letters:
                  '\u0045\u24BA\uFF25\u00C8\u00C9\u00CA\u1EC0\u1EBE\u1EC4\u1EC2\u1EBC\u0112\u1E14\u1E16\u0114\u0116\u00CB\u1EBA\u011A\u0204\u0206\u1EB8\u1EC6\u0228\u1E1C\u0118\u1E18\u1E1A\u0190\u018E'
              },
              {
                base: 'F',
                letters: '\u0046\u24BB\uFF26\u1E1E\u0191\uA77B'
              },
              {
                base: 'G',
                letters: '\u0047\u24BC\uFF27\u01F4\u011C\u1E20\u011E\u0120\u01E6\u0122\u01E4\u0193\uA7A0\uA77D\uA77E'
              },
              {
                base: 'H',
                letters: '\u0048\u24BD\uFF28\u0124\u1E22\u1E26\u021E\u1E24\u1E28\u1E2A\u0126\u2C67\u2C75\uA78D'
              },
              {
                base: 'I',
                letters:
                  '\u0049\u24BE\uFF29\u00CC\u00CD\u00CE\u0128\u012A\u012C\u0130\u00CF\u1E2E\u1EC8\u01CF\u0208\u020A\u1ECA\u012E\u1E2C\u0197'
              },
              {
                base: 'J',
                letters: '\u004A\u24BF\uFF2A\u0134\u0248'
              },
              {
                base: 'K',
                letters: '\u004B\u24C0\uFF2B\u1E30\u01E8\u1E32\u0136\u1E34\u0198\u2C69\uA740\uA742\uA744\uA7A2'
              },
              {
                base: 'L',
                letters:
                  '\u004C\u24C1\uFF2C\u013F\u0139\u013D\u1E36\u1E38\u013B\u1E3C\u1E3A\u0141\u023D\u2C62\u2C60\uA748\uA746\uA780'
              },
              {
                base: 'LJ',
                letters: '\u01C7'
              },
              {
                base: 'Lj',
                letters: '\u01C8'
              },
              {
                base: 'M',
                letters: '\u004D\u24C2\uFF2D\u1E3E\u1E40\u1E42\u2C6E\u019C'
              },
              {
                base: 'N',
                letters:
                  '\u004E\u24C3\uFF2E\u01F8\u0143\u00D1\u1E44\u0147\u1E46\u0145\u1E4A\u1E48\u0220\u019D\uA790\uA7A4'
              },
              {
                base: 'NJ',
                letters: '\u01CA'
              },
              {
                base: 'Nj',
                letters: '\u01CB'
              },
              {
                base: 'O',
                letters:
                  '\u004F\u24C4\uFF2F\u00D2\u00D3\u00D4\u1ED2\u1ED0\u1ED6\u1ED4\u00D5\u1E4C\u022C\u1E4E\u014C\u1E50\u1E52\u014E\u022E\u0230\u00D6\u022A\u1ECE\u0150\u01D1\u020C\u020E\u01A0\u1EDC\u1EDA\u1EE0\u1EDE\u1EE2\u1ECC\u1ED8\u01EA\u01EC\u00D8\u01FE\u0186\u019F\uA74A\uA74C'
              },
              {
                base: 'OI',
                letters: '\u01A2'
              },
              {
                base: 'OO',
                letters: '\uA74E'
              },
              {
                base: 'OU',
                letters: '\u0222'
              },
              {
                base: 'OE',
                letters: '\u008C\u0152'
              },
              {
                base: 'oe',
                letters: '\u009C\u0153'
              },
              {
                base: 'P',
                letters: '\u0050\u24C5\uFF30\u1E54\u1E56\u01A4\u2C63\uA750\uA752\uA754'
              },
              {
                base: 'Q',
                letters: '\u0051\u24C6\uFF31\uA756\uA758\u024A'
              },
              {
                base: 'R',
                letters:
                  '\u0052\u24C7\uFF32\u0154\u1E58\u0158\u0210\u0212\u1E5A\u1E5C\u0156\u1E5E\u024C\u2C64\uA75A\uA7A6\uA782'
              },
              {
                base: 'S',
                letters:
                  '\u0053\u24C8\uFF33\u1E9E\u015A\u1E64\u015C\u1E60\u0160\u1E66\u1E62\u1E68\u0218\u015E\u2C7E\uA7A8\uA784'
              },
              {
                base: 'T',
                letters: '\u0054\u24C9\uFF34\u1E6A\u0164\u1E6C\u021A\u0162\u1E70\u1E6E\u0166\u01AC\u01AE\u023E\uA786'
              },
              {
                base: 'TZ',
                letters: '\uA728'
              },
              {
                base: 'U',
                letters:
                  '\u0055\u24CA\uFF35\u00D9\u00DA\u00DB\u0168\u1E78\u016A\u1E7A\u016C\u00DC\u01DB\u01D7\u01D5\u01D9\u1EE6\u016E\u0170\u01D3\u0214\u0216\u01AF\u1EEA\u1EE8\u1EEE\u1EEC\u1EF0\u1EE4\u1E72\u0172\u1E76\u1E74\u0244'
              },
              {
                base: 'V',
                letters: '\u0056\u24CB\uFF36\u1E7C\u1E7E\u01B2\uA75E\u0245'
              },
              {
                base: 'VY',
                letters: '\uA760'
              },
              {
                base: 'W',
                letters: '\u0057\u24CC\uFF37\u1E80\u1E82\u0174\u1E86\u1E84\u1E88\u2C72'
              },
              {
                base: 'X',
                letters: '\u0058\u24CD\uFF38\u1E8A\u1E8C'
              },
              {
                base: 'Y',
                letters: '\u0059\u24CE\uFF39\u1EF2\u00DD\u0176\u1EF8\u0232\u1E8E\u0178\u1EF6\u1EF4\u01B3\u024E\u1EFE'
              },
              {
                base: 'Z',
                letters: '\u005A\u24CF\uFF3A\u0179\u1E90\u017B\u017D\u1E92\u1E94\u01B5\u0224\u2C7F\u2C6B\uA762'
              },
              {
                base: 'a',
                letters:
                  '\u0061\u24D0\uFF41\u1E9A\u00E0\u00E1\u00E2\u1EA7\u1EA5\u1EAB\u1EA9\u00E3\u0101\u0103\u1EB1\u1EAF\u1EB5\u1EB3\u0227\u01E1\u00E4\u01DF\u1EA3\u00E5\u01FB\u01CE\u0201\u0203\u1EA1\u1EAD\u1EB7\u1E01\u0105\u2C65\u0250'
              },
              {
                base: 'aa',
                letters: '\uA733'
              },
              {
                base: 'ae',
                letters: '\u00E6\u01FD\u01E3'
              },
              {
                base: 'ao',
                letters: '\uA735'
              },
              {
                base: 'au',
                letters: '\uA737'
              },
              {
                base: 'av',
                letters: '\uA739\uA73B'
              },
              {
                base: 'ay',
                letters: '\uA73D'
              },
              {
                base: 'b',
                letters: '\u0062\u24D1\uFF42\u1E03\u1E05\u1E07\u0180\u0183\u0253'
              },
              {
                base: 'c',
                letters: '\u0063\u24D2\uFF43\u0107\u0109\u010B\u010D\u00E7\u1E09\u0188\u023C\uA73F\u2184'
              },
              {
                base: 'd',
                letters: '\u0064\u24D3\uFF44\u1E0B\u010F\u1E0D\u1E11\u1E13\u1E0F\u0111\u018C\u0256\u0257\uA77A'
              },
              {
                base: 'dz',
                letters: '\u01F3\u01C6'
              },
              {
                base: 'e',
                letters:
                  '\u0065\u24D4\uFF45\u00E8\u00E9\u00EA\u1EC1\u1EBF\u1EC5\u1EC3\u1EBD\u0113\u1E15\u1E17\u0115\u0117\u00EB\u1EBB\u011B\u0205\u0207\u1EB9\u1EC7\u0229\u1E1D\u0119\u1E19\u1E1B\u0247\u025B\u01DD'
              },
              {
                base: 'f',
                letters: '\u0066\u24D5\uFF46\u1E1F\u0192\uA77C'
              },
              {
                base: 'g',
                letters: '\u0067\u24D6\uFF47\u01F5\u011D\u1E21\u011F\u0121\u01E7\u0123\u01E5\u0260\uA7A1\u1D79\uA77F'
              },
              {
                base: 'h',
                letters: '\u0068\u24D7\uFF48\u0125\u1E23\u1E27\u021F\u1E25\u1E29\u1E2B\u1E96\u0127\u2C68\u2C76\u0265'
              },
              {
                base: 'hv',
                letters: '\u0195'
              },
              {
                base: 'i',
                letters:
                  '\u0069\u24D8\uFF49\u00EC\u00ED\u00EE\u0129\u012B\u012D\u00EF\u1E2F\u1EC9\u01D0\u0209\u020B\u1ECB\u012F\u1E2D\u0268\u0131'
              },
              {
                base: 'j',
                letters: '\u006A\u24D9\uFF4A\u0135\u01F0\u0249'
              },
              {
                base: 'k',
                letters: '\u006B\u24DA\uFF4B\u1E31\u01E9\u1E33\u0137\u1E35\u0199\u2C6A\uA741\uA743\uA745\uA7A3'
              },
              {
                base: 'l',
                letters:
                  '\u006C\u24DB\uFF4C\u0140\u013A\u013E\u1E37\u1E39\u013C\u1E3D\u1E3B\u017F\u0142\u019A\u026B\u2C61\uA749\uA781\uA747'
              },
              {
                base: 'lj',
                letters: '\u01C9'
              },
              {
                base: 'm',
                letters: '\u006D\u24DC\uFF4D\u1E3F\u1E41\u1E43\u0271\u026F'
              },
              {
                base: 'n',
                letters:
                  '\u006E\u24DD\uFF4E\u01F9\u0144\u00F1\u1E45\u0148\u1E47\u0146\u1E4B\u1E49\u019E\u0272\u0149\uA791\uA7A5'
              },
              {
                base: 'nj',
                letters: '\u01CC'
              },
              {
                base: 'o',
                letters:
                  '\u006F\u24DE\uFF4F\u00F2\u00F3\u00F4\u1ED3\u1ED1\u1ED7\u1ED5\u00F5\u1E4D\u022D\u1E4F\u014D\u1E51\u1E53\u014F\u022F\u0231\u00F6\u022B\u1ECF\u0151\u01D2\u020D\u020F\u01A1\u1EDD\u1EDB\u1EE1\u1EDF\u1EE3\u1ECD\u1ED9\u01EB\u01ED\u00F8\u01FF\u0254\uA74B\uA74D\u0275'
              },
              {
                base: 'oi',
                letters: '\u01A3'
              },
              {
                base: 'ou',
                letters: '\u0223'
              },
              {
                base: 'oo',
                letters: '\uA74F'
              },
              {
                base: 'p',
                letters: '\u0070\u24DF\uFF50\u1E55\u1E57\u01A5\u1D7D\uA751\uA753\uA755'
              },
              {
                base: 'q',
                letters: '\u0071\u24E0\uFF51\u024B\uA757\uA759'
              },
              {
                base: 'r',
                letters:
                  '\u0072\u24E1\uFF52\u0155\u1E59\u0159\u0211\u0213\u1E5B\u1E5D\u0157\u1E5F\u024D\u027D\uA75B\uA7A7\uA783'
              },
              {
                base: 's',
                letters:
                  '\u0073\u24E2\uFF53\u00DF\u015B\u1E65\u015D\u1E61\u0161\u1E67\u1E63\u1E69\u0219\u015F\u023F\uA7A9\uA785\u1E9B'
              },
              {
                base: 't',
                letters:
                  '\u0074\u24E3\uFF54\u1E6B\u1E97\u0165\u1E6D\u021B\u0163\u1E71\u1E6F\u0167\u01AD\u0288\u2C66\uA787'
              },
              {
                base: 'tz',
                letters: '\uA729'
              },
              {
                base: 'u',
                letters:
                  '\u0075\u24E4\uFF55\u00F9\u00FA\u00FB\u0169\u1E79\u016B\u1E7B\u016D\u00FC\u01DC\u01D8\u01D6\u01DA\u1EE7\u016F\u0171\u01D4\u0215\u0217\u01B0\u1EEB\u1EE9\u1EEF\u1EED\u1EF1\u1EE5\u1E73\u0173\u1E77\u1E75\u0289'
              },
              {
                base: 'v',
                letters: '\u0076\u24E5\uFF56\u1E7D\u1E7F\u028B\uA75F\u028C'
              },
              {
                base: 'vy',
                letters: '\uA761'
              },
              {
                base: 'w',
                letters: '\u0077\u24E6\uFF57\u1E81\u1E83\u0175\u1E87\u1E85\u1E98\u1E89\u2C73'
              },
              {
                base: 'x',
                letters: '\u0078\u24E7\uFF58\u1E8B\u1E8D'
              },
              {
                base: 'y',
                letters:
                  '\u0079\u24E8\uFF59\u1EF3\u00FD\u0177\u1EF9\u0233\u1E8F\u00FF\u1EF7\u1E99\u1EF5\u01B4\u024F\u1EFF'
              },
              {
                base: 'z',
                letters: '\u007A\u24E9\uFF5A\u017A\u1E91\u017C\u017E\u1E93\u1E95\u01B6\u0225\u0240\u2C6C\uA763'
              }
            ];

            var diacriticsMap = {};
            for (var i = 0; i < defaultDiacriticsRemovalMap.length; i++) {
              var letters = defaultDiacriticsRemovalMap[i].letters;
              for (var j = 0; j < letters.length; j++) {
                diacriticsMap[letters[j]] = defaultDiacriticsRemovalMap[i].base;
              }
            }

            return str
              ? str.replace(/[^\u0000-\u007E]/g, function(a) {
                  return diacriticsMap[a] || a;
                })
              : null;
          }
        }
      });
      mdModal.finally(function() {
        $scope.promotion.count =
          $scope.promotion.promotionCodes.length > 1 ? $scope.promotion.promotionCodes.length : $scope.promotion.count;
      });
    };

    $scope.applyCodeForPhoneNumber = function(item) {
      if ($scope.promotion._id && $scope.promotion.promotionCodes) {
        if ($scope.promotion.count == $scope.promotion.used) {
          return error('Hết số lượng được sử dụng');
        }
        var code = getCodeApply();
        if (code) {
          $http({
            method: 'POST',
            url: APPLY_CODE_FOR_USER,
            data: {
              one_health_msg: {
                code: code.code,
                username: item
              }
            },
            headers: $scope.headers
          }).then(function(success) {
            if (success.data.result == 'true') {
              $location.path('/use-promotion/' + $scope.promotion._id);
            } else return error('Có lỗi xảy ra. Vui lòng lưu lại trang để thực hiện hoặc số điện thoại đã được áp dụng');
          });
        } else return error('Hết số lượng mã được sử dụng');
      }

      //APPLY_CODE_FOR_USER
    };

    function getCodeApply(i = 0) {
      var voucherCode = $scope.promotion.promotionCodeSendVoucher.map(function(element) {
        return element.code;
      });
      var code;
      for (var i = 0; i < $scope.promotion.promotionCodes.length; i++) {
        const element = $scope.promotion.promotionCodes[i];
        if (!element.isUsed && voucherCode.indexOf(element.code) < 0) {
          code = element;
          break;
        }
      }
      return code || null;
    }

    $scope.loadMore = function() {
      $scope.limitLoad = $scope.limitLoad ? $scope.limitLoad + 50 : 50;
    };
    $scope.changeTargetType = function(type) {
      if (type == 'special') initListGroups($scope.headers);
    };
    $scope.changeGroup = function(groupId) {
      $scope.group = groupId;
    };
    $scope.addUserGroup = function() {
      if ($scope.group && $scope.promotion.userGroups.indexOf($scope.group) < 0) {
        $scope.promotion.userGroups.push($scope.group);
      }
    };
    $scope.removeGroup = function(groupId) {
      var index = $scope.promotion.userGroups.indexOf(groupId);
      $scope.promotion.userGroups.splice(index, 1);
    };

    $scope.showUrboxList = function() {
      if ($scope.promotion && $scope.promotion.serviceType === 'urbox_tet2020') {
        return $mdDialog
          .show({
            templateUrl: 'client/views/module_promotion/urbox_list_selector.html',
            locals: {
              data: {}
            },
            controller: function(scope, locals, $localStorage, $http) {
              async function setupScopeData(page = 1, inputLimit = 8, title = null, reward = null) {
                scope.pages = [];
                try {
                  const fetchData = await getUrboxList(page, inputLimit, title, reward);
                  if (!fetchData.data || fetchData.data.result != 'true') {
                    throw new Error('Có lỗi xảy ra !');
                  }
                  const listData = fetchData.data.one_health_msg;
                  const { giftList, limit, totalPage, currentPage, totalRecord } = listData;
                  scope.urboxList = getUrboxData([...giftList]);
                  scope.current_page = currentPage;
                  scope.limit = limit;
                  if (currentPage > 0) {
                    for (let i = 0; i < totalPage; i++) {
                      scope.pages.push(i + 1);
                    }
                  }
                  scope.total_page = totalPage;
                  scope.total_record = totalRecord;
                  $scope.$apply();
                } catch (error) {
                  throw new Error(error.message);
                }
              }

              scope.init = async function() {
                scope.urboxList = [];
                scope.pages = [];
                scope.current_page = 1;
                scope.limit = 10;
                scope.selectedRowId = null;
                try {
                  await setupScopeData();
                } catch (error) {
                  console.error('Get urbox failed with error: ', error);
                  alert('Không thể lấy danh sách quà urbox !');
                }
                // console.log('scope', scope)
              };

              scope.SetPage = async function(page) {
                scope.current_page = page;
                try {
                  await setupScopeData(page);
                } catch (error) {
                  throw new Error(error.message);
                }
              };

              scope.PreviousPage = async function() {
                if (scope.current_page > 1) {
                  scope.current_page--;
                  try {
                    await scope.SetPage(scope.current_page);
                  } catch (error) {
                    console.error('Get urbox failed with error: ', error);
                    alert('Không thể lấy danh sách quà urbox !');
                  }
                }
              };

              scope.NextPage = async function() {
                if (scope.current_page < scope.total_page) {
                  scope.current_page++;
                  try {
                    await scope.SetPage(scope.current_page);
                  } catch (error) {
                    console.error('Get urbox failed with error: ', error);
                    alert('Không thể lấy danh sách quà urbox !');
                  }
                }
              };

              scope.selectRow = function(rowId) {
                const targetRecord = scope.urboxList.find(item => item._id === rowId);
                scope.selectedRowId = rowId;
                scope.banner = targetRecord.image;
              };

              scope.searchVoucher = async function() {
                if (scope.searchTitle || scope.searchReward) {
                  try {
                    await setupScopeData(1, 10, scope.searchTitle, scope.searchReward);
                  } catch (error) {
                    console.error('[searchVoucher] error: ', error);
                  }
                }
              };

              scope.cancel = function() {
                $mdDialog.hide();
              };

              scope.confirm = function() {
                $mdDialog.hide({
                  urboxId: scope.selectedRowId,
                  banner: scope.banner
                });
              };
            }
          })
          .then(
            ({ urboxId, banner }) => {
              console.log('[then] urboxId:', {
                urboxId,
                banner
              });
              $scope.urboxId = urboxId;
              if (urboxId) {
                $scope.promotion.urboxId = urboxId;
              }
              // update banner image from urbox image
              if (typeof banner === 'string' && banner !== '') {
                $scope.addNewBanner = true;
                $scope.banner_img = [];
                getUrboxBanner(banner).then(rs => {
                  $scope.$apply(function($scope) {
                    let id = Math.floor(Math.random() * 9999999999) + 1;
                    let imgBase64 = {
                      id: id,
                      url: rs.data,
                      deletable: true
                    };
                    $scope.banner_img.push(imgBase64);
                    $scope.promotion.targetType = 'special';
                  });
                });
              }
            },
            deny => {
              console.log('[deny] data', deny);
            }
          )
          .catch(error => {
            console.log('[catch] error: ', error);
            const isUpdating = $scope.path === 'Chi tiết';
            $scope.urboxId = isUpdating ? $scope.promotion.urboxId : null;
            $scope.promotion.serviceType = isUpdating ? $scope.promotion.serviceType : '';
          });
      }
    };

    function changeDisablePayment(change = false, forAllService = false) {
      if (forAllService === true) {
        $scope.payments = [
          {
            name: 'Cả hai',
            value: 'all',
            disable: false
          },
          {
            name: 'Trả trước',
            value: 'prepay',
            disable: true
          },
          {
            name: 'Trả sau',
            value: 'postpaid',
            disable: true
          }
        ];
      } else if (change) {
        $scope.payments = [
          {
            name: 'Cả hai',
            value: 'all',
            disable: true
          },
          {
            name: 'Trả trước',
            value: 'prepay',
            disable: false
          },
          {
            name: 'Trả sau',
            value: 'postpaid',
            disable: true
          }
        ];
      } else {
        $scope.payments = [
          {
            name: 'Cả hai',
            value: 'all',
            disable: false
          },
          {
            name: 'Trả trước',
            value: 'prepay',
            disable: false
          },
          {
            name: 'Trả sau',
            value: 'postpaid',
            disable: false
          }
        ];
      }
    }

    function imgBannerChange(evt) {
      if (evt.currentTarget.files[0]) {
        $scope.addNewBanner = true;
        var file = evt.currentTarget.files[0];
        console.log(file);
        var reader = new FileReader();
        $scope.banner_img = [];
        reader.onload = function(evt) {
          console.log('evt', evt);
          try {
            $scope.addNewBanner = true;
            $scope.$apply(function($scope) {
              var id = Math.floor(Math.random() * 9999999999) + 1;
              var imgBase64 = {
                id: id,
                url: evt.target.result,
                deletable: true
              };
              $scope.banner_img.push(imgBase64);
            });
          } catch (ex) {}
        };
        reader.readAsDataURL(file);
      }
    }

    function error(error) {
      $mdDialog.show(
        $mdDialog
          .alert()
          .clickOutsideToClose(true)
          .title('Thông báo')
          .textContent(error)
          .ariaLabel('Cảnh báo')
          .ok('Đóng')
      );
    }

    function checkSpecialCharacters(str) {
      var regex = /^\d+$/;
      return regex.test(str);
    }

    function initServices() {
      HealthService.GetList(
        function(err, data) {
          if (!err && data.data && data.data.one_health_msg)
            $scope.services = angular.copy(data.data.one_health_msg.list);
          if ($scope.promotion._id && $scope.promotion.serviceId) $scope.changeService($scope.promotion.serviceId);
        },
        {
          status: 1,
          show_all: true
        }
      );
    }

    function initServicePackage() {
      HealthService.GetList(
        function(err, data) {
          if (!err && data.data && data.data.one_health_msg)
            $scope.servicePackages = angular.copy(data.data.one_health_msg.list);
          if ($scope.promotion._id && $scope.promotion.servicePackageId)
            $scope.changePackageService($scope.promotion.servicePackageId);
        },
        {
          status: 1,
          categoryType: 'examination'
        }
      );
    }

    function success() {
      var start = $('#promotionStart').val() || null;
      var end = $('#promotionEnd').val() || null;
      if (start && start.length <= 10) $scope.promotion.start = new Date(moment(start, 'MM-DD-YYYY'));
      if (end && end.length <= 10) $scope.promotion.end = new Date(moment(end, 'MM-DD-YYYY'));

      if ($scope.promotion.options !== 'one for all') $scope.promotion.count = null;

      if ($scope.selectedSource && $scope.promotion.serviceType == 'schedule_appointment') {
        $scope.promotion.source = $scope.selectedSource;
      }

      $http({
        method: 'POST',
        url: API_UPDATE_PROMOTION,
        data: {
          one_health_msg: $scope.promotion
        },
        headers: $scope.headers
      }).then(
        function(success) {
          if (success.data.result == 'true') {
            var createId = success.data && success.data.one_health_msg && success.data.one_health_msg._id;
            var editId = $scope.promotion._id;

            if (
              $scope.addNewBanner &&
              $scope.banner_img.length > 0 &&
              $scope.banner_img[0].url &&
              success.data &&
              success.data.one_health_msg &&
              (createId || editId)
            ) {
              $http({
                method: 'POST',
                url: API_UPLOAD_IMG,
                data: {
                  one_health_msg: {
                    image: $scope.banner_img[0].url,
                    imgType: 'promotion',
                    promotionId: createId || editId
                  }
                }
              }).then(function(success) {});
            }

            $location.url('/module-promotion');
          } else {
            error('Mã khuyến mãi trùng với chương trình đang hoạt động khác');
          }
        },
        function(err) {
          console.log('err', err);
          error('Có lỗi xảy ra, vui lòng thử lại');
        }
      );
    }

    function showLoading() {
      $('.processing-modal').show();
    }

    function hideLoading() {
      $('.processing-modal').hide();
    }

    function getData(id) {
      $scope.path = id == 'create' ? 'Tạo mới' : 'Chi tiết';

      $scope.promotion = {
        targets: [],
        userGroups: []
      };
      $scope.options = [
        {
          value: 'one for all',
          name: 'Một mã sử dụng nhiều lần cho một khuyến mãi'
        },
        {
          value: 'only one',
          name: 'Một khuyến mãi có nhiều mã, mỗi mã sử dụng 1 lần'
        }
      ];
      $scope.targetTypes = [
        {
          value: 'all',
          name: 'Tất cả'
        },
        {
          value: 'special',
          name: 'Cá nhân'
        }
      ];
      $scope.serviceTypes = [
        {
          value: 'allService',
          name: 'Tất cả'
        },
        {
          value: 'video_call_schedule',
          name: 'Gọi đặt khám'
        },
        {
          value: 'video',
          name: 'Video call'
        },
        {
          value: 'chat',
          name: 'Chat với bác sĩ'
        },
        {
          value: 'service',
          name: 'Dịch vụ'
        },
        {
          value: 'prescription',
          name: 'Toa thuốc'
        },
        {
          value: 'paraclinical',
          name: 'Cận lâm sàn'
        },
        {
          value: 'appointment',
          name: 'Lịch hẹn'
        },
        {
          value: 'promo_exam',
          name: 'Gói khám'
        },
        {
          value: 'schedule_appointment',
          name: 'Đặt khám bệnh viện'
        },
        {
          value: 'referal',
          name: 'Mã giới thiệu'
        },
        {
          value: 'urbox_tet2020',
          name: 'Urbox Tết'
        },
        {
          value: 'dice_game',
          name: 'Đổi quà lắc xí ngầu'
        },
        {
          value: 'other',
          name: 'Khác'
        }
      ];
      $scope.discountTypes = [
        {
          name: 'Giảm theo số tiền',
          value: 'amount'
        },
        {
          name: 'Giảm theo phần trăm',
          value: 'percent'
        }
      ];
      changeDisablePayment();

      if (id !== 'create') {
        $http({
          method: 'GET',
          url: API_DETAIL + id
        }).then(
          function(success) {
            if (success.data) {
              $scope.promotion = success.data.one_health_msg;
              if ($scope.promotion && $scope.promotion.serviceType === 'urbox_tet2020' && $scope.promotion.used > 0) {
                $scope.disableUrBoxUpdate = true;
              }
              $scope.selectedSource = $scope.promotion.source || '';
              var img = {};
              $scope.banner_img = [];
              if ($scope.promotion.bannerUrl) {
                img = {
                  id: $scope.promotion._id,
                  url: $scope.promotion.bannerUrl,
                  deletable: true
                };
                delete $scope.promotion.bannerUrl;
              }
              if (img.url) $scope.banner_img.push(img);
              $scope.changeServiceType($scope.promotion.serviceType);
              $scope.changeTargetType($scope.promotion.targetType);
              var today = moment()
                .hours(0)
                .minutes(0)
                .second(1);
              if (moment(today) > moment($scope.promotion.end)) {
                $scope.expire = true;
              }

              hideLoading();
              $scope.pages = 20;
            }
            setTimeout(function() {
              $scope.isInit = false;
            });
          },
          function(err) {
            setTimeout(function() {
              $scope.isInit = false;
            });
            console.log('err', err);
          }
        );
      } else {
        hideLoading();
        setTimeout(function() {
          $scope.isInit = false;
        });
      }
    }

    function initListGroups(headers) {
      headers['limit'] = 1000;
      $http({
        method: 'GET',
        url: API_LIST_GROUP,
        headers: headers
      }).then(
        function(success) {
          if (success.data) {
            $scope.groups = success.data.one_health_msg.result;
          }
        },
        function(err) {
          console.log('err', err);
        }
      );
    }
  });
