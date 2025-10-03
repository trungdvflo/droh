//
//  Utils.swift
//  BasicProject
//
//  Created by DQV on 4/21/17.
//  Copyright © 2017 Facebook. All rights reserved.
//

import Foundation
import UIKit
//import FMDB

class Utils: NSObject {
  
  static var database: FMDatabase? = nil
  class func databaseSetup() {
    if database == nil {
      let docsDir = FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask)[0]
      let dpPath = docsDir.appendingPathComponent("LocalDatabase/DoctorOH.db")
      print("dpPath \(dpPath)")
      let file = FileManager.default
      if(!file.fileExists(atPath: dpPath.path)) {
        let dpPathApp = Bundle.main.path(forResource: "DoctorOH", ofType: "db")
        //            print("dpPathApp" + String(dpPathApp))
        do {
          //try file.copyItem(atPath: dpPathApp!, toPath: dpPath.path)
          print("copyItemAtPath success")
        } catch {
          print("copyItemAtPath fail")
        }
      }
      
      do {
        //try file.copyItem(atPath: dpPathApp!, toPath: dpPath.path)
        if (dpPath.path != "") {
          database = FMDatabase(path: dpPath.path)
        }
        print("Loaded database success")
      } catch {
        print("Loaded database fail")
      }

      
      
    }
  }
  
  
}
