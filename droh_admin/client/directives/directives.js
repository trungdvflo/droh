var app = angular.module("myApp");
app.directive("pwCheck", [
  function() {
    return {
      require: "ngModel",
      link: function(scope, elem, attrs, ctrl) {
        var inputPasswordID = attrs.pwCheck;
        elem.add(inputPasswordID).on("keyup", function() {
          scope.$apply(function() {
            var valid = elem.val() === $("#" + inputPasswordID).val();
            ctrl.$setValidity("pwmatch", valid);
          });
        });
      }
    };
  }
]);
app.directive("dateReadonlyCheck", [
  function() {
    return {
      require: "ngModel",
      link: function(scope, elem, attrs, ctrl) {
        elem.on("click", function() {
          scope.$apply(function() {
            var valid = elem.val() != "";
            ctrl.$setValidity("pwmatch", valid);
          });
        });
      }
    };
  }
]);

app.directive("datepickerstartend", function() {
  /*
   * must user two id date_start and date_end
   */
  return {
    restrict: "AE",
    require: "ngModel",
    link: function(scope, element, attrs, ngModelCtrl) {
      var useCurrent = attrs.useCurrent;
      var format = attrs.format;
      var options = {
        format: format || "MM/DD/YYYY"
      };
      if (useCurrent) {
        options.useCurrent = true;
      }
      var picker = element.datetimepicker(options);

      //ngModelCtrl.$setViewValue(picker.getDate());

      //model->view
      ngModelCtrl.$render(function() {
        // console.log("ngModelCtrl.$viewValue@" + ngModelCtrl.$viewValue);
        picker.setDate(ngModelCtrl.$viewValue || "");
      });

      var dateFrom = attrs.dateFrom;
      var dateTo = attrs.dateTo;

      if (dateFrom) {
        scope.dateFrom = dateFrom;
      }
      if (dateTo) {
        scope.dateTo = dateTo;
      }
      //view->model
      picker.on("dp.change", function(e) {
        //alert(e.target.id);
        if (e.target.id == "date_start") {
          if (scope.dateTo) {
            //alert(1);
            //alert(scope.dateTo);
            $("#" + scope.dateTo)
              .data("DateTimePicker")
              .minDate(e.date);
          }
        } else if (e.target.id == "date_end") {
          if (scope.dateFrom) {
            //alert(2);
            //alert(scope.dateFrom);
            $("#" + scope.dateFrom)
              .data("DateTimePicker")
              .maxDate(e.date);
          }
        }

        console.error(moment(e.date).format(format));
        //Apply model
        console.error(ngModelCtrl);
        ngModelCtrl.$setViewValue(moment(e.date).format(format));
        ngModelCtrl.$render();
        // scope.$apply(function () {
        //     // ngModelCtrl.$setViewValue(e.date)
        // })
      });
    }
  };
});

app.directive("page", [
  function() {
    return {
      templateUrl: "../views/layout/paging.html",
      controller: function($scope, commonService) {
        $scope.limit = commonService.perpage;
      }
    };
  }
]);

app.directive("pagination", function() {
  return {
    restrict: "E",
    scope: {
      totalpage: "@",
      link: "@"
    },
    transclude: true,
    templateUrl: "../views/layout/pagination.html"
  };
});

app.filter("range", function() {
  return function(input, total) {
    total = parseInt(total);
    for (var i = 0; i < total; i++) {
      input.push(i);
    }
    return input;
  };
});

app.directive("stringToNumber", function() {
  return {
    require: "ngModel",
    link: function(scope, element, attrs, ngModel) {
      ngModel.$parsers.push(function(value) {
        return "" + value;
      });
      ngModel.$formatters.push(function(value) {
        return parseFloat(value);
      });
    }
  };
});

