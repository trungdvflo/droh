var acl = require("./acl");
var pathRegexp = require("path-to-regexp");
var moment = require("moment");

function TestAllowAll(request, permissions) {
  var url = request.url;
  var method = request.method;
  for (var i = 0; i < permissions.length; i++) {
    route = permissions[i].route || "";
    _method = permissions[i].method || "";
    _route = pathRegexp(route, []);
    if (
      (route == url && _method == method) ||
      (_route.test(url) && _method == method)
    )
      return permissions;
  }
  permissions.push({
    route: request.url,
    method: request.method
  });
  return permissions;
}

module.exports = {
  item_per_page: 25,
  getQueryParams(data) {
    var page = data.page || 0;
    return {
      search: (data.search || {}),
      limit: this.item_per_page,
      skip: this.item_per_page * page,
      sort: (data.sort || {
        _id: 'asc'
      })
    }
  },
  checkMiddleware(request, response, callback) {
    var url = request.url
    var method = request.method
    var user = request.cookies.user || ''
    user = (user == '') ? {} : {
      id: user
    }
    // Test not check permission
    // console.log(url)
    if (url.indexOf('/paraclinical/pac/image') > -1 || url.indexOf('/paraclinical/pac/pdf') > -1 || url.indexOf('/users/login') > -1)
      return callback(true);

    function callbackFunc(routes) {
      //routes = TestAllowAll(request,routes)
      var route = ''
      var _method = ''
      var _route = ''
      for (var i = 0; i < routes.length; i++) {
        route = routes[i].route || ''
        _method = routes[i].method || ''
        _route = pathRegexp(route, [])
        if ((route == url && (_method == method)) || (_route.test(url) && (_method == method)))
          return callback(routes[i])
      }

      return callback(false);
    }

    if (
      request.session &&
      request.session.user &&
      request.session.user.id &&
      request.session.permissions
    ) {
      if (request.session.user.id.toString() === user.id.toString())
        console.log("same user id");
      callbackFunc(request.session.permissions);
    } else {
      acl.getPermissionItemsByUser(user, request, response, routes => {
        // console.log(" request.session.permissions ",routes);
        // request.session.permissions = routes
        // request.session.user = user
        // Test ALL Permission
        var permission = routes;
        console.log("dif user id");
        // console.log({ permission, routes });
        //callbackFunc(request.session.permissions)
        callbackFunc(permission);
      });
    }
  },
  toJson(obj) {
    return JSON.parse(JSON.stringify(obj));
  },
  toDatetime(datetime) {
    datetime = moment(new Date(datetime));
    return datetime.format("MM/DD/YYYY HH:mm:ss");
  },
  paging: {
    getParams(total, limit) {
      return {
        total: total,
        pages: Math.ceil(total / limit),
        page_size: limit,
        list: []
      };
    }
  }
};