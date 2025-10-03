//
//  MessagesTmpModel.swift
//  BasicProject
//
//  Created by DQV on 4/24/17.
//  Copyright © 2017 Facebook. All rights reserved.
//

import Foundation
import UIKit
//import FMDB

class OHMessagesBuilder {
  
  /// Build a notification from raw data
  ///
  /// - Parameter data: Classic notification payload, received from app delegate
  /// - Returns: customized MTNotification
  /// - Throws: error while building a valid MTNotification object
  static func build(from data: OHNotification) throws -> OHMessages {
    
    let messages = OHMessages()

    do {

      let jsonExtraString = data.extra!
      let dataExtraJson: NSData = jsonExtraString.data(using: String.Encoding.utf8)! as NSData
      let jsonExtraObj = try JSONSerialization.jsonObject(with: dataExtraJson as Data, options: [])
      
      if let jsonExtraResult = jsonExtraObj as? [String: Any] {
        //let jsonUserFromResult = jsonExtraResult["userFrom"] as? [String: Any]
        
        let jsonUserFromObj = jsonExtraResult["userFrom"] as? [String: Any]
        
        if let jsonUserFromResult = jsonUserFromObj {
          messages.userid = jsonUserFromResult["username"] as? String
          let stringTo1 = jsonUserFromResult["first_name"] as? String
          let stringTo2 = jsonUserFromResult["last_name"] as? String
          let usernameTo = ((stringTo1 != nil) ? stringTo1! : "") + " " + ((stringTo2 != nil) ? stringTo2! : "")
          messages.username = usernameTo
          messages.useravatar = jsonUserFromResult["avatar"] as? String
          
          messages.userfromid = jsonUserFromResult["username"] as? String
          let stringFrom1 = jsonUserFromResult["first_name"] as? String
          let stringFrom2 = jsonUserFromResult["last_name"] as? String
          let usernameFrom = ((stringFrom1 != nil) ? stringFrom1! : "") + " " + ((stringFrom2 != nil) ? stringFrom2! : "")
          messages.userfromname = usernameFrom
          messages.userfromavatar = jsonUserFromResult["avatar"] as? String
        }
        
        messages.roomid = jsonExtraResult["roomId"] as? String
        messages.id = jsonExtraResult["id"] as? String
        messages.image = jsonExtraResult["image"] as? String
        
        messages.text = data.body
        messages.isreaded = "0"
        messages.type =  jsonExtraResult["type"] as? String
        
        let time_str = jsonExtraResult["createdAt"] as? String
        let dataFormatter = DateFormatter()
        dataFormatter.dateFormat = "yyyy'-'MM'-'dd'T'HH':'mm':'ss.SSS'Z'"
        dataFormatter.timeZone = NSTimeZone(name: "UTC")! as TimeZone
        let date = dataFormatter.date(from: time_str!)
        
        let dateMilli = (date?.timeIntervalSince1970)!;
        let dateMilliReplace = dateMilli.description.replacingOccurrences(of: ".", with: "")
        
        messages.createat = dateMilliReplace
        
        }
      
    } catch {
      print("executeUpdate fail")
    }

    return messages
    
  }
}

class OHMessages {
  
  var roomid: String?
  var id: String?
  var text: String?
  var createat: String?
  var userid: String?
  var username: String?
  var useravatar: String?
  var userfromid: String?
  var userfromname: String?
  var userfromavatar: String?
  var image: String?
  var isreaded: String?
  var type: String?
  
  init() {
  }
  
}