app.directive("paging", function() {
  return {
    templateUrl: "../views/layout/mypaging.html",
    controller: [
      "$scope",
      "listService",
      "commonService",
      function($scope, listService, commonService) {
        /*
         * $scope.current_page
         * $scope.total_page
         * from controller
         */
        $scope.limit = commonService.perpage;
        $scope.SetPage = function(page) {
          $scope.current_page = page;
          $scope.Search(null, page);
        };
        $scope.goToFirst = function() {
          $scope.current_page = 1;
          $scope.SetPage($scope.current_page);
        };
        $scope.goToLast = function() {
          $scope.current_page = $scope.paging.page.totalpage;
          $scope.SetPage($scope.current_page);
        };
        $scope.goToPrevious = function() {
          if ($scope.current_page > 1) {
            $scope.current_page--;
            $scope.SetPage($scope.current_page);
          }
        };
        $scope.goToNext = function() {
          if ($scope.current_page < $scope.paging.page.totalpage) {
            $scope.current_page++;
            $scope.SetPage($scope.current_page);
          }
        };
        $scope.goToMorePrevious = function() {
          $scope.current_page =
            $scope.current_page - listService.margin * 2 - 1;
          if ($scope.current_page < 1) $scope.current_page = 1;
          $scope.SetPage($scope.current_page);
        };
        $scope.goToMoreNext = function() {
          $scope.current_page =
            $scope.current_page + listService.margin * 2 + 1;
          if ($scope.current_page > $scope.paging.page.totalpage)
            $scope.current_page = $scope.paging.page.totalpage;
          $scope.SetPage($scope.current_page);
        };
      }
    ]
  };
});

/*

    * $scope.current_page
    * $scope.total_page
    * $scope.margin
*/
app.directive("listheader", function() {
  /*
    Search default
    - from time - to time 
    - Status 
    - keyword
    Show custom button set
    $scope.btnCustom = {
        text : "Gữi kết quả", // Text button
        click : function(){ // event custom button click }
    }
    */

  return {
    templateUrl: "../views/layout/listheader.html",
    link: function(scope) {},
    controller: [
      "$scope",
      function($scope) {
        function assignEvent() {
          $(".directive_listheader .date_start")
            .datetimepicker({
              format: "MM/DD/YYYY",
              ignoreReadonly: true
            })
            .on("dp.change", function(e) {
              $(".directive_listheader .date_end")
                .data("DateTimePicker")
                .minDate(e.date);
              $scope.from = $(this).val();
            });
          $(".directive_listheader .date_end")
            .datetimepicker({
              format: "MM/DD/YYYY",
              ignoreReadonly: true,
              useCurrent: false
            })
            .on("dp.change", function(e) {
              $(".directive_listheader .date_start")
                .data("DateTimePicker")
                .maxDate(e.date);
              $scope.to = $(this).val();
            });
        }
        /*
                $scope.printElement = $scope.printElement || angular.noop
                $scope.Export = $scope.Export || angular.noop
                $scope.Search = $scope.Search || angular.noop
                $scope.ChangeSearch = $scope.ChangeSearch || angular.noop
            */
        assignEvent();
      }
    ]
  };
});

app.directive("fileread", [
  function() {
    return {
      scope: {
        opts: "="
      },
      link: function($scope, $elm, $attrs) {
        $elm.on("change", function(changeEvent) {
          var reader = new FileReader();

          reader.onload = function(evt) {
            $scope.$apply(function() {
              var data = evt.target.result;

              var workbook = XLSX.read(data, {
                type: "binary"
              });

              var headerNames = XLSX.utils.sheet_to_json(
                workbook.Sheets[workbook.SheetNames[0]], {
                  header: 1
                }
              )[0];

              var data = XLSX.utils.sheet_to_json(
                workbook.Sheets[workbook.SheetNames[0]]
              );

              var result = {};
              result.columnDefs = [];
              headerNames.forEach(function(h) {
                result.columnDefs.push({
                  field: h
                });
              });

              result.data = data;

              $scope.opts(result);

              $elm.val(null);
            });
          };

          reader.readAsBinaryString(changeEvent.target.files[0]);
        });
      }
    };
  }
]);

