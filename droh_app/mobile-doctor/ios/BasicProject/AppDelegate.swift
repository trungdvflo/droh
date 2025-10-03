//
//  AppDelegate.swift
//  BasicProject
//
//  Created by DQV on 3/13/17.
//  Copyright © 2017 Facebook. All rights reserved.
//

import UIKit
import UserNotifications

import Firebase

//import FMDB

import Fabric
import Crashlytics
import AVFoundation

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate, MessagingDelegate, RCTBridgeDelegate{
  func sourceURL(for bridge: RCTBridge!) -> URL! {
    if RCT_DEBUG == 1 {
      //return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index", fallbackResource: nil)
      //return URL(string: "http://localhost:8081/index.bundle?platform=ios&dev=true")
      return URL(string: "http://192.168.31.174:8081/index.bundle?platform=ios&dev=true")
    }else{
      return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
    }
  }

  var window: UIWindow?
  let gcmMessageIDKey = "gcm.message_id"

  var rootView: RCTRootView!

  var onClickNoti = false

  var dataNoti = "";
  var jsonString = "";
  var jsonStringVideoCall = "";

  var timer = Timer()
  var timerIncom = Timer()
  var timerSendBroadcastCall = Timer()
  var jsonDataSendBroadcastCall = "";
  var roomCancelArray = [String]()
  var userInfoData = [AnyHashable : Any]();
  var countCancleCall = 0;

//  let jsCodeLocation = NSURL(string: "http://localhost:8081/index.ios.bundle?platform=ios&dev=true")

  //let jsCodeLocation = NSURL(string: "http://192.168.2.119:8081/index.ios.bundle?platform=ios&dev=true")

  //Build offline
  // let jsCodeLocation = Bundle.main.url(forResource: "main", withExtension: "jsbundle")

  func initParams(launchOptions: [UIApplication.LaunchOptionsKey : Any]?) {
    #if RELEASE
      Fabric.with([Crashlytics.self])
    #endif
    // initialize the rootView to fetch JS from the dev server
//    rootView = RCTRootView.init(bundleURL: jsCodeLocation! as URL?, moduleName: "BasicProject", initialProperties: nil, launchOptions: nil)
//
//    let rootViewController = ViewController()
//    rootViewController.view = rootView
//
//    // Set window to use rootViewController
//    self.window = UIWindow(frame: UIScreen.main.bounds)
//    self.window?.rootViewController = rootViewController
//    self.window?.makeKeyAndVisible()
    
    let bridge = RCTBridge(delegate: self, launchOptions: launchOptions)
    rootView = RCTRootView(bridge: bridge, moduleName: "BasicProject", initialProperties: nil)
    
    rootView.backgroundColor = UIColor(red: 1.0, green: 1.0, blue: 1.0, alpha: 1)
    let rootViewController = ViewController()
    rootViewController.view = rootView
    //AppEvents.logEvent(AppEvents.Name.init(rawValue: ""))
    // Set window to use rootViewController
    self.window = UIWindow(frame: UIScreen.main.bounds)
    self.window?.rootViewController = rootViewController
    self.window?.makeKeyAndVisible()



    // Observer reacr didload
    //swift 3.0 to 4.0
    NotificationCenter.default.addObserver(self, selector: #selector(self.reactViewDidLoad(_:)), name: NSNotification.Name(rawValue: OH_BROADCAST_EVENT), object: nil)
    //end swift 3.0 to 4.0

    if Utils.database == nil {
      Utils.databaseSetup()
    }
  }

  //Broadcast

  func sendEvent(eventName: String , msg: String) {
    if let bridge = rootView.bridge {
      bridge.eventDispatcher().sendDeviceEvent(withName: eventName, body: msg)
    }
  }

  @objc func reactViewDidLoad(_ notification: Notification) {

    if let stringData = (notification as NSNotification).userInfo![OH_BROADCAST_DATA] as? String {

      NotificationCenter.default.post(name: Notification.Name(rawValue: "UPDATE_COUNT_NOTIFICATION"), object: nil);

      var eventName = "broadcast";
      if ((notification as NSNotification).userInfo![OH_BROADCAST_EVENT] != nil) {
        eventName = (notification as NSNotification).userInfo![OH_BROADCAST_EVENT]! as! String
      }
      self.sendEvent(eventName: eventName, msg: stringData)
    }

  }

  func applicationWillResignActive(_ application: UIApplication) {
    // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
    // Use this method to pause ongoing tasks, disable timers, and throttle down OpenGL ES frame rates. Games should use this method to pause the game.
  }

  func applicationWillEnterForeground(_ application: UIApplication) {
    self.sendBroadcastUpdateNoti();
    // Called as part of the transition from the background to the inactive state; here you can undo many of the changes made on entering the background.
  }

  func applicationWillTerminate(_ application: UIApplication) {
    // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
  }

  func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey : Any]?) -> Bool{

    // Register for remote notifications. This shows a permission dialog on first run, to
    // show the dialog at a more appropriate time move this registration accordingly.
    // [START register_for_notifications]
    print("didFinishLaunchingWithOptions")
    self.initParams(launchOptions: launchOptions);
    
    // Check if launched from notification
    

    
    //swift 3.0 -> 4.0
    //self.removeLocalNotifications()
    //end swift 3.0 -> 4.0
    
    // [END register_for_notifications]
    FirebaseApp.configure()

    if #available(iOS 10.0, *) {

      // For iOS 10 display notification (sent via APNS)
      // swift 3.0 -> 4.0
      UNUserNotificationCenter.current().delegate = self

      let authOptions: UNAuthorizationOptions = [.alert, .badge, .sound]
      UNUserNotificationCenter.current().requestAuthorization(
        options: authOptions,
        completionHandler: {_, _ in })
      // end swift 3.0 -> 4.0
      
      // For iOS 10 data message (sent via FCM)
      // change ios
      //Messaging.messaging().remoteMessageDelegate = self
      Messaging.messaging().delegate = self
      // end change ios
    } else {
      let settings: UIUserNotificationSettings =
        UIUserNotificationSettings(types: [.alert, .badge, .sound], categories: nil)
      application.registerUserNotificationSettings(settings)
    }

    application.registerForRemoteNotifications()
    // change ios
