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
import GoogleMaps
import Fabric
import Crashlytics
import AVFoundation
import GoogleMaps
import FBSDKCoreKit
import FacebookCore


@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate, RCTBridgeDelegate, MessagingDelegate{
  func sourceURL(for bridge: RCTBridge!) -> URL! {
    if RCT_DEBUG == 1 {
      //return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index", fallbackResource: nil)
      //return URL(string: "http://localhost:8081/index.bundle?platform=ios&dev=true")
      return URL(string: "http://192.168.2.71:8081/index.bundle?platform=ios&dev=true")
    }else{
      return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
    }
  }

  var window: UIWindow?
  
  let gcmMessageIDKey = "gcm.message_id"

  var rootView: RCTRootView!

  var onClickNoti = false

  var dataNoti = "";
  
  var idNotiLocal = "";

  var timer = Timer();
  
  var timerNotiLocal = Timer();

  var timerRating = Timer();
  var jsonString = "";
  
  
  func application(_ application: UIApplication, open url: URL, sourceApplication: String?, annotation: Any) -> Bool {
    print("url.host:")
    print(url)
    
    let urlHost = String(describing: url)
    
    DispatchQueue.main.asyncAfter(deadline: .now() + 5.0, execute: {
      self.sendEvent(eventName: "getDeepLink", msg: urlHost )
    })
    
    return RCTLinkingManager.application(application, open: url, sourceApplication: sourceApplication, annotation: annotation)
  }

    func initParams(_ launchOptions: [UIApplication.LaunchOptionsKey : Any]? ) {

        GMSServices.provideAPIKey("AIzaSyB6W-dTQFFOnpuMoAjb0P9KseYRqVm7kXM")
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
        NotificationCenter.default.addObserver(self, selector: #selector(self.reactViewDidLoad(_:)), name: NSNotification.Name(rawValue: OH_BROADCAST_EVENT), object: nil)

        if Utils.database == nil {
          Utils.databaseSetup()
        }

        //Set Badge = nil
        UIApplication.shared.applicationIconBadgeNumber = 0

  }

  //Broadcast
  func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey : Any] = [:]) -> Bool {
    let handled = ApplicationDelegate.shared.application(app, open: url, options: options)
    return handled
  }
  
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
    // Called as part of the transition from the background to the inactive state; here you can undo many of the changes made on entering the background.
    self.sendBroadcastUpdateNoti();
    self.sendBroadcastLockScreen();
  }

  func applicationWillTerminate(_ application: UIApplication) {
    // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
  }

  //Firebase

  //func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplicationLaunchOptionsKey: Any]?) -> Bool
  func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey : Any]?) -> Bool{
    self.initParams(launchOptions)
    
    RNSplashScreen.show();
    
    ApplicationDelegate.shared.application(application, didFinishLaunchingWithOptions: launchOptions)
    #if RELEASE
      Fabric.with([Crashlytics.self])
    #endif
    // Register for remote notifications. This shows a permission dialog on first run, to
    // show the dialog at a more appropriate time move this registration accordingly.
    // [START register_for_notifications]
    // Use Firebase library to configure APIs
    FirebaseApp.configure()
    
    for family in UIFont.familyNames {
      print("\(family)")
      
      for name in UIFont.fontNames(forFamilyName: family) {
        print("   \(name)")
      }
    }
    
    self.sendBroadcastLockScreen();

    if #available(iOS 10.0, *) {

      // For iOS 10 display notification (sent via APNS)
      UNUserNotificationCenter.current().delegate = self as UNUserNotificationCenterDelegate

      let authOptions: UNAuthorizationOptions = [.alert, .badge, .sound]
      UNUserNotificationCenter.current().requestAuthorization(
        options: authOptions,
        completionHandler: {_, _ in })
      
      // For iOS 10 data message (sent via FCM)
      // deprecated
      //Messaging.messaging().remoteMessageDelegate = self
      Messaging.messaging().delegate = self
    } else {
      let settings: UIUserNotificationSettings =
        UIUserNotificationSettings(types: [.alert, .badge, .sound], categories: nil)
      application.registerUserNotificationSettings(settings)
    }

    application.registerForRemoteNotifications()

    // [END register_for_notifications]
    // deprecated