app.directive("drohautocomplete", function($rootScope) {
  var directive = {};
  directive.require = "ngModel";
  directive.restrict = "E";
  directive.templateUrl = "../views/layout/autocomplete.html";
  //directive.scope = true;
  /*
        Ext data : {
            name : 'View data',
            key : 'index key'
        }
    */
  directive.scope = {
    data: "=",
    ngModel: "="
  };

  directive.link = function(scope) {
    scope.click = function(item) {
      //alert("item "+ item);
      scope.ngModel = item;
    };

    scope.KeyDown = function(e) {
      if (e.keyCode == 40) {
        /*If the arrow DOWN key is pressed,
                increase the currentFocus variable:*/
      } else if (e.keyCode == 38) {
        /*If the arrow UP key is pressed,
                decrease the currentFocus variable:*/
      } else if (e.keyCode == 13) {
        /*If the ENTER key is pressed, prevent the form from being submitted,*/
        e.preventDefault();
      }
    };
  };

  return directive;
});

app.directive("datepicker", function() {
  return {
    restrict: "A",
    require: "ngModel",
    link: function(scope, element, attrs, ngModelCtrl) {
      // console.log("call datepicker link...");
      var useCurrent = attrs.useCurrent;

      var options = {
        format: "DD/MM/YYYY"
      };

      if (useCurrent) {
        options.useCurrent = true;
      }

      var picker = element.datetimepicker(options);

      element.blur(function() {
        bindModel(element.val());

        function bindModel(text) {
          // console.log("test text ==", text);
          ngModelCtrl.$setViewValue(text);

          ngModelCtrl.$render();

          function SetDate() {
            // console.log("ngModelCtrl.$viewValue@" + ngModelCtrl.$viewValue);
            picker.setDate(ngModelCtrl.$viewValue || "");
          }
          SetDate();
          return text;
        }

        //ngModelCtrl.$parsers.push(bindModel);
      });

      element.change(function() {
        bindModel(element.val());

        function bindModel(text) {
          // console.log("test text ==", text);
          ngModelCtrl.$setViewValue(text);

          ngModelCtrl.$render();

          function SetDate() {
            // console.log("ngModelCtrl.$viewValue@" + ngModelCtrl.$viewValue);
            picker.setDate(ngModelCtrl.$viewValue || "");
          }
          SetDate();
          return text;
        }

        //ngModelCtrl.$parsers.push(bindModel);
      });

      //model->view
      //ngModelCtrl.$render(function () {
      //     console.log('ngModelCtrl.$viewValue@' + ngModelCtrl.$viewValue)
      //     picker.setDate(ngModelCtrl.$viewValue || '')
      //});
    }
  };
});

app.directive("timepicker", function() {
  return {
    restrict: "A",
    require: "ngModel",
    link: function(scope, element, attrs, ngModelCtrl) {
      // console.log("call datepicker link...");
      var useCurrent = attrs.useCurrent;

      var options = {
        format: "HH:MM"
      };

      if (useCurrent) {
        options.useCurrent = true;
      }

      var picker = element.datetimepicker(options);

      element.blur(function() {
        bindModel(element.val());

        function bindModel(text) {
          // console.log("test text ==", text);
          ngModelCtrl.$setViewValue(text);

          ngModelCtrl.$render();

          function SetDate() {
            // console.log("ngModelCtrl.$viewValue@" + ngModelCtrl.$viewValue);
            picker.setDate(ngModelCtrl.$viewValue || "");
          }
          SetDate();
          return text;
        }

        //ngModelCtrl.$parsers.push(bindModel);
      });

      element.change(function() {
        bindModel(element.val());

        function bindModel(text) {
          // console.log("test text ==", text);
          ngModelCtrl.$setViewValue(text);

          ngModelCtrl.$render();

          function SetDate() {
            // console.log("ngModelCtrl.$viewValue@" + ngModelCtrl.$viewValue);
            picker.setDate(ngModelCtrl.$viewValue || "");
          }
          SetDate();
          return text;
        }

        //ngModelCtrl.$parsers.push(bindModel);
      });

      //model->view
      //ngModelCtrl.$render(function () {
      //     console.log('ngModelCtrl.$viewValue@' + ngModelCtrl.$viewValue)
      //     picker.setDate(ngModelCtrl.$viewValue || '')
      //});
    }
  };
});

