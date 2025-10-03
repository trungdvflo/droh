import React from 'react';
import {
    AppRegistry,
    StyleSheet,
    Dimensions,
    View,
    TouchableOpacity,
    Image,
    Text as TextRN
} from 'react-native';

import { Label } from 'native-base';

import { Circle, Path, Defs, LinearGradient, Stop, Text } from 'react-native-svg';
import { AreaChart, BarChart, LineChart, PieChart, Grid, YAxis } from 'react-native-svg-charts';
import * as shape from 'd3-shape';

var OHView = require('../../component/OHView');
var OHConfig = require('../../controls/OHConfig');
var OHContext = require('../../controls/OHContext');
var OHNavigation = require('../../controls/OHNavigation');
var OHModel = require('../../controls/OHModel');
var OHNullScreen = require('../../component/OHNullScreen');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

export default class OHHealthTrackingChart extends React.PureComponent {

    static defaultProps = {
        type: '',
        data: []
    };

    constructor(props) {
        super(props);
    }

    componentWillMount() {

    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    getStatics = (statics) => {
        // item in chart
        if (statics == 'week') {
            return 10;
        } else if (statics == 'month') {
            return 14;
        } else if (statics == 'three_month') {
            return 45;
        } else if (statics == 'six_month') {
            return 90;
        } else if (statics == 'year') {
            return 180;
        }
    }

    renderChartWeight = () => {

        //let data = [50, 10, 40, 95, -4, -24, 85, 91, 35, 53, -53, 24, 50, -20, -80];
        let data = [];
        const Line = ({ line }) => (
            <Path d={line} stroke={'rgb(134, 65, 244)'} fill={'none'} />
        );

        let temp = this.props.data;
        if (temp && temp.length > 0) {
            data = [];
            temp.forEach(element => {
                data.push(element.weight);
            });

            // max count
            let count = 10;
            if (this.props.statics) {
                count = this.getStatics(this.props.statics);
            }

            // count data
            if (data.length > 0) {
                if (data.length < count) {
                    let miss = count - data.length;
                    for (let i = 0; i < miss; i++) {
                        data.push('0');
                    }
                } else if (data.length > count) {
                    let newData = [];
                    for (let i = 0; i < count; i++) {
                        newData.push(data[i]);
                    }
                    data = newData;
                }
            }

            data.reverse();
        }

        if (data.length > 0) {
            const Decorator = ({ x, y, data }) => {
                return data.map((value, index) => (
                    (value > 0) ? (
                        <Circle key={index} cx={x(index)} cy={y(value)} r={4} stroke={'rgb(143, 214, 194)'} fill={'rgb(143, 214, 194, 0.5)'} />
                    ) : null
                ));
            };

            let width = (this.props.width ? this.props.width : 0);
            let height = (this.props.height ? this.props.height : 0);
            let styleChart = { height: 200, flexDirection: 'row' };
            if (width > 0 && height > 0) {
                styleChart = { width: width - 2, height: 200, flexDirection: 'row' }
            }
            return (
                <View style={styleChart}>
                    <YAxis
                        data={data}
                        contentInset={{ top: 30, bottom: 30 }}
                        svg={{ fill: 'grey', fontSize: 10 }}
                        numberOfTicks={10}
                        formatLabel={value => `${value}`}
                    />
                    <AreaChart
                        style={{ flex: 1 }}
                        data={data}
                        contentInset={{ top: 30, bottom: 30 }}
                        curve={shape.curveNatural}
                        svg={{ fill: 'rgba(134, 65, 244, 0.2)' }}>
                        <Grid />
                        <Line />
                        <Decorator />
                    </AreaChart>
                </View>
            );
        } else {
            let styleChart = {};
            let width = (this.props.width ? this.props.width : 0);
            if (width > 0) {
                styleChart = { width: width - 20, marginTop: 40 };
            }
            return (
                <View style={[styleChart, { flex: 1, flexDirection: 'column', alignItems: 'center' }]}>
                    <Image style={{ width: 50, height: 50, tintColor: '#c19ff9' }} source={require('../../image/healthtracking/weight.png')} />
                    <TextRN style={{ fontSize: 14, color: '#c19ff9', marginTop: 10 }}>{'Chưa có cân nặng'}</TextRN>
                </View>
            );
        }
    }

    renderChartPressure = () => {
        let data = [];      // [50, 10, 40, 95, -4, -24, 85, 91, 35, 53, -53, 24, 50, -20, -80]
        let data2 = [];     // [50, 10, 40, 95, -4, -24, 85, 91, 35, 53, -53, 24, 50, -20, -80].reverse()

        let temp = this.props.data;
        if (temp && temp.length > 0) {
            data = [];
            data2 = [];
            temp.forEach(element => {
                data.push(element.systolic);
                data2.push(element.diastole);
            });

            // max count
            let count = 10;
            if (this.props.statics) {
                count = this.getStatics(this.props.statics);
            }

            // count data
            if (data.length > 0) {
                if (data.length < count) {
                    let miss = count - data.length;
                    for (let i = 0; i < miss; i++) {
                        data.push('0');
                    }
                } else if (data.length > count) {
                    let newData = [];
                    for (let i = 0; i < count; i++) {
                        newData.push(data[i]);
                    }
                    data = newData;
                }
            }
            // count data2
            if (data2.length > 0) {
                if (data2.length < count) {
                    let miss = count - data2.length;
                    for (let i = 0; i < miss; i++) {
                        data2.push('0');
                    }
                } else if (data2.length > count) {
                    let newData = [];
                    for (let i = 0; i < count; i++) {
                        newData.push(data2[i]);
                    }
                    data2 = newData;
                }
            }

            data.reverse();
            data2.reverse();
        }

        if (data.length > 0 || data2.length > 0) {
            let width = (this.props.width ? this.props.width : 0);
            let height = (this.props.height ? this.props.height : 0);
            let styleChart = { height: 200, flexDirection: 'row' };
            if (width > 0 && height > 0) {
                styleChart = { width: width - 2, height: 200, flexDirection: 'row' }
            }
            return (
                <View style={styleChart}>
                    <YAxis
                        data={data.concat(data2)}
                        contentInset={{ top: 20, bottom: 20 }}
                        svg={{ fill: 'grey', fontSize: 10 }}
                        numberOfTicks={10}
                        formatLabel={value => `${value}`}
                    />
                    <AreaChart
                        style={{ flex: 1 }}
                        data={data}
                        svg={{ fill: 'rgba(134, 65, 244, 0.5)' }}
                        contentInset={{ top: 20, bottom: 20 }}
                        curve={shape.curveNatural}
                    >
                        <Grid />
                    </AreaChart>
                    <AreaChart
                        style={StyleSheet.absoluteFill}
                        data={data2}
                        svg={{ fill: 'rgba(34, 128, 176, 0.5)' }}
                        contentInset={{ top: 20, bottom: 20 }}
                        curve={shape.curveNatural}
                    />
                </View>
            );
        } else {
            let styleChart = {};
            let width = (this.props.width ? this.props.width : 0);
            if (width > 0) {
                styleChart = { width: width - 20, marginTop: 40 };
            }
            return (
                <View style={[styleChart, { flex: 1, flexDirection: 'column', alignItems: 'center' }]}>
                    <Image style={{ width: 50, height: 50, tintColor: '#c19ff9' }} source={require('../../image/healthtracking/pressureblood.png')} />
                    <TextRN style={{ fontSize: 14, color: '#c19ff9', marginTop: 10 }}>{'Chưa có huyết áp'}</TextRN>
                </View>
            );
        }
    }

    renderChartFoods = () => {

        let temp = this.props.data;
        if (temp != null) {
            let fat = temp.totalFat ? parseInt(temp.totalFat) : 0;
            let cab = temp.totalCarb ? parseInt(temp.totalCarb) : 0;
            let pro = temp.totalProtein ? parseInt(temp.totalProtein) : 0;

            let all = fat + cab + pro;
            let per_fat = Math.round((fat / all) * 100);
            let per_cab = Math.round((cab / all) * 100);
            let per_pro = Math.round((pro / all) * 100);

            let data = [
                {
                    key: 1,
                    amount: cab,
                    svg: { fill: '#8fd6c2' }
                },
                {
                    key: 2,
                    amount: pro,
                    svg: { fill: '#c19ff9' }
                },
                {
                    key: 3,
                    amount: fat,
                    svg: { fill: '#88dbf7' }
                }
            ];

            // const Labels = ({ slices, height, width }) => {
            //     return slices.map((slice, index) => {
            //         const { labelCentroid, pieCentroid, data } = slice;
            //         if (data.amount > 0) {
            //             return (
            //                 <Text
            //                     key={index}
            //                     x={pieCentroid[0]}
            //                     y={pieCentroid[1]}
            //                     fill={'white'}
            //                     textAnchor={'middle'}
            //                     alignmentBaseline={'middle'}
            //                     fontSize={14}
            //                 >
            //                     {data.amount}
            //                 </Text>
            //             );
            //         } else {
            //             return null;
            //         }
            //     });
            // }

            let width = (this.props.width ? this.props.width : widthScreen);

            return (
                <View style={{ width: width, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 20 }}>
                    <PieChart
                        style={{ width: 120, height: 120 }}
                        valueAccessor={({ item }) => item.amount}
                        data={data}
                        spacing={0}
                        outerRadius={'95%'}
                    >
                        {/* <Labels /> */}
                    </PieChart>
                    <View style={{ flex: 1, flexDirection: 'column', justifyContent: 'center', marginLeft: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={{ width: 20, height: 20, borderRadius: 5, backgroundColor: '#8fd6c2' }} ></View>
                            <Label style={{ width: 50, fontSize: 12, marginLeft: 5 }}>{'Carbs'}</Label>
                            <Label style={{ width: 50, fontSize: 12 }}>{cab + 'g'}</Label>
                            <Label style={{ fontSize: 12 }}>{per_cab + '%'}</Label>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 10 }}>
                            <View style={{ width: 20, height: 20, borderRadius: 5, backgroundColor: '#c19ff9' }} ></View>
                            <Label style={{ width: 50, fontSize: 12, marginLeft: 5 }}>{'Protein'}</Label>
                            <Label style={{ width: 50, fontSize: 12 }}>{pro + 'g'}</Label>
                            <Label style={{ fontSize: 12 }}>{per_pro + '%'}</Label>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={{ width: 20, height: 20, borderRadius: 5, backgroundColor: '#88dbf7' }} ></View>
                            <Label style={{ width: 50, fontSize: 12, marginLeft: 5 }}>{'Fat'}</Label>
                            <Label style={{ width: 50, fontSize: 12 }}>{fat + 'g'}</Label>
                            <Label style={{ fontSize: 12 }}>{per_fat + '%'}</Label>
                        </View>
                    </View>
                </View>
            );
        } else {
            let styleChart = {};
            let width = (this.props.width ? this.props.width : 0);
            if (width > 0) {
                styleChart = { width: width - 20, marginTop: 40 };
            }
            return (
                <View style={[styleChart, { flex: 1, flexDirection: 'column', alignItems: 'center' }]}>
                    <Image style={{ width: 50, height: 50, tintColor: '#c19ff9' }} source={require('../../image/healthtracking/knife.png')} />
                    <TextRN style={{ fontSize: 14, color: '#c19ff9', marginTop: 10 }}>{'Chưa có chỉ số carb, protein, fat'}</TextRN>
                </View>
            );
        }
    }

    renderChartSteps = () => {

        let data = [];  // [310, 550, 250, 655, 200, 1000, 300];

        let temp = this.props.data;
        if (temp && temp.length > 0) {
            data = [];
            temp.forEach(element => {
                data.push(element.steps);
            });

            // max count
            let count = 7;
            if (this.props.statics) {
                count = this.getStatics(this.props.statics);
            }

            // count data
            if (data.length > 0) {
                if (data.length < count) {
                    let miss = count - data.length;
                    for (let i = 0; i < miss; i++) {
                        data.push('0');
                    }
                } else if (data.length > count) {
                    let newData = [];
                    for (let i = 0; i < count; i++) {
                        newData.push(data[i]);
                    }
                    data = newData;
                }
            }
            data.reverse();
        }

        if (data.length > 0) {
            // const CUT_OFF = 500;
            // const Labels = ({ x, y, bandwidth, data }) => (
            //     data.map((value, index) => (
            //         (value > 0) ? (
            //             <Text
            //                 key={index}
            //                 x={x(index) + (bandwidth / 2)}
            //                 y={value < CUT_OFF ? y(value) - 10 : y(value) + 15}
            //                 fontSize={14}
            //                 fill={value >= CUT_OFF ? 'white' : 'black'}
            //                 alignmentBaseline={'middle'}
            //                 textAnchor={'middle'}
            //             >
            //                 {value}
            //             </Text>
            //         ) : null
            //     ))
            // );

            let width = (this.props.width ? this.props.width : 0);
            let height = (this.props.height ? this.props.height : 0);
            let styleBarChart = { flex: 1 };
            let styleBar = { flexDirection: 'row', paddingVertical: 16, height: 200 };
            if (width > 0 && height > 0) {
                styleBar = { flexDirection: 'row', paddingVertical: 16, width: width, height: 250 };
            }

            return (
                <View style={styleBar}>
                    <YAxis
                        data={data}
                        contentInset={{ top: 10, bottom: 10 }}
                        svg={{ fill: 'grey', fontSize: 10 }}
                        numberOfTicks={10}
                        formatLabel={value => `${value}`}
                    />
                    <BarChart
                        style={styleBarChart}
                        data={data}
                        svg={{ fill: 'rgba(134, 65, 244, 0.4)' }}
                        contentInset={{ top: 10, bottom: 10 }}
                        spacing={0.2}
                        gridMin={0}
                    >
                        <Grid direction={Grid.Direction.HORIZONTAL} />
                        {/* <Labels /> */}
                    </BarChart>
                </View>
            );
        } else {
            let styleChart = {};
            let width = (this.props.width ? this.props.width : 0);
            if (width > 0) {
                styleChart = { width: width - 20, marginTop: 40 };
            }
            return (
                <View style={[styleChart, { flex: 1, flexDirection: 'column', alignItems: 'center' }]}>
                    <Image style={{ width: 50, height: 50, tintColor: '#c19ff9' }} source={require('../../image/healthtracking/steps.png')} />
                    <TextRN style={{ fontSize: 14, color: '#c19ff9', marginTop: 10 }}>{'Chưa có chỉ số bước chân'}</TextRN>
                </View>
            );
        }
    }

    renderChartSugar = () => {

        let data = [];      //  [50, 10, 40, 95, -4, -24, 85, 91, 35, 53, -53, 24, 50, -20, -80]
        let data2 = [];     //  [50, 10, 40, 95, -4, -24, 85, 91, 35, 53, -53, 24, 50, -20, -80].reverse()

        let temp = this.props.data;
        if (temp && temp.length > 0) {
            data = [];
            data2 = [];
            temp.forEach(element => {
                if (element.meal == 'before') {
                    data.push(element.bloodSugar);
                } else {
                    data2.push(element.bloodSugar);
                }
            });

            // max count
            let count = 10;
            if (this.props.statics) {
                count = this.getStatics(this.props.statics);
            }

            // count data
            if (data.length > 0) {
                if (data.length < count) {
                    let miss = count - data.length;
                    for (let i = 0; i < miss; i++) {
                        data.push('0');
                    }
                } else if (data.length > count) {
                    let newData = [];
                    for (let i = 0; i < count; i++) {
                        newData.push(data[i]);
                    }
                    data = newData;
                }
            }
            // count data2
            if (data2.length > 0) {
                if (data2.length < count) {
                    let miss = count - data2.length;
                    for (let i = 0; i < miss; i++) {
                        data2.push('0');
                    }
                } else if (data2.length > count) {
                    let newData = [];
                    for (let i = 0; i < count; i++) {
                        newData.push(data2[i]);
                    }
                    data2 = newData;
                }
            }

            data.reverse();
            data2.reverse();
        }
        if (data.length > 0 || data2.length > 0) {
            let width = (this.props.width ? this.props.width : 0);
            let height = (this.props.height ? this.props.height : 0);
            let styleChart = { height: 200, flexDirection: 'row' };
            if (width > 0 && height > 0) {
                styleChart = { width: width - 2, height: 200, flexDirection: 'row' }
            }
            const Decorator1 = ({ x, y, data }) => {
                return data.map((value, index) => (
                    (value > 0) ? (
                        <Circle key={index} cx={x(index)} cy={y(value)} r={4} stroke={'rgb(143, 214, 194)'} fill={'rgb(143, 214, 194, 0.5)'} />
                    ) : null
                ));
            };
            const Decorator2 = ({ x, y, data }) => {
                return data.map((value, index) => (
                    (value > 0) ? (
                        <Circle key={index} cx={x(index)} cy={y(value)} r={4} stroke={'rgb(134, 65, 244)'} fill={'rgb(134, 65, 244, 0.5)'} />
                    ) : null
                ));
            };
            const Line1 = ({ line }) => (
                <Path d={line} stroke={'rgba(143, 214, 194)'} fill={'none'} />
            );
            const Line2 = ({ line }) => (
                <Path d={line} stroke={'rgba(134, 65, 244)'} fill={'none'} />
            );
            return (
                <View style={styleChart}>
                    <YAxis
                        data={data.concat(data2)}
                        contentInset={{ top: 20, bottom: 30 }}
                        svg={{ fill: 'grey', fontSize: 10 }}
                        numberOfTicks={10}
                        formatLabel={value => `${value}`}
                    />
                    {
                        (data.length > 0) ? (
                            <AreaChart
                                style={{ flex: 1 }}
                                data={data}
                                svg={{ fill: 'rgba(255, 255, 255, 0.0)' }}
                                curve={shape.curveNatural}
                                contentInset={{ top: 20, bottom: 30 }}>
                                <Grid />
                                <Line1 />
                                <Decorator1 />
                            </AreaChart>
                        ) : null
                    }
                    {
                        (data.length == 0) ? (
                            <AreaChart
                                style={{ flex: 1 }}
                                data={data2}
                                svg={{ fill: 'rgba(255, 255, 255, 0.0)' }}
                                curve={shape.curveNatural}
                                contentInset={{ top: 20, bottom: 30 }}>
                                <Grid />
                                <Line2 />
                                <Decorator2 />
                            </AreaChart>
                        ) : (
                                <AreaChart
                                    style={StyleSheet.absoluteFill}
                                    data={data2}
                                    svg={{ fill: 'rgba(255, 255, 255, 0.0)' }}
                                    curve={shape.curveNatural}
                                    contentInset={{ top: 20, bottom: 30 }}>
                                    <Line2 />
                                    <Decorator2 />
                                </AreaChart>
                            )
                    }
                </View>
            );
        } else {
            let styleChart = {};
            let width = (this.props.width ? this.props.width : 0);
            if (width > 0) {
                styleChart = { width: width - 20, marginTop: 40 };
            }
            return (
                <View style={[styleChart, { flex: 1, flexDirection: 'column', alignItems: 'center' }]}>
                    <Image style={{ width: 50, height: 50, tintColor: '#c19ff9' }} source={require('../../image/healthtracking/sugarblood.png')} />
                    <TextRN style={{ fontSize: 14, color: '#c19ff9', marginTop: 10 }}>{'Chưa có đường huyết'}</TextRN>
                </View>
            );
        }
    }

    renderChartHeart = () => {
        let data = []; // [50, 10, 40, 95, -4, -24, 85, 91, 35, 53, -53, 24, 50, -20, -80]

        let temp = this.props.data;
        if (temp && temp.length > 0) {
            data = [];
            temp.forEach(element => {
                data.push(element.heartBeat);
            });

            // max count
            let count = 10;
            if (this.props.statics) {
                count = this.getStatics(this.props.statics);
            }

            // count data
            if (data.length > 0) {
                if (data.length < count) {
                    let miss = count - data.length;
                    for (let i = 0; i < miss; i++) {
                        data.push('0');
                    }
                } else if (data.length > count) {
                    let newData = [];
                    for (let i = 0; i < count; i++) {
                        newData.push(data[i]);
                    }
                    data = newData;
                }
            }

            data.reverse();
        }

        if (data.length > 0) {
            let width = (this.props.width ? this.props.width : 0);
            let height = (this.props.height ? this.props.height : 0);
            let styleChart = { height: 200, flexDirection: 'row' };
            if (width > 0 && height > 0) {
                styleChart = { width: width - 2, height: 200, flexDirection: 'row' }
            }
            const Decorator = ({ x, y, data }) => {
                return data.map((value, index) => (
                    (value > 0) ? (
                        <Circle key={index} cx={x(index)} cy={y(value)} r={4} stroke={'rgb(143, 214, 194)'} fill={'rgb(143, 214, 194, 0.5)'} />
                    ) : null
                ));
            };
            const Line = ({ line }) => (
                <Path d={line} stroke={'rgba(134, 65, 244)'} fill={'none'} />
            );
            return (
                <View style={styleChart}>
                    <YAxis
                        data={data}
                        contentInset={{ top: 30, bottom: 30 }}
                        svg={{ fill: 'grey', fontSize: 10 }}
                        numberOfTicks={10}
                        formatLabel={value => `${value}`}
                    />
                    <AreaChart
                        style={{ flex: 1 }}
                        data={data}
                        contentInset={{ top: 30, bottom: 30 }}
                        curve={shape.curveNatural}
                        svg={{ fill: 'rgba(255, 255, 255, 0.0)' }}>
                        <Grid />
                        <Line />
                        <Decorator />
                    </AreaChart>
                </View>
            );
        } else {
            let styleChart = {};
            let width = (this.props.width ? this.props.width : 0);
            if (width > 0) {
                styleChart = { width: width - 20, marginTop: 40 };
            }
            return (
                <View style={[styleChart, { flex: 1, flexDirection: 'column', alignItems: 'center' }]}>
                    <Image style={{ width: 50, height: 50, tintColor: '#c19ff9' }} source={require('../../image/healthtracking/heartbeat.png')} />
                    <TextRN style={{ fontSize: 14, color: '#c19ff9', marginTop: 10 }}>{'Chưa có nhịp tim'}</TextRN>
                </View>
            );
        }
    }

    render() {
        let type = '';
        if (this.props.type) {
            type = this.props.type;
        }
        let view = null;
        switch (type) {
            case 'steps':
                view = this.renderChartSteps();
                break;
            case 'foods':
                view = this.renderChartFoods();
                break;
            case 'weight':
                view = this.renderChartWeight();
                break;
            case 'pressure':
                view = this.renderChartPressure();
                break;
            case 'sugar':
                view = this.renderChartSugar();
                break;
            case 'heart':
                view = this.renderChartHeart();
                break;
            default:
                view = null;
        }
        return (
            <View style={styles.container}>
                {view}
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        width: widthScreen,
        marginVertical: 10
    }
});