//    if let token = InstanceID.instanceID().token(withAuthorizedEntity: <#String#>, scope: <#String#>, handler: <#InstanceIDTokenHandler#>) {
//      print("InstanceID token: \(token)")
//
//      let val = [token] as [String]
//      UserDefaults.standard.set(val, forKey: "token_firebase")
//      UserDefaults.standard.synchronize()
//
//    }
    InstanceID.instanceID().instanceID { (result, error) in
      if let error = error {
        print("Error fetching remote instange ID: \(error)")
      } else if let result = result {
        print("Remote instance ID token: \(result.token)")
        let val = [result.token] as [String]
        UserDefaults.standard.set(val, forKey: "token_firebase")
        UserDefaults.standard.synchronize()
      }
    }
    // end change ios

    // [START add_token_refresh_observer]
    // Add observer for InstanceID token refresh callback.
    //swift 3.0 to 4.0
//    NotificationCenter.default.addObserver(self,
//                                           selector: #selector(self.tokenRefreshNotification),
//                                           name: .firInstanceIDTokenRefresh,
//                                           object: nil)
    //end swift 3.0 to 4.0
    // [END add_token_refresh_observer]
    
    // Broadcast Listen Headset
    let currentRoute = AVAudioSession.sharedInstance().currentRoute
    if currentRoute.outputs.count != 0 {
      for description in currentRoute.outputs {
        let audioSession = AVAudioSession.sharedInstance()
        if description.portType == AVAudioSession.Port.headphones {
          print("1 headphone plugged in")
          do {
            try audioSession.overrideOutputAudioPort(AVAudioSession.PortOverride.none)
          } catch let error as NSError {
            print("audioSession error: \(error.localizedDescription)")
          }
        } else {
          print("1 headphone pulled out")
          do {
            try audioSession.overrideOutputAudioPort(AVAudioSession.PortOverride.speaker)
          } catch let error as NSError {
            print("audioSession error: \(error.localizedDescription)")
          }
        }
      }
    } else {
      print("1 requires connection to device")
    }
    //swift 3.0 to 4.0
    NotificationCenter.default.addObserver(self,
                                           selector: #selector(self.audioRouteChangeListener(_:)),
                                           name: AVAudioSession.routeChangeNotification,
                                           object: nil)
    //end swift 3.0 to 4.0
    // END Broadcast Listen Headset
    let notificationOption = launchOptions?[.remoteNotification]
    
    // 1
    if let notification = notificationOption as? [String: AnyObject]
    {
      print("notification Token: \(notification)")
    }
    return true

  }

  // [START receive_message]
  func application(_ application: UIApplication, didReceiveRemoteNotification userInfo: [AnyHashable: Any]) {
    // If you are receiving a notification message while your app is in the background,
    // this callback will not be fired till the user taps on the notification launching the application.
    // TODO: Handle data of notification
    // Print message ID.
    if let messageID = userInfo[gcmMessageIDKey] {
      print("Message ID: \(messageID)")
    }

    // Print full message.
    print(userInfo)
  }
  
  func receiveRemoteMessage(userInfo: [AnyHashable: Any]){
    
    do {
      
      let notification = try OHNotificationBuilder.build(from: userInfo)
      jsonString = userInfo["data"] as! String
      
      switch notification.type! {
      case "1",
           "5",
           "7",
           "10",
           "11",
           "16", // KQ CLS
      "18", // Rating Detail
      "23", // Register book doctor visit home
      "24", // Finish book doctor
      "25", // Cancel book doctor
      "26",
      "27",
      "28",  // Noti for book doctor
      "100", // Post
      "101", // Like
      "102", // Comment
      "103", // Follow
      "104", // TagName
      "110", // Birthday
      "300": // BMI PT
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        })
        self.setDbNotification(notification: notification);
        self.sendBroadcastUpdateNoti()
        break
      case "301": // BMI COMMENT
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        })
        self.setDbNotification(notification: notification);
        self.sendBroadcastUpdateNoti()
        self.sendBroadcastHealthTrackingBadge()
        break
      case "35": // show thong bao co bao nhieu cuoc goi nho
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        })
        break
      case "2"  : // Call
        jsonStringVideoCall = userInfo["data"] as! String;
        timerIncom = Timer.scheduledTimer(timeInterval: 5, target: self, selector: #selector(timerActionIncom), userInfo: nil, repeats: false)
        self.removeLocalNotifications()
        self.setDbNotification(notification: notification);
        self.sendBroadcastUpdateNoti()
        break
      case "3"  : // End Call
        self.sendBroadcastIncomingCancel()
        break
      case "4"  : // Chat
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        });
        self.setDbChat(notification: notification);
        self.sendBroadcastUpdateChat()
        break
      case "6"  :
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        })
        self.setDbNotification(notification: notification);
        self.sendBroadcastUpdateNoti()
        self.sendBroadcastCancelNapas()
        break
      case "9"  :
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        })
        self.sendBroadcastActiveUser()
        break
      //Logout
      case "15"  :
        self.sendBroadcastLogout()
        break
      default :
        break
      }
      
    } catch let error as NSError {
      print("Failed to load: \(error)")
    }
  }

  func application(_ application: UIApplication, didReceiveRemoteNotification userInfo: [AnyHashable: Any],
                   fetchCompletionHandler completionHandler: @escaping (UIBackgroundFetchResult) -> Void) {
    // If you are receiving a notification message while your app is in the background,
    // this callback will not be fired till the user taps on the notification launching the application.
    // TODO: Handle data of notification
    // Print message ID.
    if let messageID = userInfo[gcmMessageIDKey] {
      print("Message ID content_available: \(messageID)")
      //self.receiveRemoteMessage(userInfo: userInfo)
    }

    // Print full message.
    print(userInfo)

    completionHandler(UIBackgroundFetchResult.newData)
    
    // Let FCM know about the message for analytics etc.
    Messaging.messaging().appDidReceiveMessage(userInfo)
    
  }
  // [END receive_message]
  
  //swift 3.0 to 4.0
  @objc dynamic fileprivate func audioRouteChangeListener(_ notification:Notification) {
    let audioRouteChangeReason = notification.userInfo![AVAudioSessionRouteChangeReasonKey] as! UInt
    let audioSession = AVAudioSession.sharedInstance()
    switch audioRouteChangeReason {
    case AVAudioSession.RouteChangeReason.newDeviceAvailable.rawValue:
      print("2 headphone plugged in")
      do {
        try audioSession.overrideOutputAudioPort(AVAudioSession.PortOverride.none)
      } catch let error as NSError {
        print("audioSession error: \(error.localizedDescription)")
      }
    case AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue:
      print("2 headphone pulled out")
      do {
        try audioSession.overrideOutputAudioPort(AVAudioSession.PortOverride.speaker)
      } catch let error as NSError {
        print("audioSession error: \(error.localizedDescription)")
      }
    default:
      break
    }
  }
  //end swift 3.0 to 4.0

  // [START refresh_token]
  @objc func tokenRefreshNotification(_ notification: Notification) {
      // change ios
//    if let refreshedToken = InstanceID.instanceID().token() {
//      print("InstanceID token: \(refreshedToken)")
//
//      let val = [refreshedToken] as [String]
//      UserDefaults.standard.set(val, forKey: "token_firebase")
//      UserDefaults.standard.synchronize()
//    }
    InstanceID.instanceID().instanceID { (result, error) in
      if let error = error {
        print("Error fetching remote instange ID: \(error)")
      } else if let result = result {
        print("Remote instance ID token: \(result.token)")
        let refreshedToken = result.token
        let val = [refreshedToken] as [String]
        UserDefaults.standard.set(val, forKey: "token_firebase")
        UserDefaults.standard.synchronize()
      }
    }
    // end change ios
    // Connect to FCM since connection may have failed when attempted before having a token.
    connectToFcm()
  }
  // [END refresh_token]
  // [START connect_to_fcm]
  func connectToFcm() {
    // Won't connect since there is no token
     // change ios
//    guard InstanceID.instanceID().token(withAuthorizedEntity: <#String#>, scope: <#String#>) != nil else {
//      return
//    }
    InstanceID.instanceID().instanceID { (result, error) in
      if let error = error {
        print("Error fetching remote instange ID: \(error)")
      } else if result != nil {
        return
      }
    }
    // Disconnect previous FCM connection if it exists.
   
//    Messaging.messaging().disconnect()
//
//    Messaging.messaging().connect { (error) in
//      if error != nil {
//        print("Unable to connect with FCM. \(error?.localizedDescription ?? "")")
//      } else {
//        print("Connected to FCM.")
//      }
//    }
    // end change ios
  }
  // [END connect_to_fcm]
  func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
    print("Unable to register for remote notifications: \(error.localizedDescription)")
  }

  // This function is added here only for debugging purposes, and can be removed if swizzling is enabled.
  // If swizzling is disabled then this function must be implemented so that the APNs token can be paired to
  // the InstanceID token.
  func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
    print("APNs token retrieved: \(deviceToken)")
    
    //Developer
