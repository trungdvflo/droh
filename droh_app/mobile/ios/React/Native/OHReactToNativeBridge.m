//
//  CalendarManageBridge.m
//  BasicProject
//
//  Created by DQV on 3/12/17.
//  Copyright © 2017 Facebook. All rights reserved.
//

//#import <Foundation/Foundation.h>

//#import

// OHReactToNativeBridge.m
//#import "RCTBridgeModule.h"
#import "React/RCTBridgeModule.h"

@interface RCT_EXTERN_MODULE(OHReactToNative, NSObject)

RCT_EXTERN_METHOD(sendBroadCast:(NSString*)eventName ohData: (NSString*)ohData )
//broadcastCamera
RCT_EXTERN_METHOD(sendBroadCastWithAction:(NSString*)eventName eventSubName:(NSString*)eventSubName ohData: (NSString*)ohData )

RCT_EXTERN_METHOD(startReactActivity:(NSString*)eventName ohData: (NSString*)ohData )

RCT_EXTERN_METHOD(finishActivity:(NSString*)eventName ohData: (NSString*)ohData )

RCT_EXTERN_METHOD(goHome:(NSString*)eventName ohData: (NSString*)ohData )

RCT_EXTERN_METHOD(replaceActivity:(NSString*)eventName ohData: (NSString*)ohData )

RCT_EXTERN_METHOD(replacePrevious:(NSString*)eventName ohData: (NSString*)ohData )

RCT_EXTERN_METHOD(broadcastData:(NSString*)eventName ohData: (NSString*)ohData )

RCT_EXTERN_METHOD(addEvent:(NSString *)name location:(NSString *)location date:(nonnull NSNumber *)date callback: (RCTResponseSenderBlock)callback);

RCT_EXTERN_METHOD(getTokenNotification: (RCTResponseSenderBlock)callback)

RCT_EXTERN_METHOD(getDeivceId: (RCTResponseSenderBlock)callback)

RCT_EXTERN_METHOD(getDeviceUUID: (RCTResponseSenderBlock)callback)

RCT_EXTERN_METHOD(requestPermission)

RCT_EXTERN_METHOD(checkRecordPermission: (RCTResponseSenderBlock)callback)

RCT_EXTERN_METHOD(checkCameraPermission: (RCTResponseSenderBlock)callback)

RCT_EXTERN_METHOD(checkLocationServiceEnabled: (RCTResponseSenderBlock)callback)

RCT_EXTERN_METHOD(checkPhotoEnabled: (RCTResponseSenderBlock)callback)

RCT_EXTERN_METHOD(gotoSettingPermission)

RCT_EXTERN_METHOD(gotoSettingLocationService)

RCT_EXTERN_METHOD(updateBadge: (NSString) badgenumb)

RCT_EXTERN_METHOD(clearNotification)

RCT_EXTERN_METHOD(toggleFlash)

RCT_EXTERN_METHOD(isSensorAvailableFingerprint: (RCTResponseSenderBlock)callback)

@end
