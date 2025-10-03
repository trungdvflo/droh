const express = require('express');
const GroupCtrl = require('./ctrl');
const Router = express.Router();


Router
    .post('/group', GroupCtrl.CreateGroup)
    .get('/groups', GroupCtrl.GetList)
    .put('/in_group/:id', GroupCtrl.AddUserGroup)
    .get('/in_groups/:id', GroupCtrl.UserInGroup)
    .delete('/group/:id', GroupCtrl.DeleteGroup)
    .delete('/in_group/:groupId/:userId',GroupCtrl.DeleteUserInGroup)
    .get('/group/phones/:groupId',GroupCtrl.GetUserPhones)

module.exports = Router;