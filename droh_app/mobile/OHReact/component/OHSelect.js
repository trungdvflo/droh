'use strict';

var React = require('react');
var ReactNative = require('react-native');
var OHConfig = require('../controls/OHConfig');
var StyleSheet = require('StyleSheet');

var {
    Alert,
    Image,
    Text,
    Platform,
    TouchableOpacity,
    Animated,
    ToastAndroid,
    LayoutAnimation,
    View,
    Dimensions,
    PropTypes,
    Modal
} = ReactNative;

var OHReactToNative = require('../native/OHReactToNative');
var OHModel = require('../controls/OHModel');
var OHConfig = require('../controls/OHConfig');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

var createReactClass = require('create-react-class');

var OHSelect = createReactClass({

    getDefaultProps: function () {
        return {
            onChangeText: () => { },
            valueSelected: -1,
            textSelected: "",
            list: [],
            isTouch: true
        }
    },

    getInitialState: function () {
        return {
            list: this.props.list,
            valueSelected: this.props.valueSelected,
            valueText: this.props.textSelected
        };
    },

    componentWillReceiveProps: function (newProps) {
        if (newProps.textSelected && (newProps.textSelected != this.state.textSelected)) {
            OHModel.ShowFullLog("OHSelect.js-OHSelect-componentWillUpdateProps-textSelected: " + newProps.textSelected + " --props: " + this.props.textSelected);
            this.setState({
                textSelected: newProps.textSelected
            });
        }
        if (newProps.valueSelected && (newProps.valueSelected != this.state.valueSelected)) {
            OHModel.ShowFullLog("OHSelect.js-OHSelect-componentWillUpdateProps-valueSelected: " + newProps.valueSelected + " --props: " + this.props.valueSelected);
            this.setState({
                valueSelected: newProps.valueSelected
            }, () => {
                this.getTextSelected();
            });
        } else {
            if (newProps.valueSelected == '' || newProps.valueSelected == -1) {
                this.setState({
                    textSelected: "",
                    valueSelected: -1
                });
            }
        }
        if (newProps.list && (newProps.list != this.state.list)) {
            OHModel.ShowFullLog("OHSelect.js-OHSelect-componentWillUpdateProps-list: " + JSON.stringify(newProps.list) + " \n--props: " + JSON.stringify(this.props.list));
            this.setState({
                list: newProps.list
            }, () => {
                this.getTextSelected();
            });
        }
    },

    componentWillMount: function () {
        this.getTextSelected();
    },

    getTextSelected() {
        var flag = false;
        for (const item of this.state.list) {
            if (item.value == this.state.valueSelected) {
                this.setState({
                    valueSelected: item.value,
                    valueText: item.text
                })
                flag = true;
            }
        }
    },

    componentDidMount() {

    },

    getValue() {
        return { value: this.state.valueSelected, text: this.state.valueText };
    },

    onSelected: function (value, text) {
        this.setState({
            valueSelected: value,
            valueText: text
        })
        if (this.props.onSelected)
            this.props.onSelected(value, text);
    },

    onPressView: function () {
        if (this.state.list.length == 0) {
            if (this.props.reload) {
                this.props.reload();
                return;
            }
        }
        if (this.props.isTouch && this.props.navigator) {
            this.props.navigator.push({
                title: this.props.text,
                name: 'OHSelectList',
                component: require('./OHSelectList'),
                passProps: {
                    parameters: {
                        list: this.props.list,
                        valueSelected: this.state.valueSelected,
                        onSelected: this.onSelected
                    }
                },
            });
        }
    },

    render: function () {
        var paddingLeft = (Platform.OS == 'android') ? 3 : 5;
        return (
            <TouchableOpacity onPress={() => this.onPressView()} >
                <View style={styles.containerView}>
                    <View style={styles.viewTitle}>
                        <Text style={styles.textTitle}>
                            {(this.state.valueSelected != -1) ? this.props.text : ""}
                            {
                                (this.props.star && this.state.valueSelected != -1) ? (
                                    <Text style={{ color: OHConfig.colorCancel }}>{' *'}</Text>
                                ) : null
                            }
                        </Text>
                    </View>
                    <View style={[styles.viewValue, { paddingLeft: (this.state.valueSelected != "" && this.state.valueSelected != -1) ? paddingLeft : 0 }]}>
                        <Text style={[styles.textValue, { color: (this.state.valueSelected != -1) ? OHConfig.textColor : OHConfig.secondTextColor }]}>
                            {(this.state.valueSelected != -1) ? this.state.valueText : this.props.text}
                            {
                                (this.props.star && this.state.valueSelected == -1) ? (
                                    <Text style={{ color: OHConfig.colorCancel }}>{' *'}</Text>
                                ) : null
                            }
                        </Text>
                        {
                            (this.props.isTouch) ? (
                                <Image style={{ width: 20, height: 20, tintColor: OHConfig.secondTextColor }} source={require('../image/homepage/ic_next_black.png')} />
                            ) : null
                        }
                    </View>
                </View>
            </TouchableOpacity>
        );
    },
});

var styles = StyleSheet.create({
    containerView: {
        flex: 1,
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        backgroundColor: 'transparent',
        borderBottomWidth: 1,
        borderColor: OHConfig.borderColor,
        padding: 0,
        margin: 0,
        paddingTop: 5,
        paddingBottom: 5,
        marginBottom: 10
    },
    viewTitle: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        marginBottom: (Platform.OS == 'android') ? 5 : 10,
    },
    viewValue: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
    },
    textValue: {
        flex: 1,
        color: 'black',
        fontSize: (Platform.OS == 'android') ? 17 : 16,
        marginLeft: (Platform.OS == 'android') ? 3 : 0,
    },
    textTitle: {
        color: OHConfig.secondTextColor,
        fontSize: (Platform.OS == 'android') ? 15 : 16,
    },
    next: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        resizeMode: 'contain'
    },
});
module.exports = OHSelect;
