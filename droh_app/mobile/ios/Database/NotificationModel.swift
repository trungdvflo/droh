//
//  File.swift
//  BasicProject
//
//  Created by DQV on 4/21/17.
//  Copyright © 2017 Facebook. All rights reserved.
//

import Foundation
import UIKit
//import FMDB

class NotificationModel: NSObject {
  
  var title:String?
  var body:String?
  var type:String?
  var extra:String?
  var time:String?
  var isreaded:String?
  var isseen:String?
  
  class func insert(notificationModel: NotificationModel) {
    Utils.database!.open()
    
    if (Utils.database!.columnExists("isseen", inTableWithName: "Notification") == false) {
      let updateNotiTableQuery = "ALTER TABLE Notification ADD COLUMN isseen TEXT DEFAULT 0"
      do {
        try Utils.database!.executeUpdate(updateNotiTableQuery, values: nil)
        print("executeUpdate success")
      } catch {
        print("executeUpdate fail")
      }
    }
    
    let createNotiTableQuery = "CREATE TABLE IF NOT EXISTS Notification (title text, body text, type text, extra text, time text, isreaded text, isseen text)"
    do {
      try Utils.database!.executeUpdate(createNotiTableQuery, values: nil)
      print("executeUpdate success")
    } catch {
      print("executeUpdate fail")
    }

    
    let sql = "INSERT INTO Notification (title, body, type, extra, time, isreaded, isseen) VALUES (?, ?, ?, ?, ?, ?, ?)"
    Utils.database!.executeUpdate(sql, withArgumentsIn: [notificationModel.title!,
                                                         (notificationModel.body != nil)  ? notificationModel.body as Any : "",
                                                         (notificationModel.type != nil)  ? notificationModel.type as Any : "",
                                                         (notificationModel.extra != nil)  ? notificationModel.extra as Any : "",
                                                         (notificationModel.time != nil)  ? notificationModel.time as Any : "",
                                                         (notificationModel.isreaded != nil)  ? notificationModel.isreaded as Any : "",
                                                         (notificationModel.isseen != nil)  ? notificationModel.isseen as Any : "",
                                                        ])
    Utils.database!.close()
  }
  
  class func selectAll() -> NSArray {
    Utils.database!.open()
    let sql = "SELECT * FROM Notification"
    let resultSet: FMResultSet! = Utils.database!.executeQuery(sql, withArgumentsIn: []) as! FMResultSet
    let notificationModelArray = NSMutableArray()
    if resultSet != nil {
      while resultSet.next() {
        let notificationModel = NotificationModel()
        notificationModel.title = resultSet.string(forColumn: "title")
        notificationModel.body = resultSet.string(forColumn: "body")
        notificationModel.type = resultSet.string(forColumn: "type")
        notificationModel.extra = resultSet.string(forColumn: "extra")
        notificationModel.time = resultSet.string(forColumn: "time")
        notificationModel.isreaded = resultSet.string(forColumn: "isreaded")
        notificationModel.type = resultSet.string(forColumn: "type")
        notificationModel.isseen = resultSet.string(forColumn: "isseen")
        notificationModelArray.add(notificationModel)
      }
    }
    Utils.database!.close()
    return NSArray(array: notificationModelArray)
  }
  
}
