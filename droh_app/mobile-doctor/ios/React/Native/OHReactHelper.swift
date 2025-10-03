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
import Photos

public let OH_BROADCAST_EVENT = "OH_BROADCAST_EVENT";
public let OH_BROADCAST_DATA = "OH_BROADCAST_DATA";

public let REACT_COMPONENT = "REACT_COMPONENT";

public let REACT_DEFAULT = "REACT_DEFAULT";

open class OHReactHelper {
  
  private static var mAudioPlayer : AVAudioPlayer?
  
  open static func broadcastData(_ event: String, data: String) {
    let userInfo = [OH_BROADCAST_DATA: data,
                    OH_BROADCAST_EVENT: event]
    
    NotificationCenter.default.post(name: NSNotification.Name(rawValue: OH_BROADCAST_EVENT), object: nil, userInfo: userInfo)
    
  }
  
  open static func broadcastCamera(_ event: String, subEvent: String, data: String) {
    let userInfo = [OH_BROADCAST_DATA: data, //true / false
      OH_BROADCAST_EVENT: subEvent]//reloadCamera/showFlash
    NotificationCenter.default.post(name: Foundation.Notification.Name(rawValue: event), object: nil, userInfo: userInfo)
    
  }
  
  open static func getDeivceId() -> String {
    let deviceId = UIDevice.current.identifierForVendor?.uuidString;
    return deviceId!;
  }
  
  open static func startRing() {
    let soundFile = Bundle.main.path(forResource: "noti_ring_incoming40.wav", ofType: nil)
    let url = URL(fileURLWithPath: soundFile!)
    self.mAudioPlayer = try! AVAudioPlayer(contentsOf: url as URL)
    self.mAudioPlayer?.play()
  }
  
  open static func stopRing() {
    self.mAudioPlayer?.stop()
  }
  
  open static func startVibrate() {
    AudioServicesPlayAlertSound(SystemSoundID(kSystemSoundID_Vibrate))  
  }
  
  open static func stopVibrate() {
    
  }
  
  open static func requestPermission() {
    AVAudioSession.sharedInstance().requestRecordPermission { _ in

    }
    //Camera
    //swift 3.0 to 4.0
//    AVCaptureDevice.requestAccess(forMediaType: AVMediaTypeVideo) { response in
//
//    }
    //end swift 3.0 to 4.0
  }
  
  open static func checkRecordPermission() -> Bool {
    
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
  
  open static func checkCameraPermission() -> Bool {
    //swift 3.0 to 4.0
//    if AVCaptureDevice.authorizationStatus(forMediaType: AVMediaTypeVideo) ==  AVAuthorizationStatus.authorized {
//      return true;
//    } else {
//      return false;
//    }
    // end swift 3.0 to 4.0
    return true;
  }
  
  open static func gotoSettingPermission() {
    
    if #available(iOS 10.0, *) {
      UIApplication.shared.open(URL(string:UIApplication.openSettingsURLString)!)
    } else {
      // Fallback on earlier versions
    }
    
  }

  open static func checkPhotoEnabled() -> Bool {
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
  
  open static func updateBadge(badgenumb: String) {
    
    if #available(iOS 10.0, *) {
      let application = UIApplication.shared
      let center = UNUserNotificationCenter.current()
      center.requestAuthorization(options:[.badge, .alert, .sound]) { (granted, error) in
        // Enable or disable features based on authorization.
      }
      DispatchQueue.main.async {
        application.registerForRemoteNotifications()
        application.applicationIconBadgeNumber = Int(badgenumb)!
      }
    } else {
      // Fallback on earlier versions
      let application = UIApplication.shared
      application.registerUserNotificationSettings(UIUserNotificationSettings(types: [.badge, .alert, .sound], categories: nil))
      application.applicationIconBadgeNumber = Int(badgenumb)!
    }
  }

  
}