app.directive("loading", [
  "$http",
  function($http) {
    return {
      restrict: "A",
      link: function(scope, elm, attrs) {
        scope.isLoading = function() {
          return $http.pendingRequests.length > 0;
        };

        scope.$watch(scope.isLoading, function(v) {
          if (v) {
            // console.log('is loading ...')
            elm.show();
          } else {
            // console.log('complete loading ..')
            elm.hide();
          }
        });
        return;
      }
    };
  }
]);

app.directive("inputFormatDate", function() {
  return {
    require: "ngModel",
    link: function(scope, element, attr, ngModelCtrl) {
      function fromUser(text) {
        if (text) {
          var transformedInput = text.replace(/[^0-9][/]/g, "");
          if (text.length > 10) {
            ngModelCtrl.$setViewValue(text.substring(0, 10));
            ngModelCtrl.$render();
            return text.substring(0, 10);
          }

          if (transformedInput !== text) {
            ngModelCtrl.$setViewValue(transformedInput);
            ngModelCtrl.$render();
          }
          return transformedInput;
        }
        return undefined;
      }
      ngModelCtrl.$parsers.push(fromUser);
    }
  };
});

app.directive("inputNumber", function() {
  return {
    require: "ngModel",
    link: function(scope, element, attr, ngModelCtrl) {
      function fromUser(text) {
        if (text) {
          var transformedInput = text.replace(/[^0-9]/g, "");

          if (transformedInput !== text) {
            ngModelCtrl.$setViewValue(transformedInput);
            ngModelCtrl.$render();
          }
          return transformedInput;
        }
        return undefined;
      }
      ngModelCtrl.$parsers.push(fromUser);
    }
  };
});

app.directive("downloadAsExcel", function($compile, $sce, $templateRequest) {
  return {
    restrict: "E",
    scope: {
      template: "@",
      object: "="
    },
    replace: true,
    template: '<a class="xls">Download as Excel</a>',
    link: function(scope, element, attrs) {
      var contentType = "data:application/vnd.ms-excel;base64";
      var htmlS =
        '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" ><head><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>{sheetname}</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body>{table}</body></html>';
      var format = function(s, c) {
        return s.replace(/{(\w+)}/g, function(m, p) {
          return c[p];
        });
      };

      var blobbed = function(data) {
        var blob = new Blob([format(htmlS, data)], {
          type: contentType
        });
        var blobURL = window.URL.createObjectURL(blob);
        if (blobURL) {
          element.attr("href", blobURL);
          element.attr("download", data["name"]);
        }
      };

      scope.$watch(
        "object",
        function(nv, ov) {
          var tUrl = $sce.getTrustedResourceUrl(scope.template);
          $templateRequest(tUrl).then(function(tmpl) {
            var t = $("<div/>").append($compile(tmpl)(scope));
            setTimeout(function() {
              scope.$apply();
              blobbed({
                sheetname: attrs.sheetname,
                name: attrs.xlname,
                table: t.html()
              });
            }, 100);
          });
        },
        true
      );
    }
  };
});

app.directive('focusMe', ['$timeout', '$parse', function ($timeout, $parse) {
  return {
      //scope: true,   // optionally create a child scope
      link: function (scope, element, attrs) {
          var model = $parse(attrs.focusMe);
          scope.$watch(model, function (value) {
              console.log('value=', value);
              if (value === true) {
                  $timeout(function () {
                      element[0].focus();
                  });
              }
          });
          // to address @blesh's comment, set attribute value to 'false'
          // on blur event:
          element.bind('blur', function () {
              console.log('blur');
              scope.$apply(model.assign(scope, false));
          });
      }
  };
}]);

