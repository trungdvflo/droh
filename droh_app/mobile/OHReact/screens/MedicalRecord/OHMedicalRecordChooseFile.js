import React, { PureComponent } from 'react';
import {
    Text,
    View,
    TouchableOpacity,
    Image,
    Dimensions,
    Platform
} from 'react-native';
var OHView = require("../../component/OHView");

var OHConfig = require('../../controls/OHConfig');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

export default class OHMedicalRecordChooseFile extends PureComponent {

    onPressResultPdfRis(item,typeData){
        if(typeData == 'risData'){
            let pdf = item?.risData?.reportUrl ?? {};

            if(Platform.OS === 'android') {
                if(this.props.navigator){
                    this.props.navigator.push({
                        title: "File chi tiết",
                        name: 'OHSubclinicalResultFile',
                        component: require('../Medical/Subclinical/OHSubclinicalResultFile'),
                        passProps:{
                            parameters:{
                                pdf: pdf,
                                is_medical_record: true,
                            }
                        },
                    });
                }
            } else {
                if(this.props.navigator){
                    this.props.navigator.push({
                        title: "File chi tiết",
                        name: 'OHSubclinicalResultFileWeb',
                        component: require('../Medical/Subclinical/OHSubclinicalResultFileWeb'),
                        passProps:{
                            parameters:{
                                pdf: pdf,
                                is_medical_record: true,
                            }
                        },
                    });
            }
        }
        }
    }

    onPressResultPdfLab(item,typeData){
        if(typeData == 'labData'){
            let pdf = item?.labData?.reportUrl ?? {};
            
            if(Platform.OS === 'android') {
                if(this.props.navigator){
                    this.props.navigator.push({
                        title: "File chi tiết",
                        name: 'OHSubclinicalResultFile',
                        component: require('../Medical/Subclinical/OHSubclinicalResultFile'),
                        passProps:{
                            parameters:{
                                pdf: pdf,
                                is_medical_record: true,
                            }
                        },
                    });
                }
            } else {
                if(this.props.navigator){
                    this.props.navigator.push({
                        title: "File chi tiết",
                        name: 'OHSubclinicalResultFileWeb',
                        component: require('../Medical/Subclinical/OHSubclinicalResultFileWeb'),
                        passProps:{
                            parameters:{
                                pdf: pdf,
                                is_medical_record: true,
                            }
                        },
                    });
                }
            }
        }
    }


    onPressResultImage(item,typeData){
        if(typeData == 'images'){
            let images = [];
            let labData = item?.labData;
            let risData = item?.risData;
            if(labData){
                images = labData?.images ?? [];
            }else if(risData){
                images = risData?.images ?? [];
            }


            if(this.props.navigator){
                this.props.navigator.push({
                    title: "Hình ảnh chi tiết",
                    name: 'OHSubclinicalResultImage',
                    component: require('../Medical/Subclinical/OHSubclinicalResultImage'),
                    passProps:{
                        parameters:{
                            images: images,
                            is_medical_record: true
                        }
                    },
                });
            }
        }
    }



    renderButton(){
        var view = [];
        let item = this.props?.parameters?.item ?? {};
        let labData = item?.labData;
        let risData = item?.risData;
        let images;
        if(labData){
            images = labData?.images;
        }else if(risData){
            images = risData?.images;
        }
        
        if(images) {
            view.push(<View style={{marginVertical: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                      <TouchableOpacity onPress={() => this.onPressResultImage(item,'images')} style={{height: 60, width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                              <Image style={{width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../image/subclinical/ic_picture.png')} />
                              <Text style={{marginLeft: 10, color: OHConfig.textColor, backgroundColor: 'transparent'}}>{"Xem hình ảnh chi tiết"}</Text>
                          </View>
                          <Image style={{width: 20, height: 20, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../image/subclinical/ic_next_red.png')} />
                      </TouchableOpacity>
                  </View>);
        }
        if(risData) {
            view.push(<View style={{marginVertical: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                      <TouchableOpacity onPress={() => this.onPressResultPdfRis(item,'risData')} style={{height: 60, width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                              <Image style={{width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../image/subclinical/ic_pdf.png')} />
                              <Text style={{marginLeft: 10, color: OHConfig.textColor, backgroundColor: 'transparent'}}>{"Xem file chi tiết"}</Text>
                          </View>
                          <Image style={{width: 20, height: 20, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../image/subclinical/ic_next_red.png')} />
                      </TouchableOpacity>
                  </View>);
        }

        if(labData) {
            view.push(<View style={{marginVertical: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                      <TouchableOpacity onPress={() => this.onPressResultPdfLab(item, 'labData')} style={{height: 60, width: widthScreen, paddingHorizontal: OHConfig.marginHorizontalApp, backgroundColor: 'white', borderTopWidth: 1, borderBottomWidth: 1, borderColor: OHConfig.borderColor, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                              <Image style={{width: 30, height: 30, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../image/subclinical/ic_pdf.png')} />
                              <Text style={{marginLeft: 10, color: OHConfig.textColor, backgroundColor: 'transparent'}}>{"Xem file chi tiết"}</Text>
                          </View>
                          <Image style={{width: 20, height: 20, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', resizeMode: 'cover'}} source={require('../../image/subclinical/ic_next_red.png')} />
                      </TouchableOpacity>
                  </View>);
        }

        return view
    }

    render(){
        
        return(
            <OHView ref={ref => {
                this.ohView = ref;
            }}>
                {this.renderButton()}
            </OHView>
        )
    }
}