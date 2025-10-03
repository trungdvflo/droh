import React from 'react';
import { Linking } from 'react-native';
import PropTypes from 'prop-types';
import AsyncStorage from '@react-native-community/async-storage';
var OHContext = require('../controls/OHContext');
var OHModel = require('../controls/OHModel');

export default class LinkedRouter extends React.Component {
    constructor(props) {
        super(props);

        this.handleOpenURL = this.handleOpenURL.bind(this);
    }

    componentWillMount(){
        // OHModel.registerListenerBroadCast([
        //     {
        //         "broadCastName": "getDeepLink",
        //         "onReceivedBroadCast": this.getDeepLink
        //     },
        // ]);
    }

    getDeepLink(result){
        console.log('result___',result);
        this.props.navigator.push({
            title: "Chi tiết dịch vụ",
            name: 'OHServicesDetails',
            component: require('../screens/Main/Services/OHServicesDetails'),
            passProps: {
                parameters: {
                    id: ""
                }
            },
        });
    }

    componentDidMount() {
        Linking
            .getInitialURL()
            .then(url => this.handleOpenURL({ url }))
            .catch(console.error);

        Linking.addEventListener('url', this.handleOpenURL);
    }

    componentWillUnmount() {
       // Linking.removeEventListener('url', this.handleOpenURL);
    }

    handleOpenURL(event) {
        console.log("LinkedRouter_handle",event.url);
        // if(event.url && event.url !== null){
        //     if (event.url.indexOf(this.props.scheme + '://') === 0) {
        //         AsyncStorage.getItem("USERNAME").then((result) => {
        //             console.log('username___',result);
        //             if(result !== null){
        //                 if(event.url.indexOf('LockScreen') !== -1){
        //                     OHContext.startActivity("OHLockScreenRoot", {});
        //                 }else if(event.url.indexOf('LiXi') !== -1){
        //                     OHContext.startActivity("OHLixiRoot", {});
        //                 }else if(event.url.indexOf('UserInfo') !== -1){
        //                     OHContext.startActivity("OHAccountUserInfoRoot", {});
        //                 }else if(event.url.indexOf('Reminder') !== -1){
        //                     OHContext.startActivity("OHReminderRoot", {});
        //                 }
        //             }
        //         }).done();
        //     }
            
        // }   
        // if (event.url && event.url.indexOf(this.props.scheme + '://') === 0) {
        // }
    }

    render() {
        return this.props.children
    }
}

LinkedRouter.propTypes = {
    scheme: PropTypes.string.isRequired
};