app.directive("fixedFirstColumn", [function () {
	return {
		restrict: "A",
		template: "<div class='table-responsive'><div ng-transclude></div></div>",
		transclude: true,
		link: function ($scope, $element) {
			var interval = setInterval(function () {
				var tr = $element.find("tr");

				angular.forEach(tr, function (i) {
					var columns = angular.element(i).children();

					if (columns.length < 1) {
						// Row with no columns? Ignore it.
						return;
					}

					var column0 = angular.element(columns[0]).children()[0] || columns[0];
					var column1 = columns[1];

					// Calculate heights of each <td>.
					var height0 = (column0).offsetHeight;
					var height1 = column1 ? column1.offsetHeight : 0;

					// Calculate final height.
					var height = Math.max(height0, height1);

					// Set heights of <td> and <tr>.
					columns[0].style.height = height + "px";
					i.style.height = height + "px";

					if (column1) {
						column1.style.height = height + "px";
					}
					
					// If <td> heights have stabilized.
					if (height0 !== 0 && height0 === height1) {
						clearInterval(interval);
					}
				});
			}, 1000);
		}
	};
}]);

app.directive('highlightSidenav', [function() {
  return {
    restrict: 'A',
    link: function(scope, el, attrs) {
            var lists = el.find('ul.inner-drop').parent('li'), // target li which has sub ul.
                a = lists.children('a'),
                listsRest = el.find('ul.nav').children('li'),
                aRest = listsRest.children('a'),
                stopClick = 0;


            a.on('click', function(e) {
                if(e.timeStamp - stopClick > 300) {
                    var self = $(this),
                        selfLi = self.parent('li');
                  lists.not(selfLi).removeClass('open');
                    selfLi.toggleClass('open');
                    stopClick = e.timeStamp;
                }
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
            });

    // slide up nested nav when clicked on aRest
    aRest.on('click', function(e) {
      lists.removeClass('open');
      e.stopPropagation();
      e.stopImmediatePropagation();
    });

    }
  }
}])
// highlight active nav
app.directive('highlightActive', ['$location', '$rootScope',  function($location, $rs) {
  return {
    restrict: 'A',
    link: function(scope, el, attrs) {
      var links = el.find('a'),
        path = function() {return $location.path()},
        highlightActive = function(links, path) {
          var path = '#' + path,
                        tmp = path.split('/');
                    $rs.headTitle = tmp[tmp.length -1];
          angular.forEach(links, function(link) {
            var link = angular.element(link),
              li = link.parent('li'),
              href = link.attr('href');

            if(li.hasClass('active'))
              li.removeClass('active');
            if(path.indexOf(href) == 0)
              li.addClass('active');
          })
        };

      highlightActive(links, $location.path());
      scope.$watch(path, function(newVal, oldVal) {
        if(newVal == oldVal) return;
        highlightActive(links, $location.path());
      })
    }
  }
}])
// custom full page
app.directive("customPage", ["$location",function($location) {
  return {
    restrict: "A",
    link: function(scope, element, attrs) {

      var path = function() {return $location.path()};
      var addBg = function(path) {
        scope.bodyFull = false;
                console.log(path);
        switch(path) {
          case "/404": case "/pages/404" : case "/pages/signin" :
          case "/pages/register" : case "/pages/forget-pass" :
          case "/pages/lock-screen":
            scope.bodyFull = true;
        }

      };
      addBg(path());

      scope.$watch(path, function(newVal, oldVal) {
        if(angular.equals(newVal, oldVal)) return;
        addBg(path());
      });

    }
  }

}]);

