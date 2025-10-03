//
//  OHReactHelper.swift
//  BasicProject
//
//  Created by DQV on 3/12/17.
//  Copyright © 2017 Facebook. All rights reserved.
//

import Foundation
import UIKit
import LocalAuthentication
import UserNotifications
import Social
import AVFoundation
import AudioToolbox
import CoreLocation
import Photos
import AddressBook
import Contacts

public let OH_BROADCAST_EVENT = "OH_BROADCAST_EVENT";
public let OH_BROADCAST_DATA = "OH_BROADCAST_DATA";

public let REACT_COMPONENT = "REACT_COMPONENT";

public let REACT_DEFAULT = "REACT_DEFAULT";

public let locationMgr = CLLocationManager();

open class OHReactHelper {
  
  public static func broadcastData(_ event: String, data: String) {
    let userInfo = [OH_BROADCAST_DATA: data,
                    OH_BROADCAST_EVENT: event]

    NotificationCenter.default.post(name: NSNotification.Name(rawValue: OH_BROADCAST_EVENT), object: nil, userInfo: userInfo)
    
  }
  
  public static func broadcastCamera(_ event: String, subEvent: String, data: String) {
    let userInfo = [OH_BROADCAST_DATA: data, //true / false
      OH_BROADCAST_EVENT: subEvent]//reloadCamera/showFlash
      NotificationCenter.default.post(name: Foundation.Notification.Name(rawValue: event), object: nil, userInfo: userInfo)
    
  }
  
  public static func getDeivceId() -> String {
    let deviceId = UIDevice.current.identifierForVendor?.uuidString;
    return deviceId!;
  }
  
  public static func requestPermission() {
    AVAudioSession.sharedInstance().requestRecordPermission { _ in
      
    }
    //Camera
    AVCaptureDevice.requestAccess(for: AVMediaType.video) { response in
      
    }
    
    // Location
    let status  = CLLocationManager.authorizationStatus();
    if status == .notDetermined {
      locationMgr.requestAlwaysAuthorization();
    }
  }
  
  public static func checkRecordPermission() -> Bool {
    
    switch AVAudioSession.sharedInstance().recordPermission {
    case AVAudioSessionRecordPermission.granted:
      return true;
      print("Permission granted")
    case AVAudioSessionRecordPermission.denied:
      return false;
      print("Pemission denied")
    case AVAudioSessionRecordPermission.undetermined:
      return false;
      print("Request permission here")
    default:
      return false;
      break
    }
    
  }
  
  public static func checkCameraPermission() -> Bool {
    if AVCaptureDevice.authorizationStatus(for: AVMediaType.video) ==  AVAuthorizationStatus.authorized {
      return true;
    } else {
      return false;
    }
  }
  
  public static func checkLocationServiceEnabled() -> Bool {
    if CLLocationManager.locationServicesEnabled() {
      switch(CLLocationManager.authorizationStatus()) {
      case .notDetermined, .restricted:
        return true;
      case .authorizedAlways, .authorizedWhenInUse:
        return true;
      case .denied:
        return false;
      }
    } else {
      return false;
    }
  }
  
  public static func checkPhotoEnabled() -> Bool {
    // Get the current authorization state.
    let status = PHPhotoLibrary.authorizationStatus()
    if (status == PHAuthorizationStatus.authorized) {
      // Access has been granted.
      return true;
    } else if (status == PHAuthorizationStatus.denied) {
      // Access has been denied.
      return false;
    } else if (status == PHAuthorizationStatus.notDetermined) {
      // Access has not been determined.
      PHPhotoLibrary.requestAuthorization({ (newStatus) in
        if (newStatus == PHAuthorizationStatus.authorized) {
        }
        else {
        }
      })
    } else if (status == PHAuthorizationStatus.restricted) {
        // Restricted access - normally won't happen.
        return false;
    }
    return false;
  }
  
  public static func gotoSettingPermission() {
  
    if #available(iOS 10.0, *) {
      UIApplication.shared.open(URL(string:UIApplication.openSettingsURLString)!)
    } else {
      // Fallback on earlier versions
    }
    
  }
  
  public static func gotoSettingLocationService() {
    
    let settingsUrl = URL(string: UIApplication.openSettingsURLString)!
    if #available(iOS 10.0, *) {
      UIApplication.shared.open(settingsUrl)
    } else {
      // Fallback on earlier versions
    }
    
  }

  public static func updateBadge(badgenumb: String) {
    
    if #available(iOS 10.0, *) {
      let application = UIApplication.shared
      let center = UNUserNotificationCenter.current()
      center.requestAuthorization(options:[.badge, .alert, .sound]) { (granted, error) in
        // Enable or disable features based on authorization.
      }
      DispatchQueue.main.async(execute: {
        application.registerForRemoteNotifications()
        if badgenumb != "" {
          application.applicationIconBadgeNumber = Int(badgenumb)!
        }
      })
    } else {
      // Fallback on earlier versions
      let application = UIApplication.shared
      application.registerUserNotificationSettings(UIUserNotificationSettings(types: [.badge, .alert, .sound], categories: nil))
      application.applicationIconBadgeNumber = Int(badgenumb)!
    }
  }
  
  public static func clearNotification() {
    
    if #available(iOS 10.0, *) {
      let center = UNUserNotificationCenter.current()
      center.removeAllPendingNotificationRequests() // To remove all pending notifications which are not delivered yet but scheduled.
      center.removeAllDeliveredNotifications() // To remove all delivered notifications
    } else {
      UIApplication.shared.cancelAllLocalNotifications()
    }
    
  }
  
  public static func toggleFlash() {
    
//    let device = AVCaptureDevice.defaultDevice(withMediaType: AVMediaTypeVideo)
    let device = AVCaptureDevice.default(for: .video)
    if (device?.hasTorch)! {
      do {
        try device?.lockForConfiguration()
        if (device?.torchMode == AVCaptureDevice.TorchMode.on) {
          device?.torchMode = AVCaptureDevice.TorchMode.off
        } else {
          do {
            try device?.setTorchModeOn(level: 1.0)
          } catch {
            print(error)
          }
        }
        device?.unlockForConfiguration()
      } catch {
        print(error)
      }
    }
    
  }
  
  public static func checkReadContactsPermission() -> Bool{
    
    if #available(iOS 9.0, *) {
      switch CNContactStore.authorizationStatus(for: .contacts) {
      case .authorized:
        return true;
      case .denied:
        return false;
      case .restricted, .notDetermined:
        var permission = false;
        CNContactStore().requestAccess(for: .contacts) { granted, error in
          if granted {
            //return true;
            permission = granted;
          } else {
            permission = granted;
            //return false;
          }
        }
        return permission;
      }
    } else {
      return false;
      // Fallback on earlier versions
    }
  }
  
  public static func isSensorAvailableFingerprint() -> Bool {
    
    let context = LAContext();
    let result = context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: nil);
    if(result) {
      return true
    } else {
      return false
    }
    
  }
}







