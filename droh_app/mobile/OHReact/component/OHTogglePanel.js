import React, { PureComponent } from 'react';
import {
    StyleSheet,
    Text,
    View,
    Image,
    TouchableOpacity,
    Animated
} from 'react-native';

var OHConfig = require('../controls/OHConfig');

export default class Panel extends PureComponent {
    constructor(props) {
        super(props);

        this.icons = {
            'up': require('../image/home/ic_up.png'),
            'down': require('../image/home/ic_down.png')
        };

        this.state = {
            title: props.title,
            expanded: false,
            animation: new Animated.Value(45)
        };
    }

    componentDidMount() {
        if (this.props.expanded) {
            setTimeout(() => {
                if (this.state.minHeight && this.state.maxHeight) {
                    this.toggle();
                }
            }, 1000);
        }
    }

    toggle() {
        let initialValue = this.state.expanded ? this.state.maxHeight + this.state.minHeight : this.state.minHeight,
            finalValue = this.state.expanded ? this.state.minHeight : this.state.maxHeight + this.state.minHeight;

        this.setState({
            expanded: !this.state.expanded
        });

        this.state.animation.setValue(initialValue);
        Animated.spring(this.state.animation, { toValue: finalValue }).start();
    }

    _setMaxHeight(event) {
        this.setState({
            maxHeight: event.nativeEvent.layout.height
        });
    }

    _setMinHeight(event) {
        this.setState({
            minHeight: event.nativeEvent.layout.height
        });
    }

    render() {
        let icon = this.icons['down'];

        if (this.state.expanded) {
            icon = this.icons['up'];
        }

        return (
            <Animated.View style={[styles.container, { height: this.state.animation }]}>
                <View style={styles.titleContainer} onLayout={this._setMinHeight.bind(this)}>
                    <Text style={styles.title}>{this.state.title}</Text>
                    <TouchableOpacity style={styles.button} onPress={this.toggle.bind(this)}>
                        <Image style={styles.buttonImage} source={icon}></Image>
                    </TouchableOpacity>
                </View>
                <View style={styles.body} onLayout={this._setMaxHeight.bind(this)}>
                    {this.props.children}
                </View>
            </Animated.View>
        );
    }
}

var styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        overflow: 'hidden'
    },
    titleContainer: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        backgroundColor: OHConfig.backgroundColor,
        flexDirection: 'row',
        alignItems: 'center'
    },
    title: {
        flex: 1,
        color: OHConfig.secondTextColor,
        fontSize: 14
    },
    button: {

    },
    buttonImage: {
        width: 30,
        height: 30,
        tintColor: OHConfig.secondTextColor
    },
    body: {

    }
});