app.directive("sparkline", [function() {
  return {
    restrict: "EA",
    link: function(scope, el, attrs) {
      var model = attrs.values || el.text();
      var opts = {};

      if(attrs.opts) angular.extend(opts, angular.fromJson(attrs.opts));
      else {
        angular.extend(opts, attrs);
      }			

      // The following options have to be converted to array from string
      // Type 		Options
      // ====			========
      // Bar 			stackedBarColor
      // Bullet		rangeColors
      // Pie 			sliceColors
      // NOte: when sepcifying multiple colors for above attributes, don't put spaces between them
      // Eg: [#4CAF50,#38B4EE,#eee]  // right
      // 	[#4CAF50, #38B4EE, #eee]	// wrong

      // for bar
      if(attrs.stackedBarColor) {
        opts.stackedBarColor = attrs.stackedBarColor.replace("[", "").replace("]", "").split(",");
      }
      // for bullet
      if(attrs.rangeColors) {
        opts.rangeColors = attrs.rangeColors.replace("[", "").replace("]", "").split(",");
      }
      // for pie
      if(attrs.sliceColors) {
        opts.sliceColors = attrs.sliceColors.replace("[", "").replace("]", "").split(",");
        
      }



      if(angular.isString(model))
        model = JSON.parse("[" + model + "]");

      el.sparkline(model, opts);		

    }
  }
}])

app.directive('printHtml',[function() {
  return {
    restrict : 'A',
    scope: true,
    link : function(scope, element, attributes) {
      let html = "";
      scope.$watch(attributes.printHtml, function(value) {
        console.log(document.getElementById(value).innerHTML);
         
        // html = value;
        // console.log(value);
      });

      element.on('click', function () {
        var popupWin = window.open('', '_blank', 'width=300,height=300');
        popupWin.document.open();
        popupWin.document.write( html );
        popupWin.document.close();
      });
    }

  }
}])

app.directive("ngFileSelect",function(){

  return {
    link: function($scope,el){
      
      el.bind("change", function(e){
      
        $scope.file = (e.srcElement || e.target).files[0];
        $scope.getFile();
      
      })
      
    }
    
  }
})

app.directive('expand', function () {
  function link(scope, element, attrs) {
      scope.$on('onExpandAll', function (event, args) {
          scope.expanded = args.expanded;
      });
  }
  return {
      link: link
  };
});

app.directive("otcScripts", function() {
      var updateScripts = function (element) {
          return function (scripts) {
              element.empty();
              angular.forEach(scripts, function (source, key) {
                  var scriptTag = angular.element(
                      document.createElement("script"));
                  source = "//@ sourceURL=" + key + "\n" + source;
                  scriptTag.text(source)
                  element.append(scriptTag);
              });
          };
      };
   
      return {
          restrict: "EA",
          scope: {
            scripts: "=" 
          },
          link: function(scope,element) {
              scope.$watch("scripts", updateScripts(element));
          }
      };
  });

// app.factory('c3Factory', ['$q', '$timeout', function ($q, $timeout) {
//   var defer = $q.defer();
//   var chart = {};
//   var allCharts = {};
//   var decorateChart = function (chart) { };
//   chart.get = function (id) {
//     var chart;
//     return $timeout(function () {
//       //time out to wait for the chart to be compiled
//     }, 100).then(function () {
//       chart = allCharts[id];
//       return chart;
//     });
//   };

//   chart.getAll = function () {
//     return $timeout(function () {
//       return allCharts;
//     }, 100);
//   };

//   chart.register = function (id, chart) {
//     decorateChart(chart);
//     allCharts[id] = chart;
//   };

//   return chart;
// }]).directive('c3Chart', ['c3Factory', function (c3Factory) {
//   return {
//     restrict: 'EAC',
//     scope: {
//       config: '='
//     },
//     template: '<div></div>',
//     replace: true,
//     link: function (scope, element, attrs) {
//       //available option to show gridlines for chart
//       //assign a type of line if undefined
//       if (!scope.config.type) scope.config.type = 'line';
      
//       //generate c3 chart data
//       var chartData = scope.config;
//       chartData.bindto = '#' + attrs.id;
      
//       //Generating the chart
//       debugger
//       var chart = c3.generate(chartData);
//       debugger
//       c3Factory.register(attrs.id, chart);
//       // bind resize event
//       debugger
//       scope.$on("c3.resize", function (e, data) {
//         debugger
//         chart.resize();
//       });
//     }
//   };
// }]);