//    if let token = InstanceID.instanceID().token() {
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

    // [START add_token_refresh_observer]
    // Add observer for InstanceID token refresh callback.
    // fix problem
//    NotificationCenter.default.addObserver(self,
//                                           selector: #selector(self.tokenRefreshNotification),
//                                           name: .firInstanceIDTokenRefresh,
//                                           object: nil)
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

//    NotificationCenter.default.addObserver(self,
//                                           selector: #selector(self.audioRouteChangeListener(_:)),
//                                           name: NSNotification.Name.AVAudioSession.routeChangeNotification,
//                                           object: nil)
    
//    let notificationCenter = NotificationCenter.default
//    notificationCenter.addObserver(self, selector: #selector(handleInterruption), name: .AVAudioSessionInterruption, object: nil)
    
//    NotificationCenter.default.addObserver(self, selector: #selector(handleInterruption(_:)), name: AVAudioSession.interruptionNotification, object: nil)
    
    NotificationCenter.default.addObserver(self, selector: #selector(self.audioRouteChangeListener(_:)), name: AVAudioSession.interruptionNotification, object: nil)
    
    // END Broadcast Listen Headset

    return true

  }

  // [START receive_message]
//  func application(_ application: UIApplication, didReceiveRemoteNotification userInfo: [AnyHashable: Any]) {
//    // If you are receiving a notification message while your app is in the background,
//    // this callback will not be fired till the user taps on the notification launching the application.
//    // TODO: Handle data of notification
//    // Print message ID.
//    if let messageID = userInfo[gcmMessageIDKey] {
//      print("Message ID: \(messageID)")
//    }
//
//    // Print full message.
//    print(userInfo)
//  }

  func application(_ application: UIApplication, didReceiveRemoteNotification userInfo: [AnyHashable: Any],
                   fetchCompletionHandler completionHandler: @escaping (UIBackgroundFetchResult) -> Void) {
    // If you are receiving a notification message while your app is in the background,
    // this callback will not be fired till the user taps on the notification launching the application.
    // TODO: Handle data of notification
    // Print message ID.
    if let messageID = userInfo[gcmMessageIDKey] {
      print("Message ID content_available: \(messageID)")
    }

    // Print full message.
    print(userInfo)

    completionHandler(UIBackgroundFetchResult.newData)

    // Let FCM know about the message for analytics etc.
    Messaging.messaging().appDidReceiveMessage(userInfo)
  }
  
  // [END receive_message]
  // [START refresh_token]
  @objc func tokenRefreshNotification(_ notification: Notification) {
    // deprecated
//    if let refreshedToken = InstanceID.instanceID().token() {
//      print("InstanceID token: \(refreshedToken)")
//
//      let val = [refreshedToken] as [String]
//      UserDefaults.standard.set(val, forKey: "token_firebase")
//      UserDefaults.standard.synchronize()
//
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

    // Connect to FCM since connection may have failed when attempted before having a token.
    connectToFcm()
  }
  // [END refresh_token]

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

  // [START connect_to_fcm]
  func connectToFcm() {
    // Won't connect since there is no token
    //deprecated
//    guard InstanceID.instanceID().token() != nil else {
//      return
//    }
    InstanceID.instanceID().instanceID { (result, error) in
      if let error = error {
        print("Error fetching remote instange ID: \(error)")
      } else if result != nil {
        return
      }
    }

//
//    // Disconnect previous FCM connection if it exists.
//    Messaging.messaging().disconnect()
//
//    Messaging.messaging().connect { (error) in
//      if error != nil {
//        print("Unable to connect with FCM. \(error?.localizedDescription ?? "")")
//      } else {
//        print("Connected to FCM.")
//      }
//    }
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
    
    if RCT_DEBUG == 1 {
      Messaging.messaging().setAPNSToken(deviceToken, type: .sandbox)
    }else{
      Messaging.messaging().setAPNSToken(deviceToken, type: .prod)
    }

    //Dev
    //deprecated
    //InstanceID.instanceID().setAPNSToken(deviceToken, type: .sandbox)
//    Messaging.messaging().setAPNSToken(deviceToken, type: .sandbox)
    //Prod
//    FIRInstanceID.instanceID().setAPNSToken(deviceToken, type: .prod)

  }

  // [START connect_on_active]
  func applicationDidBecomeActive(_ application: UIApplication) {
    connectToFcm()
    AppEvents.activateApp()
  }
  // [END connect_on_active]
  // [START disconnect_from_fcm]
  func applicationDidEnterBackground(_ application: UIApplication) {
    //deprecated
    //Messaging.messaging().disconnect()
    Messaging.messaging().shouldEstablishDirectChannel = false
    print("Disconnected from FCM.")
  }
  // [END disconnect_from_fcm]
  
  //Broadcast Update Notification
  
  func sendBroadcastLockScreen() {
    self.sendEvent(eventName: "lockScreen", msg: "{}");
  }

  func sendBroadcastHealthTrackingBadge() {
    self.sendEvent(eventName: "updateHealthTrackingBadge", msg: "{}");
  }

  //Broadcast Update Notification

  func sendBroadcastUpdateNoti() {
    self.sendEvent(eventName: "updateNotiHome", msg: "getdata");
    self.sendEvent(eventName: "updateNoti", msg: "getdata");
    self.sendEvent(eventName: "updateBalance", msg: "{}");
  }

  func sendBroadcastCancelPayment() {
    self.sendEvent(eventName: "cancelPayment", msg: "cancelPayment");
  }

  func sendBroadcastIncoming(data: String) {

    let jsonData = "{\"REACT_COMPONENT\":\"" + "OHIncomingCall" + "\", \"REACT_DEFAULT\":" + data + "}";
    OHReactHelper.broadcastData("startActivity", data: String(describing: jsonData));

  }

  func sendBroadcastIncomingCancel() {

    self.sendEvent(eventName: "updateNotiCancel", msg: "updateNotiCancel");

  }

  func sendBroadcastUpdateChat() {
    self.sendEvent(eventName: "updateBadeMess", msg: "getdata");
    self.sendEvent(eventName: "updateBadeMessMain", msg: "getdata");
    self.sendEvent(eventName: "updateBadeMessChatHeads", msg: "getdata");
    self.sendEvent(eventName: "showChatHeads", msg: "{\"showContent\": false}");
  }

  func sendBroadcastLogout() {
    self.sendEvent(eventName: "updateLogout", msg: "getdata");
  }
  
