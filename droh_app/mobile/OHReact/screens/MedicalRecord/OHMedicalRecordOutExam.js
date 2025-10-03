import React, { Component, PureComponent } from 'react';
import {
    StyleSheet,
    Dimensions,
    Text,
    View,
    TouchableOpacity,
    ScrollView,
    Animated,
    Image,
    TextInput,
    Modal,
    SafeAreaView,
    RefreshControl,
    Platform
} from 'react-native';
var OHView = require("../../component/OHView");
var OHNullScreen = require('../../component/OHNullScreen');
import OHLoading from '../../component/OHLoading'; 
var OHConfig = require('../../controls/OHConfig');
var OHModel = require("../../controls/OHModel");
import OHMedicalRecordChooseFile from './OHMedicalRecordChooseFile';
var moment = require('moment');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

export default class OHMedicalRecordOutExam extends PureComponent {
    constructor(props){
        super(props);
        this.state = {
            isLoading: true,
            paraclinicalDetail: null,
        }
        this.onPressResultPdfRis = this.onPressResultPdfRis.bind(this);
        this.refresh = this.refresh.bind(this);
    }

    static getDerivedStateFromProps(props, state) {
        if (props.paraclinicalDetail !== state.paraclinicalDetail || props.isLoading !== state.isLoading) {
            return {
                paraclinicalDetail: props.paraclinicalDetail,
                isLoading: props.isLoading
            };
        }
        return null;
    }

    // componentDidMount(){
    //     let timeStopLoading = 4*60*1000;
    //     this.stopLoading = setTimeout(()=>{
    //         if(this.state.isLoading){
    //             this.setState({
    //                 timeStopLoading: false,
    //             })
    //         }
    //     },timeStopLoading);
    // }

    // componentWillUnmount(){
    //     if(this.stopLoading){
    //         clearTimeout(this.stopLoading);
    //         this.stopLoading = 0;
    //     }
    // }

    renderLoading() {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    }

