/**
 * Created by Admin on 5/18/2017.
 */


angular.module("myApp")
    .directive('pwCheck', [function () {
    return {
            require: 'ngModel',
            link: function (scope, elem, attrs, ctrl) {
                var inputPasswordID = attrs.pwCheck;
                elem.add(inputPasswordID).on('keyup', function () {
                    scope.$apply(function () {
                        var valid = elem.val()===$('#'+inputPasswordID).val();
                        ctrl.$setValidity('pwmatch', valid);
                    });
                });
            }
        }
    }])
    .directive('dateReadonlyCheck', [function () {
        return {
            require: 'ngModel',
            link: function (scope, elem, attrs, ctrl) {
                elem.on('click', function () {
                    scope.$apply(function () {
                        var valid = elem.val() !="";
                        ctrl.$setValidity('pwmatch', valid);
                    });
                });
            }
        }
    }])