//    FIRInstanceID.instanceID().setAPNSToken(deviceToken, type: .sandbox)
    if RCT_DEBUG == 1 {
      Messaging.messaging().setAPNSToken(deviceToken, type: .sandbox)
    }else{
      Messaging.messaging().setAPNSToken(deviceToken, type: .prod)
    }
    //Production
    // change ios
    //InstanceID.instanceID().setAPNSToken(deviceToken, type: .prod)
    // end change ios
  }
  
  func removeLocalNotifications(){
    if #available(iOS 10.0, *) {
      let center = UNUserNotificationCenter.current()
//      center.removeAllPendingNotificationRequests() // To remove all pending notifications which are not delivered yet but scheduled.
      center.removeAllDeliveredNotifications() // To remove all delivered notifications
    } else {
      UIApplication.shared.cancelAllLocalNotifications()
    }
  }

  // [START connect_on_active]
  func applicationDidBecomeActive(_ application: UIApplication) {
    connectToFcm()
  }
  // [END connect_on_active]
  // [START disconnect_from_fcm]
  func applicationDidEnterBackground(_ application: UIApplication) {
//    FIRMessaging.messaging().disconnect()
//    print("Disconnected from FCM.")
  }
  // [END disconnect_from_fcm]

  func sendBroadcastHealthTrackingBadge() {
    self.sendEvent(eventName: "updateHealthTrackingBadge", msg: "{}");
  }

  //Broadcast Update Notification

  func sendBroadcastUpdateNoti() {
    self.sendEvent(eventName: "updateNoti", msg: "getdata");
  }

  //Broadcast ActiveUser

  func sendBroadcastActiveUser() {
    self.sendEvent(eventName: "updateActiveUser", msg: "updateActiveUser");
  }

  func sendBroadcastCancelNapas() {
    self.sendEvent(eventName: "cancelNapas", msg: "cancelNapas");
  }

  func sendBroadcastIncoming(data: String) {
    let room = self.getRoom(jsonString: jsonStringVideoCall);
    if roomCancelArray.index(of: room) != nil {
    
    } else {
      roomCancelArray.append(room)
      if(room != "") {
        let jsonDataSendBroadcastCall = "{\"REACT_COMPONENT\":\"" + "OHIncomingCall" + "\", \"REACT_DEFAULT\":" + data + "}";
        OHReactHelper.broadcastData("startActivity", data: String(describing: jsonDataSendBroadcastCall));
      }
    }
  }

  func sendBroadcastIncomingCancel() {
    let room = self.getRoom(jsonString: jsonString);
    if room != "" {
      roomCancelArray.append(room);
      self.sendEvent(eventName: "updateNotiCancel", msg: "updateNotiCancel");
    }
  }

  func sendBroadcastUpdateChat() {
    self.sendEvent(eventName: "updateBadeMess", msg: "getdata");
    self.sendEvent(eventName: "updateBadeMessMain", msg: "getdata");
  }

  func sendBroadcastLogout() {
    self.sendEvent(eventName: "updateLogout", msg: "getdata");
  }
  
  func getRoom(jsonString: String) -> String {
    do {
      var extra = "";
      let dataJson: NSData = jsonString.data(using: String.Encoding.utf8)! as NSData
      let anyObj = try JSONSerialization.jsonObject(with: dataJson as Data, options: [])
      if let jsonResult = anyObj as? [String: Any] {
        if let extraTmp = jsonResult["extra"] as? String {
          extra = extraTmp;
        }
      }
      var room = ""
      let extraJson: NSData = extra.data(using: String.Encoding.utf8)! as NSData
      let anyExtraObj = try JSONSerialization.jsonObject(with: extraJson as Data, options: [])
      if let jsonExtraResult = anyExtraObj as? [String: Any] {
        //room = (jsonExtraResult["from_user"] as? String)!
        //room = try String(describing: (jsonExtraResult["roomID"] as? Int64))
        if let roomTmp = jsonExtraResult["roomID"] as? Int64 {
          room = String(describing: roomTmp);
        }
      }
      return room;
    } catch {
      return String(describing: (countCancleCall + 1 as? Int64));
    }
  }

  func applicationReceivedRemoteMessage(_ remoteMessage: MessagingRemoteMessage) {
    
    print("Message ID FIR Message: \(remoteMessage.appData)")

    do {

      let notification = try OHNotificationBuilder.build(from: remoteMessage.appData)
      jsonString = remoteMessage.appData["data"] as! String

      switch notification.type! {
      case "1",
           "5",
           "7",
           "10",
           "11",
           "16", // KQ CLS
           "18", // Rating Detail
           "23", // Register book doctor visit home
           "24", // Finish book doctor
           "25", // Cancel book doctor
           "26",
           "27",
           "28",  // Noti for book doctor
           "100", // Post
           "101", // Like
           "102", // Comment
           "103", // Follow
           "104", // TagName
           "110", // Birthday
           "300": // BMI PT
              let image = UIImage.init(named: "logo")
//              RNNotificationView.show(withImage: image,
//                                      title: notification.title,
//                                      message: notification.body,
//                                      duration: NotificationStruct.exhibitionDuration, onTap: {
//                                        self.onClickNotificationWith(data: notification.data!)
//              })
              self.setDbNotification(notification: notification);
              self.sendBroadcastUpdateNoti()
              break
      case "301": // BMI COMMENT
        let image = UIImage.init(named: "logo")
//        RNNotificationView.show(withImage: image,
//                                title: notification.title,
//                                message: notification.body,
//                                duration: NotificationStruct.exhibitionDuration, onTap: {
//                                  self.onClickNotificationWith(data: notification.data!)
//        })
        self.setDbNotification(notification: notification);
        self.sendBroadcastUpdateNoti()
        self.sendBroadcastHealthTrackingBadge()
        break
      case "35": // show thong bao co bao nhieu cuoc goi nho
        let image = UIImage.init(named: "logo")
//        RNNotificationView.show(withImage: image,
//                                title: notification.title,
//                                message: notification.body,
//                                duration: NotificationStruct.exhibitionDuration, onTap: {
//                                  self.onClickNotificationWith(data: notification.data!)
//        })
        break
      case "2"  : // Call
        jsonStringVideoCall = remoteMessage.appData["data"] as! String;
        timerIncom = Timer.scheduledTimer(timeInterval: 5, target: self, selector: #selector(timerActionIncom), userInfo: nil, repeats: false)
        self.removeLocalNotifications()
        self.setDbNotification(notification: notification);
        self.sendBroadcastUpdateNoti()
        break
      case "3"  : // End Call
        self.sendBroadcastIncomingCancel()
        break
      case "4"  : // Chat
        let image = UIImage.init(named: "logo")
//        RNNotificationView.show(withImage: image,
//                                title: notification.title,
//                                message: notification.body,
//                                duration: NotificationStruct.exhibitionDuration, onTap: {
//                                  self.onClickNotificationWith(data: notification.data!)
//        });
        self.setDbChat(notification: notification);
        self.sendBroadcastUpdateChat()
        break
      case "6"  :
        let image = UIImage.init(named: "logo")
//        RNNotificationView.show(withImage: image,
//                                title: notification.title,
//                                message: notification.body,
//                                duration: NotificationStruct.exhibitionDuration, onTap: {
//                                  self.onClickNotificationWith(data: notification.data!)
//        })
        self.setDbNotification(notification: notification);
        self.sendBroadcastUpdateNoti()
        self.sendBroadcastCancelNapas()
        break
      case "9"  :
        let image = UIImage.init(named: "logo")
//        RNNotificationView.show(withImage: image,
//                                title: notification.title,
//                                message: notification.body,
//                                duration: NotificationStruct.exhibitionDuration, onTap: {
//                                  self.onClickNotificationWith(data: notification.data!)
//        })
        self.sendBroadcastActiveUser()
        break
      //Logout
      case "15"  :
        self.sendBroadcastLogout()
        break
      default :
        break
      }

    } catch let error as NSError {
      print("Failed to load: \(error)")
    }
  }

  @objc func timerAction() {
    do {
      let notification = try OHNotificationBuilder.build(from: userInfoData)
      if (notification.type == "2"){
        if(jsonStringVideoCall != "") {
          self.sendBroadcastIncoming(data: jsonStringVideoCall)
        }
      } else {
        self.onClickNotificationWith(data: jsonString)
        onClickNoti = false;
      }
      timer.invalidate();
    } catch let error as NSError {
      print("Failed to load: \(error)")
    }
  }

  func onClickNotificationWith(data: String) {
    OHReactHelper.broadcastData("onClickNotification", data: String(describing: data));
  }
  
  @objc func timerActionIncom() {
    if(jsonStringVideoCall != "") {
      self.sendBroadcastIncoming(data: jsonStringVideoCall)
      timerIncom.invalidate()
    }
  }

  func setDbNotification(notification: OHNotification) {

    let currentTime = getCurrentMillis()
    let notificationModel = NotificationModel()
    notificationModel.title = (notification.title != nil)  ? notification.title! : ""
    notificationModel.body = (notification.body != nil)  ? notification.body! : ""
    notificationModel.type = (notification.type != nil)  ? notification.type! : ""
    notificationModel.extra = (notification.extra != nil)  ? notification.extra! : ""
    notificationModel.time = String(currentTime)
    notificationModel.isreaded = "0"
    notificationModel.isseen = "0"

    NotificationModel.insert(notificationModel: notificationModel);
  }

  func setDbChat(notification: OHNotification) {

    do {

      let ohMessages = try OHMessagesBuilder.build(from: notification)
      let messagesModel = MessagesModel()
      messagesModel.roomid = (ohMessages.roomid != nil)  ? ohMessages.roomid! : ""
      messagesModel.id = (ohMessages.id != nil)  ? ohMessages.id! : ""
      messagesModel.text = (ohMessages.text != nil)  ? ohMessages.text! : ""
      messagesModel.createat = (ohMessages.createat != nil)  ? ohMessages.createat! : ""
      messagesModel.userid = (ohMessages.userid != nil)  ? ohMessages.userid! : ""
      messagesModel.username = (ohMessages.username != nil)  ? ohMessages.username! : ""
      messagesModel.useravatar = (ohMessages.useravatar != nil)  ? ohMessages.useravatar! : ""
      messagesModel.userfromid = (ohMessages.userfromid != nil)  ? ohMessages.userfromid! : ""
      messagesModel.userfromname = (ohMessages.userfromname != nil)  ? ohMessages.userfromname! : ""
      messagesModel.userfromavatar = (ohMessages.userfromavatar != nil)  ? ohMessages.userfromavatar! : ""
      messagesModel.image = (ohMessages.image != nil)  ? ohMessages.image! : ""
      messagesModel.isreaded = (ohMessages.isreaded != nil)  ? ohMessages.isreaded! : ""
      messagesModel.type = (ohMessages.type != nil)  ? ohMessages.type! : ""

      MessagesModel.insert(messagesModel: messagesModel);

    } catch let error as NSError {
      print("Failed to load: \(error)")
    }

  }

  func getCurrentMillis()->Int64 {
    return Int64(Date().timeIntervalSince1970 * 1000)
  }

  //MARK:- Handle Local notification
  // Receive Local Notification
  func application(_ application: UIApplication,
                   didReceive notification: UILocalNotification) {
    if let userInfo = notification.userInfo {
      //ActorSDK.sharedActor().diddidReceive: \(messageID)")
      print("didReceive: \(userInfo)")
    }
  }

  func application(_ application: UIApplication,
                          handleActionWithIdentifier identifier: String?,
                          for notification: UILocalNotification,
                          completionHandler: @escaping () -> Swift.Void) {
    if let userInfo = notification.userInfo {
      print("handleActionWithIdentifier: \(userInfo)")
    }
  }

}

