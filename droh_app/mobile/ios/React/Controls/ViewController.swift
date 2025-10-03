//
//  ViewController.swift
//  BasicProject
//
//  Created by DQV on 3/13/17.
//  Copyright © 2017 Facebook. All rights reserved.
//

import UIKit

var statusBarIsHidden = true

class ViewController: UIViewController {
  
  var viewBarStatus: UIView!


  
  override func viewDidLoad() {
    super.viewDidLoad()
    
    
    //self.viewBarStatus = UIView(frame: CGRectMake(0, -20, UIScreen.main.bounds.size.width, 20))
    
//    self.viewBarStatus = UIView(frame: CGRect(x: 0, y: -20, width: UIScreen.main.bounds.size.width, height: 20))
//    
//    view.addSubview(self.viewBarStatus)
    
    //CGRect(x: 0, y: 0, width: 100, height: 100)
    
//    self = viewBarStatus;
//    
//    
//    self.viewBarStatus.backgroundColor = RRNavigationBarParameter.sharedInstance.currentTheme.toColor().statusBar
//    
//    self.addSubview(self.viewBarStatus)
//    
    // Do any additional setup after loading the view, typically from a nib.
    
  }
  
  override func didReceiveMemoryWarning() {
    super.didReceiveMemoryWarning()
    // Dispose of any resources that can be recreated.
  }
  
  override var preferredStatusBarStyle: UIStatusBarStyle {
    return .lightContent
  }
  
  override func viewWillAppear(_ animated: Bool) {
    super.viewWillAppear(animated)
    
//    self.viewBarStatus = UIView(frame: CGRect(x: 0, y: -20, width: UIScreen.main.bounds.size.width, height: 20))
//    self.viewBarStatus.backgroundColor = UIColor.init(red: CGFloat(57) / 255.0,
//                                                      green: CGFloat(180) / 255.0,
//                                                      blue: CGFloat(90) / 255.0,
//                                                      alpha: 1
//                                                      )
//      //red: 57f/255f, green: 180f/255f, blue: 90f/255f, alpha: 1)
//    
//    view.addSubview(self.viewBarStatus)
    
    view.frame = CGRect(x: 0, y: 0, width: UIScreen.main.bounds.size.width, height: UIScreen.main.bounds.size.height)
    
    
//    view.View.Frame = intermediateView.View.Bounds;
//    view.View.AutoresizingMask = UIViewAutoresizingFlexibleHeight | UIViewAutoresizingFlexibleWidth;

    
  }
  
  override func viewWillDisappear(_ animated: Bool) {
    super.viewWillDisappear(animated)
  }
  
//  override var prefersStatusBarHidden: Bool {
//    return true
//  }
  
   
}
