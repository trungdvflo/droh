import React from 'react';
import {
    StyleSheet,
    Text,
    View,
    Image,
    Dimensions,
    ImageBackground
} from 'react-native';

import { Spinner } from 'native-base';
import Placeholder from 'rn-placeholder';
import {
    BallIndicator,
    BarIndicator,
    DotIndicator,
    MaterialIndicator,
    PacmanIndicator,
    PulseIndicator,
    SkypeIndicator,
    UIActivityIndicator,
    WaveIndicator
} from 'react-native-indicators';
import ProgressCircle from './IndicatorsMaterial/ProgressCircle';

var OHConfig = require('../controls/OHConfig');
var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

export default class OHLoading extends React.Component {

    constructor(props) {
        super(props);

    }

    componentWillMount() {

    }

    componentDidMount() {

    }

    // Placeholder Social Network
    renderItemSocialNetwork() {
        return (
            <View style={{ backgroundColor: 'white', marginTop: 10, paddingHorizontal: 10 }}>
                <View style={{ marginVertical: 20 }}>
                    <Placeholder.ImageContent
                        animate="fade"
                        size={40}
                        hasRadius={true}
                        lineNumber={2}
                        lineSpacing={10}
                        textSize={10}
                        color={OHConfig.backgroundColor}
                        firstLineWidth="50%"
                        lastLineWidth="30%"
                    />
                </View>
                <View style={{ marginBottom: 70 }}>
                    <Placeholder.Paragraph
                        animate="fade"
                        lineNumber={3}
                        lineSpacing={10}
                        textSize={10}
                        color={OHConfig.backgroundColor}
                        firstLineWidth="80%"
                        lastLineWidth="60%"
                    />
                </View>
            </View>
        );
    }

    renderListSocialNetwork(number) {
        var view = [];
        for (let i = 0; i < number; i++) {
            view.push(this.renderItemSocialNetwork());
        }
        return view;
    }

    // Placeholder Question
    renderItemQuestion() {
        return (
            <View style={{ backgroundColor: 'white', marginTop: 10, paddingHorizontal: 10 }}>
                <View style={{ marginTop: 20 }}>
                    <Placeholder.Paragraph
                        animate="fade"
                        lineNumber={3}
                        lineSpacing={10}
                        textSize={10}
                        color={OHConfig.backgroundColor}
                        firstLineWidth="100%"
                        lastLineWidth="60%"
                    />
                </View>
                <View style={{ borderWidth: 1, borderColor: OHConfig.backgroundColor, borderRadius: 10, padding: 20, marginTop: 20, marginBottom: 40 }}>
                    <View style={{ marginBottom: 20 }}>
                        <Placeholder.ImageContent
                            animate="fade"
                            size={40}
                            hasRadius={true}
                            lineNumber={2}
                            lineSpacing={10}
                            textSize={10}
                            color={OHConfig.backgroundColor}
                            firstLineWidth="50%"
                            lastLineWidth="30%"
                        />
                    </View>
                    <Placeholder.Paragraph
                        animate="fade"
                        lineNumber={2}
                        lineSpacing={10}
                        textSize={10}
                        color={OHConfig.backgroundColor}
                        firstLineWidth="100%"
                        lastLineWidth="60%"
                    />
                </View>
            </View>
        );
    }

    renderListQuestion(number) {
        var view = [];
        for (let i = 0; i < number; i++) {
            view.push(this.renderItemQuestion());
        }
        return view;
    }

    // Placeholder Service
    renderItemService() {
        return (
            <View style={{ backgroundColor: 'white', padding: 10, borderBottomWidth: 1, borderColor: OHConfig.backgroundColor }}>
                <Placeholder.ImageContent
                    animate="fade"
                    size={80}
                    lineNumber={3}
                    lineSpacing={16}
                    textSize={12}
                    color={OHConfig.backgroundColor}
                    firstLineWidth="90%"
                    width="40%"
                    lastLineWidth="60%"
                />
            </View>
        );
    }

    renderListService(number) {
        var view = [];
        for (let i = 0; i < number; i++) {
            view.push(this.renderItemService());
        }
        return view;
    }