//  func application(received remoteMessage: MessagingRemoteMessage) {
//
//    print("Message ID FIR Message: \(remoteMessage.appData)")
//
//    do {
//
//        let notification = try OHNotificationBuilder.build(from: remoteMessage.appData);
//        jsonString = remoteMessage.appData["data"] as! String;
//
//          print("applicationReceivedRemoteMessage.")
//
//          switch notification.type! {
//              //Thong tin
//              case "1",
//                   "5", //Toa thuo
//              "7", //Coupon
//              "8", //CLS
//              "10", //Nhan cau hoi
//              "11", //Nhan cau tra loi
//              "13", //Thanh toan toa thuoc
//              "14", //Thanh toan CLS
//              "16", //KQ CLS
//              "17", //1Pay
//              "20", //callback to doctor
//              "21", //OneHealth Card
//              "23", //Thông báo đăng kí lich khám - case nay k can
//              "24", //Bác sĩ xác nhận lịch khám tai nha.
//              "25", //Hủy lịch kham.
//              "26", //Hoàn tất khám tai nha.
//              "27", //Trả tiền lại do hủy cuộc khám.
//              "30", //Thanh toán thành công trả trước gói dich vụ.
//              "31", //Xác nhận gói dich vụ từ admin.
//              "32", //Hủy từ admin
//              "33", //Hoàn thành gói khám dịch vụ
//              "36", //Đăng ký khám tại nhà - Bác sĩ Refer
//              "37", // Admin Huy Toa Thuoc
//              "200", // Apply Promotion
//              "201", // Point History
//              "300", // BMI PT
//              "700",  // Drug -
//              "701",  // Drug -
//              "702",  // Drug -
//              "703",  // Drug -
//              "705", // Lixi
//              "704":  // Drug -
//                let image = UIImage.init(named: "logo")
//                RNNotificationView.show(withImage: image,
//                                        title: notification.title,
//                                        message: notification.body,
//                                        duration: NotificationStruct.exhibitionDuration, onTap: {
//                                          self.onClickNotificationWith(data: notification.data!)
//                })
//                self.sendBroadcastUpdateNoti()
//                break
//          case "301":  // BMI COMMENT
//                let image = UIImage.init(named: "logo")
//                RNNotificationView.show(withImage: image,
//                                        title: notification.title,
//                                        message: notification.body,
//                                        duration: NotificationStruct.exhibitionDuration, onTap: {
//                                          self.onClickNotificationWith(data: notification.data!)
//                })
//                self.sendBroadcastUpdateNoti()
//                self.sendBroadcastHealthTrackingBadge()
//                break
//                //Báo bác sĩ đã online
//          case "34":
//            let image = UIImage.init(named: "logo")
//              RNNotificationView.show(withImage: image,
//                                      title: notification.title,
//                                      message: notification.body,
//                                      duration: NotificationStruct.exhibitionDuration, onTap: {
//                                        self.onClickNotificationWith(data: notification.data!)
//              })
//              self.sendBroadcastUpdateNoti()
//              break
//          case "38": // Đặt khám tại bệnh viện - Đã đăng ký
//            let image = UIImage.init(named: "logo")
//            RNNotificationView.show(withImage: image,
//                                    title: notification.title,
//                                    message: notification.body,
//                                    duration: NotificationStruct.exhibitionDuration, onTap: {
//                                      self.onClickNotificationWith(data: notification.data!)
//            })
//            self.sendBroadcastUpdateNoti();
//            self.notificationLocal(notifi: notification); // Set Reminder
//            break
//            //Cuoc goi
//            case "2"  :
//              self.sendBroadcastIncoming(data: jsonString)
//              self.sendBroadcastUpdateNoti()
//              break
//            //Huy cuoc goi
//            case "3"  :
//              self.sendBroadcastIncomingCancel()
//              break
//            //Chat
//            case "4"  :
//              let image = UIImage.init(named: "logo")
//              RNNotificationView.show(withImage: image,
//                                      title: notification.title,
//                                      message: notification.body,
//                                      duration: NotificationStruct.exhibitionDuration, onTap: {
//                                        self.onClickNotificationWith(data: notification.data!)
//              });
//              self.sendBroadcastUpdateChat()
//              break
//            //Napas
//            case "6"  :
//              let image = UIImage.init(named: "logo")
//              RNNotificationView.show(withImage: image,
//                                      title: notification.title,
//                                      message: notification.body,
//                                      duration: NotificationStruct.exhibitionDuration, onTap: {
//                                        self.onClickNotificationWith(data: notification.data!)
//              })
//              self.sendBroadcastUpdateNoti()
//              break
//            //Logout
//            case "15"  :
//              self.sendBroadcastLogout()
//              break
//
//            //Show Rating Doctor
//            case "29"  :
//              let image = UIImage.init(named: "logo")
//              RNNotificationView.show(withImage: image,
//                                      title: notification.title,
//                                      message: notification.body,
//                                      duration: NotificationStruct.exhibitionDuration);
//
//              let jsonStringTmp = remoteMessage.appData["data"] as! String
//              jsonString = jsonStringTmp;
//
//              self.sendBroadcastUpdateNoti();
//              timerRating = Timer.scheduledTimer(timeInterval: 5, target: self, selector: #selector(timerRatingAction), userInfo: nil, repeats: false);
//              break
//
//          //Social Network
//          case "100", //Post
//               "101", //Like
//               "102", //Comment
//               "103", //Follow
//               "104", // mention(tag) user
//               "110": // birthday
//
//            let image = UIImage.init(named: "logo")
//            RNNotificationView.show(withImage: image,
//                                    title: notification.title,
//                                    message: notification.body,
//                                    duration: NotificationStruct.exhibitionDuration, onTap: {
//                                      self.onClickNotificationWith(data: notification.data!)
//            })
//            self.sendBroadcastUpdateNoti();
//            break
//            default :
//              break
//        }
//    } catch let error as NSError {
//      print("Failed to load: \(error)")
//    }
//  }
  
  
  func notificationLocal(notifi: OHNotification){
    let sdata = (notifi.extra != nil)  ? notifi.extra! : "";
    OHReactHelper.broadcastData("createReminder", data: String(describing: sdata));
  }

  func processTakeBlood(notifi: OHNotification){
    let sdata = (notifi.extra != nil)  ? notifi.extra! : "";
    OHReactHelper.broadcastData("processTakeBlood", data: String(describing: sdata));
  }
  
  @objc func timerRatingAction() {
    self.onBroadcastRating(data: jsonString)
    timerRating.invalidate()
  }

  func onBroadcastRating(data: String) {
    OHReactHelper.broadcastData("onClickNotification", data: String(describing: data));
  }

  @objc func timerAction() {
    print("timerAction(): -------------------------- ");
    self.onClickNotificationWith(data: dataNoti)
    onClickNoti = false;
    timer.invalidate()
  }
  
  @objc func timerActionNotiLocal() {
    self.sendEvent(eventName: "LocalPushNotification", msg: idNotiLocal )
      timerNotiLocal.invalidate()
  }

  func onClickNotificationWith(data: String) {
      print("onClickNotificationWith(data: String): -------------------------- ");
      OHReactHelper.broadcastData("onClickNotification", data: String(describing: data));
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

    public func application(_ application: UIApplication,
                            handleActionWithIdentifier identifier: String?,
                            for notification: UILocalNotification,
                            completionHandler: @escaping () -> Swift.Void) {
        if let userInfo = notification.userInfo {
            print("handleActionWithIdentifier: \(userInfo)")
        }
    }
}