    renderCategoryItem(data) {
        let {typeId} = data;
        return (
            <View key={'tp' + typeId} style={{ flexDirection: 'column', width: widthScreen, backgroundColor: 'white' }}>
                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderColor: OHConfig.borderColor }} onPress={() => this.onPressCategoryItem(data)}>
                    <Text numberOfLines={1} style={{ flex: 1, marginHorizontal: 10, color: OHConfig.textColor, fontSize: 16 }}>{data.typeName}</Text>
                    {
                        (this.state.cateID === data.typeId) ? (
                            <Image style={{ width: 20, height: 20, tintColor: OHConfig.OHColor }} source={require('../../image/promotion/ic_tick.png')} />
                        ) : null
                    }
                </TouchableOpacity>
            </View>
        );
    }

    refresh(){
        this.props.getParaclinicalDetail();
    }

    renderRefreshControl = () => {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", "#4d4d4d", "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    };

    renderEmpty() {
        return (
            <ScrollView refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Không tìm thấy dữ liệu!. Vui lòng thử lại.'} />
            </ScrollView>
        );
    }
    renderMedicine(){
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'THUỐC'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Eferalhgan'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"500mg"}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Panadol'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'500mg'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Neautosjd'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'500mg'}</Text>
                    </View>
                </View>
            </View>
        )
    }
    renderMedicalExamination(){
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'KHÁM BỆNH'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mạch:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"78 lần/phút"}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Huyết áp:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'12/8 mmHg'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Nhiệt độ:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'37 *C'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Cân nặng:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'60 kg'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Chiều cao:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'170cm'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Nhịp thở:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'18 lần/phút'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Toàn thân:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'tịnh'}</Text>
                    </View>
                </View>
            </View>
        )
    }
    rendertAgencies(){
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'CÁC CƠ QUAN'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Tim mạch:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"Bình thường"}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mô tả triệu chứng'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Hô hấp:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'Bình thường'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mô tả triệu chứng'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Tiêu hoá:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'Bình thường'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mô tả triệu chứng'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Thần kinh:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'Bình thường'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mô tả triệu chứng'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Cơ quan khác:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'Bình thường'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mô tả triệu chứng'}</Text>
                    </View>
                </View>
            </View>
        )
    }
    renderDiagnostic(){
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'THÔNG TIN CHẨN ĐOÁN BAN ĐẦU'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Chẩn đoán sơ bộ:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"NSV"}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Điều trị ngoại trú:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"từ ngày 20/09/2019 đến 23/09/2019"}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Đã xử lý(thuốc, chăm sóc):'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"chưa"}</Text>
                    </View>
                </View>
            </View>
        )
    }
    renderSummary(){
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'TỔNG KẾT BỆNH ÁN'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'1. CHẨN ĐOÁN BỆNH KHI RA VIỆN'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Bệnh chính*: B33 - Bệnh nhiễm virus khác, chưa có...'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'2. CÁC XN ĐỀ NGHỊ - XỬ TRÍ'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Các XN đề nghị: Đề nghị uống thuốc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Xử trí: Uống thuốc theo toa'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'3. TÓM TẮT BỆNH ÁN'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Bệnh lý lâm sàng: Abc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Kết quả XN CLS: Abc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Phương pháp điều trị: Abc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Tình trạng ra viện: Abc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Hướng điều trị: Abc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'4. THÔNG TIN TỔNG HỢP'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'X-Quang: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'CT Scanner: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Siêu âm: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Xét nghiệm: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Khác - Tên loại: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Khác - Số tờ: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Toàn bộ hồ sơ: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Người giao hồ sơ: Abc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Người nhận hồ sơ: Abc'}</Text>
                    </View>
                </View>
            </View>
        )
    }
    renderMain() {
        // return (
        //     <ScrollView style={styles.containerRoot}>
        //         {this.renderSurgery()}
        //     </ScrollView>
        // );
        return this.renderSurgery()
    }

    renderCategory() {
        let dataCate = [
            {typeName: 'Bệnh án ngoại trú TQ - 23/09', typeId: 0},
            {typeName: 'Bệnh án ngoại trú mắt - 23/09', typeId: 1},
            {typeName: 'Bệnh án ngoại trú RHM - 23/09', typeId: 2},
            {typeName: 'Bệnh án ngoại trú TMH - 23/09', typeId: 3}
        ];
        let view = [];
        if (dataCate && dataCate.length > 0) {
            for (var i in dataCate) {
                view.push(this.renderCategoryItem(dataCate[i]));
            }
        }
        return (
            <ScrollView style={{ flex: 1 }}>
                {view}
            </ScrollView>
        );
    }

    onPressOpenCategory(){
        this.setState({isShowCategory: true});
    }

    onPressCategoryItem(data) {
        this.setState({
            cateID: data.typeId,
            cateName: data.typeName,
            isShowCategory: false
        });
    }

    recordOfPatient(){
        return(
            <View style={{ backgroundColor:'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, paddingHorizontal: 20, borderColor: OHConfig.borderColor, borderBottomWidth: StyleSheet.hairlineWidth }}>
                <Text style={styles.name}>Bệnh án của BN</Text>
                <TouchableOpacity style={{ flex: 1, height: 40, flexDirection: 'row', borderColor: OHConfig.borderColor, borderWidth: 1, paddingHorizontal: 10, alignItems: 'center' }} onPress={() => this.onPressOpenCategory()}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{this.state.cateName}</Text>
                    </View>
                    <Image style={{ width: 16, height: 16, tintColor: OHConfig.textColor }} source={require('../../image/promotion/ic_down_arrow.png')} />
                </TouchableOpacity>
            </View>
        )
    }

    renderModalCategory() {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={this.state.isShowCategory}
                onRequestClose={() => { }}>
                <SafeAreaView style={styles.container}>
                    <View style={{ flex: 1, flexDirection: 'column', backgroundColor: 'white', borderTopLeftRadius: 10, borderTopRightRadius: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', height: 60, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                            <View style={{ width: 20 }}></View>
                            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ fontSize: 20, color: OHConfig.textColor }}>{'Bệnh án của bệnh nhân'}</Text>
                            </View>
                            <TouchableOpacity onPress={() => {
                                this.setState({
                                    isShowCategory: false
                                });
                            }}>
                                <Image style={{ width: 20, height: 20, tintColor: OHConfig.secondTextColor }} source={require('../../image/promotion/ic_delete.png')} />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 1 }}>
                            {this.renderCategory()}
                        </View>
                    </View>
                </SafeAreaView>
            </Modal>
        );
    }

                                    
                                    
    onPressResultPdfRis(itemResult) {
        this.props.navigator.push({
            title: "Kết quả CLS",
            name: "OHMedicalRecordChooseFile",
            component: OHMedicalRecordChooseFile,
            passProps: {
                parameters: {
                    item: itemResult
                }
            }
        });
    }

    formatDate = date => { 
        const formattedDate = moment(date, 'YYYY-MM-DD hh:mm:ss').format( 'DD/MM/YYYY', ) 
        return formattedDate 
    }
    formatTime = time => { 
        const formattedTime = moment(time, 'YYYY-MM-DD hh:mm:ss').format( 'HH:mm', ) 
        return formattedTime 
    }

    renderSurgeryItem(item,index){
        console.log("itemData_renderSurgeryItem",item);
        let serviceName = item?.serviceName ?? '';
        let id = item?.ticketItemId ?? '';
        let providerName = item?.providerName ?? '';
        let result = item?.result;
        let performedDate = item?.examDate;
        let performedName = result?.performedName ?? '';
        let doctorName = performedName;
        let labData = item?.labData;
        let ticket_type = item?.ticket_type ?? 'NORMAL';
        let lengthParaclinicalDetail = this.state?.paraclinicalDetail ?? [];
        lengthParaclinicalDetail = lengthParaclinicalDetail.length;
        
        if(ticket_type == 'NORMAL'){
            performedDate = item?.orderDate ?? '';
            doctorName = item?.providerName ?? '';
        }
        if(labData){
            doctorName = item?.result?.doctorOrder ?? '';
        }
        // let formatPerformedDate = OHModel.convertTime(new Date(performedDate).getTime(), "dd/MM/YYYY")
        // let formatPerformedTime = OHModel.convertTime(new Date(performedDate).getTime(), "hh:mm")
        
        let formatPerformedDate = performedDate != '' ? this.formatDate(performedDate) : '';
        let formatPerformedTime = performedDate != '' ? this.formatTime(performedDate) : '';

        return(
            <View key={'surgery' + index}>
                <View style={{ flexDirection: 'row'}}>
                    <View style={{ width: widthScreen/4, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight:'bold'}}>{formatPerformedTime}</Text>
                        <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{formatPerformedDate}</Text>
                    </View>
                    <View style={{ width: (widthScreen/3 + 30), flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight:'bold'}}>{serviceName}</Text>
                        <Text style={{ color: '#7f7f7f', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{doctorName}</Text>
                    </View>
                    <View style={{width: (widthScreen/3 - 30), alignItems: 'center'}}>
                        {
                            ticket_type == 'HAS_RESULT' ? (
                                <TouchableOpacity onPress={() => { this.onPressResultPdfRis(item) }}
                                    style={{ marginVertical: 20, borderRadius: 5,  backgroundColor: OHConfig.OHColor, width: widthScreen/5, height: 25, justifyContent:'center' }}
                                >
                                    <Text style={{ fontSize: 12, color: OHConfig.secondTextColor, textAlign: 'center', color: 'white'}}>{'Xem KQ'}</Text>
                                </TouchableOpacity>
                            ) : null
                        }
                    </View>
                </View>
                {
                    index !== (lengthParaclinicalDetail - 1) ? (
                        <View style={{ flex:1 , height: 5, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                    ) : null
                }
            </View>
        )
    }

    renderSurgery(){
        let paraclinicalDetail = this.state?.paraclinicalDetail;
        let viewItem = [];
        for(var i = 0; i < paraclinicalDetail.length; i++){
            viewItem.push(this.renderSurgeryItem(paraclinicalDetail[i],i));
        }
        return(
            <View style={{width: '100%',height: '100%'}}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'PHẨU THUẬT/ THỦ THUẬT'}</Text>
                </View>
                <ScrollView style={[{height: '100%',backgroundColor:'white', paddingHorizontal: 10, paddingVertical: 5}]}
                    horizontal = {false}
                >
                    <View style={{paddingHorizontal: 5, borderColor: OHConfig.borderColor, borderWidth: 1}}>
                        <View style={{ flexDirection: 'row'}}>
                            <Text style={{ width: widthScreen/4, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'center' }}>{"Ngày giờ"}</Text>
                            <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Tên'}</Text>
                            <Text style={{ width: (widthScreen/3 + 30), fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Trả KQ'}</Text>
                        </View>
                        <View style={{ flex:1 , height: 5, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                        {viewItem}
                    </View>
                    {
                        Platform.OS == 'ios' ? (
                            <View style={{height: 80}}></View>
                        ) : null
                    }
                </ScrollView>
            </View>
        )
    }

    renderOldService(){
        return(
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'DANH SÁCH DỊCH VỤ HÔM NAY'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <ScrollView style={styles.containerRoot}
                            horizontal={true}
                        >
                            <View style={{paddingHorizontal: 10, borderColor: OHConfig.borderColor, borderWidth: 1}}>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor }}>{'Mã'}</Text>
                                    <Text style={{ width: widthScreen/3, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'center' }}>{"Tên Dịch vụ"}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Ghi chú'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Loại'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Giá'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'BHYT'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'SL'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor }}>{'KH-BH01'}</Text>
                                    <Text style={{ width: widthScreen/3, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'center' }}>{"Khám bảo hiểm HD trong"}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{''}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Khám'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'70,000'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Đúng tuyến'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'1'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor }}>{'XN-CTM'}</Text>
                                    <Text style={{ width: widthScreen/3, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'center' }}>{"XN Tổng phân tích tế bào"}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{''}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'XN'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'120,000'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Đúng tuyến'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'1'}</Text>
                                </View>
                            </View>
                        </ScrollView>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'23/09/2019'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"Tổng cộng: 190,000"}</Text>
                    </View>
                </View>
            </View>
        )
    }

    render() {
        let view = null;
        if (this.state.paraclinicalDetail != null) {
            view = this.renderMain();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }


        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                {view}
            </OHView>
        )    
    }
}

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: 'white',
    },
    container: {
        flex: 1,
        backgroundColor: "white",
        justifyContent: 'center',
        alignItems: 'center'
    },
    containerHead: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white',
        paddingBottom: 10
    },
    containerItem: {
        width: widthScreen,
        paddingHorizontal: 10,
        backgroundColor: 'white',
        paddingVertical: 5
    },
    titleItem: {
        marginHorizontal: OHConfig.marginHorizontalApp,
        marginVertical: 10,
        color: '#7f7f7f',
        fontSize: 14
    },
    titleHead: {
        color: OHConfig.textColor,
        margin: 20,
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        fontSize: 18
    },
    name: {
        color: OHConfig.secondTextColor,
        fontSize: 14,
        marginRight: 10
    },
    value: {
        flex: 1,
        color: OHConfig.textColor,
        fontSize: 14,
        textAlign: 'right'
    },
    itemHead: {
        width: widthScreen - (OHConfig.marginHorizontalApp * 2),
        marginHorizontal: OHConfig.marginHorizontalApp,
        marginVertical: 5,
        flexDirection: 'row'
    },
    containerDetail: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 10
    },
    itemDetail: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginVertical: 5
    },
    itemButton: {
        marginVertical: 10,
        marginBottom: 50,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    },
    button: {
        width: 25,
        height: 25,
        margin: 5,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        resizeMode: 'cover'
    },
    containerButton: {
        height: 50,
        backgroundColor: 'white',
        borderWidth: 1,
        paddingHorizontal: 10,
        borderColor: OHConfig.secondTextColor,
        borderRadius: 5,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    }
});