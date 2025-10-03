import React from 'react';
import {
    Dimensions,
    View,
    Image,
} from 'react-native';

export default class OHCheckBox extends React.PureComponent {

    static defaultProps = {
        color: '',
        size: 26,
        checked: false
    };

    constructor(props) {
        super(props)
    }

    render() {
        let img = require('../image/home/ic_checkbox_2.png');
        if(this.props.checked){
            img = require('../image/home/ic_checkbox_1.png');
        }
        return (
            <Image style={{ width: this.props.size, height: this.props.size, tintColor: this.props.color }} source={img} />
        );
    }
}