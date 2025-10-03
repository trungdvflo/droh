//
//  OHEventEmitter.m
//  BasicProject
//
//  Created by OneHealth on 4/11/18.
//  Copyright © 2018 Facebook. All rights reserved.
//

#import "OHEventEmitter.h"

#define EVENT_POST_NAME         @"event_emitted"
#define LOCAL_PUSH_EVENT        @"LocalPushNotification"
@implementation OHEventEmitter

RCT_EXPORT_MODULE();

- (NSArray<NSString *> *)supportedEvents {
  return @[LOCAL_PUSH_EVENT];
}

- (void)startObserving {
  [[NSNotificationCenter defaultCenter] addObserver:self
                                           selector:@selector(didReceiveLocalPushNotification:)
                                               name:EVENT_POST_NAME
                                             object:nil];
}

- (void)stopObserving {
  [[NSNotificationCenter defaultCenter] removeObserver:self];
}


- (void)didReceiveLocalPushNotification:(id)notification {
  [self sendEventWithName:LOCAL_PUSH_EVENT body:@{@"data": @"local push notification"}];
}

+ (void)didReceiveLocalPushNotification:(id)notification {
  [[NSNotificationCenter defaultCenter] postNotificationName:EVENT_POST_NAME
                                                      object:self
                                                    userInfo:notification];
}

@end