// [START ios_10_message_handling]
@available(iOS 10, *)
extension AppDelegate : UNUserNotificationCenterDelegate {
  
  // Receive displayed notifications for iOS 10 devices.
  func userNotificationCenter(_ center: UNUserNotificationCenter,
                              willPresent notification: UNNotification,
                              withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
    let userInfo = notification.request.content.userInfo
    // Print message ID.
    print("userNotificationCenter: \(userInfo)")
    self.receiveRemoteMessage(userInfo: userInfo)
    if let messageID = userInfo[gcmMessageIDKey] {
      print("Message ID app opened: \(messageID)")
    }

    // Print full message.
    print(userInfo)
    
    // Change this to your preferred presentation option
    completionHandler([.alert, .sound])
    self.sendBroadcastUpdateNoti()
  }

  func userNotificationCenter(_ center: UNUserNotificationCenter,
                              didReceive response: UNNotificationResponse,
                              withCompletionHandler completionHandler: @escaping () -> Void) {
    let userInfo = response.notification.request.content.userInfo
    print("userNotificationCenter didReceive: \(userInfo)")
    // Print message ID.
    if let messageID = userInfo[gcmMessageIDKey] {
      print("Message ID click noti: \(messageID)")
    }
    
    //swift 3.0 -> 4.0
    //self.removeLocalNotifications()
    //end swift 3.0 -> 4.0
    
    userInfoData = userInfo;

    if (userInfo["data"] != nil) {
      jsonString = userInfo["data"] as! String;
      do {
        let notification = try OHNotificationBuilder.build(from: userInfoData)
        if (notification.type == "2"){
          jsonStringVideoCall = jsonString;
        }
      } catch let error as NSError {
        print("Failed to load: \(error)");
      }
      timer = Timer.scheduledTimer(timeInterval: 2, target: self, selector: #selector(timerAction), userInfo: nil, repeats: false);
    }

    // Print full message.
    print(userInfo)

    completionHandler()
  }

}

enum OHError: Error {
  // Observe your transformation and extend error cases
  case missingProperty(id: String)
}
