//
//  CalendarManager.swift
//  BasicProject
//
//  Created by DQV on 3/12/17.
//  Copyright © 2017 Facebook. All rights reserved.
//

import Foundation

// OHReactToNative

@objc(OHReactToNative)
class OHReactToNative: RCTEventEmitter {

  @objc override func supportedEvents() -> [String]! {
    return ["EventReminder"];
  }

  @objc func addEvent(_ name: String, location: String, date: NSNumber, callback: RCTResponseSenderBlock ) -> Void {
    // Date is ready to use!
    NSLog("%@ %@ %@", name, location, date)
    let ret:[String:Any] =  ["name": name, "location": location, "date" : date]
    callback([ret])
    self.sendEvent(withName: "EventReminder", body: ret)
  }

//  @objc override func constantsToExport() -> [String : Any]! {
//    return [
//      "x": 1,
//      "y": 2,
//      "z": "Arbitrary string"
//    ]
//  }

  @objc func sendBroadCast(_ eventName : String, ohData : String){
    OHReactHelper.broadcastData(eventName, data: ohData);
  }

  @objc func sendBroadCastWithAction(_ eventName : String, eventSubName: String, ohData : String){
    OHReactHelper.broadcastCamera(eventName,subEvent: eventSubName, data: ohData);
  }

  @objc func startReactActivity(_ eventName : String, ohData : String){

    let jsonData = "{\"REACT_COMPONENT\":\"" + eventName + "\", \"REACT_DEFAULT\":" + ohData + "}";
    OHReactHelper.broadcastData("startActivity", data: String(describing: jsonData));

  }

  @objc func finishActivity(_ eventName : String, ohData : String){

    let jsonData = "{\"REACT_COMPONENT\":\"" + eventName + "\", \"REACT_DEFAULT\":" + ohData + "}";
    OHReactHelper.broadcastData("finishActivity", data: String(describing: jsonData));

  }

  @objc func goHome(_ eventName : String, ohData : String){

    let jsonData = "{\"REACT_COMPONENT\":\"" + eventName + "\", \"REACT_DEFAULT\":\"" + ohData + "\"}";
    OHReactHelper.broadcastData("goHome", data: String(describing: jsonData));

  }

  @objc func replaceActivity(_ eventName : String, ohData : String){

    let jsonData = "{\"REACT_COMPONENT\":\"" + eventName + "\", \"REACT_DEFAULT\":" + ohData + "}";
    OHReactHelper.broadcastData("replaceActivity", data: String(describing: jsonData));

  }

  @objc func replacePrevious(_ eventName : String, ohData : String){

    let jsonData = "{\"REACT_COMPONENT\":\"" + eventName + "\", \"REACT_DEFAULT\":" + ohData + "}";
    OHReactHelper.broadcastData("replacePrevious", data: String(describing: jsonData));

  }

  @objc func broadcastData(_ eventName : String, ohData : String){

    OHReactHelper.broadcastData(eventName, data: ohData);

  }

  @objc func getTokenNotification(_ callback: RCTResponseSenderBlock) -> Void {

    let returnValue: [NSString]? = UserDefaults.standard.object(forKey: "token_firebase") as? [NSString]

    callback([returnValue])

  }

  @objc func getDeivceId(_ callback: RCTResponseSenderBlock) -> Void {

    let returnValue = OHReactHelper.getDeivceId();

    callback([returnValue])

  }
  
  @objc func getDeviceUUID(_ callback: RCTResponseSenderBlock) -> Void {
    
    let returnValue = OHReactHelper.getDeivceId();
    
    callback([returnValue])
    
  }

  @objc func requestPermission() -> Void {

    OHReactHelper.requestPermission();

  }

  @objc func checkRecordPermission(_ callback: RCTResponseSenderBlock) -> Void {

    let returnValue = OHReactHelper.checkRecordPermission();

    callback([returnValue]);

  }

  @objc func checkCameraPermission(_ callback: RCTResponseSenderBlock) -> Void {

    let returnValue = OHReactHelper.checkCameraPermission();

    callback([returnValue]);

  }
  
  @objc func checkLocationServiceEnabled(_ callback: RCTResponseSenderBlock) -> Void {
    
    let returnValue = OHReactHelper.checkLocationServiceEnabled();
    
    callback([returnValue]);
    
  }
  
  @objc func checkPhotoEnabled(_ callback: RCTResponseSenderBlock) -> Void {
    
    let returnValue = OHReactHelper.checkPhotoEnabled();
    
    callback([returnValue]);
    
  }

  @objc func gotoSettingPermission() -> Void {

    OHReactHelper.gotoSettingPermission();

  }
  
  @objc func gotoSettingLocationService() -> Void {
    
    OHReactHelper.gotoSettingLocationService();
    
  }
  
  @objc func updateBadge(_ badgenumb: String) -> Void {
    
    OHReactHelper.updateBadge(badgenumb: badgenumb);
    
  }
  
  @objc func clearNotification() -> Void {
    
    OHReactHelper.clearNotification();
    
  }
  
  @objc func toggleFlash() -> Void {
    
    OHReactHelper.toggleFlash();
    
  }
  
  @objc func isSensorAvailableFingerprint(_ callback: RCTResponseSenderBlock) -> Void {
    
    let returnValue = OHReactHelper.isSensorAvailableFingerprint();
    callback([returnValue]);
    
  }

}
