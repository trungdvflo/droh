//
//  OHEventEmitter.h
//  BasicProject
//
//  Created by OneHealth on 4/11/18.
//  Copyright © 2018 Facebook. All rights reserved.
//

#import <Foundation/Foundation.h>
#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

@interface OHEventEmitter :  RCTEventEmitter <RCTBridgeModule>

+ (void)didReceiveLocalPushNotification:(id)notification;

@end