@available(iOS 10, *)
extension AppDelegate: UNUserNotificationCenterDelegate {
  
  func receiveRemoteMessage(userInfo: [AnyHashable: Any]){
    do {
      
      if (userInfo["data"] == nil) {
          if let id = userInfo["id"] {
            let idStr = String(describing: id);
            self.sendEvent(eventName: "LocalPushNotificationOpen", msg: idStr )
            return;
          }
      }
      
      let notification = try OHNotificationBuilder.build(from: userInfo);
      jsonString = userInfo["data"] as! String;
      
      switch notification.type! {
      //Thong tin
      case "1",
           "5", //Toa thuo
      "7", //Coupon
      "8", //CLS
      "10", //Nhan cau hoi
      "11", //Nhan cau tra loi
      "13", //Thanh toan toa thuoc
      "14", //Thanh toan CLS
      "16", //KQ CLS
      "17", //1Pay
      "20", //callback to doctor
      "21", //OneHealth Card
      "23", //Thông báo đăng kí lich khám - case nay k can
      "24", //Bác sĩ xác nhận lịch khám tai nha.
      "25", //Hủy lịch kham.
      "26", //Hoàn tất khám tai nha.
      "27", //Trả tiền lại do hủy cuộc khám.
      "30", //Thanh toán thành công trả trước gói dich vụ.
      "31", //Xác nhận gói dich vụ từ admin.
      "32", //Hủy từ admin
      "33", //Hoàn thành gói khám dịch vụ
      "36", //Đăng ký khám tại nhà - Bác sĩ Refer
      "37", // Admin Huy Toa Thuoc
      "200", // Apply Promotion
      "201", // Point History
      "300", // BMI PT
      "700",  // Drug -
      "701",  // Drug -
      "702",  // Drug -
      "703",  // Drug -
      "705", // Lixi
      "704",  // Drug -
      "1001", //  Collect Payment
      "1002", //  Collect Payment
      "1003": //  Collect Payment
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        })
        self.sendBroadcastUpdateNoti()
        break
      case "400":  //  Take Blood
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        })
        self.sendBroadcastUpdateNoti()
        self.processTakeBlood(notifi: notification);
        break
      case "301":  // BMI COMMENT
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        })
        self.sendBroadcastUpdateNoti()
        self.sendBroadcastHealthTrackingBadge()
        break
      //Báo bác sĩ đã online
      case "34":
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        })
        self.sendBroadcastUpdateNoti()
        break
      case "38": // Đặt khám tại bệnh viện - Đã đăng ký
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        })
        self.sendBroadcastUpdateNoti();
        self.notificationLocal(notifi: notification); // Set Reminder
        break
      //Cuoc goi
      case "2"  :
        self.sendBroadcastIncoming(data: jsonString)
        self.sendBroadcastUpdateNoti()
        break
      //Huy cuoc goi
      case "3"  :
        self.sendBroadcastIncomingCancel()
        break
      //Chat
      case "4"  :
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        });
        self.sendBroadcastUpdateChat()
        break
      //Napas
      case "6"  :
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        })
        self.sendBroadcastUpdateNoti()
        break
      //Logout
      case "15"  :
        self.sendBroadcastLogout()
        break
        
      //Show Rating Doctor
      case "29"  :
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration);

        let jsonStringTmp = userInfo["data"] as! String
        jsonString = jsonStringTmp;

        self.sendBroadcastUpdateNoti();
        timerRating = Timer.scheduledTimer(timeInterval: 5, target: self, selector: #selector(timerRatingAction), userInfo: nil, repeats: false);
        break
        
      //Social Network
      case "100", //Post
      "101", //Like
      "102", //Comment
      "103", //Follow
      "104", // mention(tag) user
      "110": // birthday
        
        let image = UIImage.init(named: "logo")
        RNNotificationView.show(withImage: image,
                                title: notification.title,
                                message: notification.body,
                                duration: NotificationStruct.exhibitionDuration, onTap: {
                                  self.onClickNotificationWith(data: notification.data!)
        })
        self.sendBroadcastUpdateNoti();
        break
      default :
        break
      }
    } catch let error as NSError {
      print("Failed to load: \(error)")
    }
  }
  
  func userNotificationCenter(_ center: UNUserNotificationCenter,
                              willPresent notification: UNNotification,
                              withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
    let userInfo = notification.request.content.userInfo
    let id = notification.request.identifier
    print("Received notification with ID = \(id)")
    self.receiveRemoteMessage(userInfo: userInfo)
    //Print message ID.
    if let messageID = userInfo[gcmMessageIDKey] {
      print("Message ID app opened: \(messageID)")
    }

    // Print full message.
    print("notification__: \(String(describing: userInfo["data"]))")
    print(userInfo)
    completionHandler([.alert, .sound])
    self.sendBroadcastUpdateNoti()
    if let id = userInfo["id"] {
      let idStr = String(describing: id);
      self.sendEvent(eventName: "LocalPushNotificationOpen", msg: idStr )
    }
  }
  
  func userNotificationCenter(_ center: UNUserNotificationCenter,
                              didReceive response: UNNotificationResponse,
                              withCompletionHandler completionHandler: @escaping () -> Void) {
    
    if response.notification.request.identifier == "Local Notification" {
      print("Handling notifications with the Local Notification Identifier")
    }
    
    let userInfo = response.notification.request.content.userInfo
    // Print message ID.
    if let messageID = userInfo[gcmMessageIDKey] {
      print("Message ID click noti: \(messageID)")
    }

    if (userInfo["data"] != nil) {
      dataNoti = userInfo["data"] as! String
      timer = Timer.scheduledTimer(timeInterval: 5, target: self, selector: #selector(timerAction), userInfo: nil, repeats: false)
    }

    // Print full message.
    print(userInfo)

    if let id = userInfo["id"] {
      idNotiLocal = String(describing: id);
      timerNotiLocal = Timer.scheduledTimer(timeInterval: 5, target: self, selector: #selector(timerActionNotiLocal), userInfo: nil, repeats: false);
    }
    
    completionHandler()
  }

}

enum OHError: Error {
  // Observe your transformation and extend error cases
  case missingProperty(id: String)
}