    // Placeholder Noti
    renderItemNoti() {
        return (
            <View style={{ backgroundColor: 'white', paddingVertical: 20, paddingHorizontal: 10, borderBottomWidth: 1, borderColor: OHConfig.backgroundColor }}>
                <Placeholder.ImageContent
                    animate="fade"
                    size={50}
                    hasRadius={true}
                    lineNumber={3}
                    lineSpacing={14}
                    textSize={10}
                    color={OHConfig.backgroundColor}
                    firstLineWidth="90%"
                    width="90%"
                    lastLineWidth="40%"
                />
            </View>
        );
    }

    renderItemtNumericalOrder() {
        return (
            <View style={{ backgroundColor: 'white', paddingVertical: 20, paddingHorizontal: 10, borderBottomWidth: 1, borderColor: OHConfig.backgroundColor }}>
                <Placeholder.Paragraph
                    animate="fade"
                    hasRadius={true}
                    lineNumber={4}
                    lineSpacing={14}
                    textSize={10}
                    color={OHConfig.backgroundColor}
                    firstLineWidth="100%"
                    width="100%"
                    lastLineWidth="40%"
                />
            </View>
        );
    }

    renderListNoti(number) {
        var view = [];
        for (let i = 0; i < number; i++) {
            view.push(this.renderItemNoti());
        }
        return view;
    }

    renderListNumericalOrder(number) {
        var view = [];
        for (let i = 0; i < number; i++) {
            view.push(this.renderItemtNumericalOrder());
        }
        return view;
    }

    // Render main
    render() {
        let ws = this.props.width ? this.props.width : widthScreen;
        let spinnerSize = this.props.size ? this.props.size : 'large';

        if (this.props && this.props.type && this.props.type == 1) { // this.ohView.showProgressBar();
            return (
                <ImageBackground style={{ width: 50, height: 50 }} source={require('../image/home/ic_oh_round.png')}>
                    <ProgressCircle size={50} value={75} color={"white"} />
                </ImageBackground>
            );
        } else if (this.props && this.props.type && this.props.type == 2 && this.props.text) { // Spinner + text + image
            return (
                <View style={{ width: ws, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }} >
                    <Image style={{ marginTop: 20, width: 100, height: 100 }} source={require('../image/loading/icon_hourglass.png')} />
                    <Spinner color={OHConfig.OHColor} />
                    <Text style={{ fontSize: 18 }}>{this.props.text}</Text>
                </View>
            );
        } else if (this.props && this.props.type && this.props.type == 3 && this.props.text) { // Spinner + text
            return (
                <View style={{ width: ws, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }} >
                    <Spinner color={OHConfig.OHColor} />
                    <Text style={{ fontSize: 16 }}>{this.props.text}</Text>
                </View>
            );
        } else if (this.props && this.props.type && this.props.type == 4 && this.props.number) { // Placeholder Social Network
            return (
                <View style={{ width: ws }} >
                    {this.renderListSocialNetwork(this.props.number)}
                </View>
            );
        } else if (this.props && this.props.type && this.props.type == 5 && this.props.number) { // Placeholder Question
            return (
                <View style={{ width: ws }} >
                    {this.renderListQuestion(this.props.number)}
                </View>
            );
        } else if (this.props && this.props.type && this.props.type == 6 && this.props.number) { // Placeholder Service
            return (
                <View style={{ width: ws }} >
                    {this.renderListService(this.props.number)}
                </View>
            );
        } else if (this.props && this.props.type && this.props.type == 7 && this.props.number) { // Placeholder Noti
            return (
                <View style={{ width: ws }} >
                    {this.renderListNoti(this.props.number)}
                </View>
            );
        } else if (this.props && this.props.type && this.props.type == 8 && this.props.number) { // Placeholder Noti
            return (
                <View style={{ width: ws }} >
                    {this.renderListNumericalOrder(this.props.number)}
                </View>
            );
        } else { // Spinner
            return (
                <View style={{ width: ws, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <Spinner color={OHConfig.OHColor} size={spinnerSize} />
                </View>
            );
        }
    }
}
