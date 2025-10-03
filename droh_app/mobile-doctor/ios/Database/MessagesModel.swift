//
//  MessagesModel.swift
//  BasicProject
//
//  Created by DQV on 4/24/17.
//  Copyright © 2017 Facebook. All rights reserved.
//

import Foundation
import UIKit
//import FMDB

class MessagesModel: NSObject {
  
  var roomid:String?
  var id:String?
  var text:String?
  var createat:String?
  var userid:String?
  var username:String?
  var useravatar:String?
  var userfromid:String?
  var userfromname:String?
  var userfromavatar:String?
  var image:String?
  var isreaded:String?
  var type:String?
  
  class func insert(messagesModel: MessagesModel) {
    Utils.database!.open()
    
    let createMoviesTableQuery = "CREATE TABLE IF NOT EXISTS Messages (roomid text, id text, text text, createat text, userid text, username text, useravatar text, userfromid text, userfromname text, userfromavatar text, image text, isreaded text, type text)"
    
    do {
      try Utils.database!.executeUpdate(createMoviesTableQuery, values: nil)
      print("executeUpdate success")
    } catch {
      print("executeUpdate fail")
    }
    
    let sql = "INSERT INTO Messages (roomid, id, text, createat, userid, username, useravatar, userfromid, userfromname, userfromavatar, image, isreaded, type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    Utils.database!.executeUpdate(sql, withArgumentsIn: [(messagesModel.roomid != nil)  ? messagesModel.roomid as Any : "",
                                                         (messagesModel.id != nil)  ? messagesModel.id as Any : "",
                                                         (messagesModel.text != nil)  ? messagesModel.text as Any : "",
                                                         (messagesModel.createat != nil)  ? messagesModel.createat as Any : "",
                                                         (messagesModel.userid != nil)  ? messagesModel.userid as Any : "",
                                                         (messagesModel.username != nil)  ? messagesModel.username as Any : "",
                                                         (messagesModel.useravatar != nil)  ? messagesModel.useravatar as Any : "",
                                                         (messagesModel.userfromid != nil)  ? messagesModel.userfromid as Any : "",
                                                         (messagesModel.userfromname != nil)  ? messagesModel.userfromname as Any : "",
                                                         (messagesModel.userfromavatar != nil)  ? messagesModel.userfromavatar as Any : "",
                                                         (messagesModel.image != nil)  ? messagesModel.image as Any : "",
                                                         (messagesModel.isreaded != nil)  ? messagesModel.isreaded as Any : "",
                                                         (messagesModel.type != nil)  ? messagesModel.type as Any : "",])
    Utils.database!.close()
  }
  
  class func selectAll() -> NSArray {
    Utils.database!.open()
    let sql = "SELECT * FROM Messages"
    let resultSet: FMResultSet! = Utils.database!.executeQuery(sql, withArgumentsIn: [] ) as! FMResultSet
    let messagesModelArray = NSMutableArray()
    if resultSet != nil {
      while resultSet.next() {
        let messagesModel = MessagesModel()
        messagesModel.roomid = resultSet.string(forColumn: "roomid")
        messagesModel.id = resultSet.string(forColumn: "id")
        messagesModel.text = resultSet.string(forColumn: "text")
        messagesModel.createat = resultSet.string(forColumn: "createat")
        messagesModel.userid = resultSet.string(forColumn: "userid")
        messagesModel.username = resultSet.string(forColumn: "username")
        messagesModel.useravatar = resultSet.string(forColumn: "useravatar")
        messagesModel.userfromid = resultSet.string(forColumn: "userfromid")
        messagesModel.userfromname = resultSet.string(forColumn: "userfromname")
        messagesModel.userfromavatar = resultSet.string(forColumn: "userfromavatar")
        messagesModel.image = resultSet.string(forColumn: "image")
        messagesModel.isreaded = resultSet.string(forColumn: "isreaded")
        messagesModelArray.add(messagesModel)
      }
    }
    Utils.database!.close()
    return NSArray(array: messagesModelArray)
  }
  
}
