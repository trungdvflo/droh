//
//  File.swift
//  BasicProject
//
//  Created by DQV on 4/24/17.
//  Copyright © 2017 Facebook. All rights reserved.
//

import Foundation
import UIKit
//import FMDB

class OHNotificationBuilder {
  
  /// Build a notification from raw data
  ///
  /// - Parameter data: Classic notification payload, received from app delegate
  /// - Returns: customized MTNotification
  /// - Throws: error while building a valid MTNotification object
  static func build(from data: [AnyHashable : Any]) throws -> OHNotification {

    do {
      
      let jsonString = data["data"] as! String
      
      let notification = OHNotification(data: jsonString)
      
      let dataJson: NSData = jsonString.data(using: String.Encoding.utf8)! as NSData
      
      let anyObj = try JSONSerialization.jsonObject(with: dataJson as Data, options: [])

      if let jsonResult = anyObj as? [String: Any] {
        notification.title = jsonResult["title"] as? String
        notification.body = jsonResult["body"] as? String
        notification.type = jsonResult["type"] as? String
        notification.extra = jsonResult["extra"] as? String
      }
    
      return notification
      
    } catch {
      return OHNotification(data: "")
      print("executeUpdate fail")
    }
    
  }
}

class OHNotification {

  let data: String?
  var title: String?
  var body: String?
  var type: String?
  var extra: String?
  
  
  init(data: String) {
    //self.alert = alert
    self.data = data
  }
  
}

