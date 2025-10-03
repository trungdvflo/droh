package com.basicproject.notification;

import com.google.firebase.iid.FirebaseInstanceId;
import com.google.firebase.iid.FirebaseInstanceIdService;

/**
 * Created by DQV on 23/03/2017.
 */
public class OHFirebaseInstanceIDService extends FirebaseInstanceIdService {
    private static final String TAG = "OHFirebaseInstanceIDService";

    /**
     * Called if InstanceID token is updated. This may occur if the security of
     * the previous token had been compromised. Note that this is called when the InstanceID token
     * is initially generated so this is where you would retrieve the token.
     */
    // [START refresh_token]
    @Override
    public void onTokenRefresh() {
        // Get updated InstanceID token.
        String refreshedToken = FirebaseInstanceId.getInstance().getToken();
        //Log.d(TAG, "Refreshed token: " + refreshedToken);
//        ActorSDK.sharedActor().getMessenger().setFirebasePushToken(refreshedToken, new CommandCallback<String>() {
//            @Override
//            public void onResult(String res) {
//                //Log.d(TAG, "onResult: "+res);
////                ActorSDK.sharedActor().getMessenger().getPreferences().putString(MomoConstants.KEY_FIREBASE_TOKEN, refreshedToken);
//            }
//
//            @Override
//            public void onError(Exception e) {
//
//            }
//        });
    }
}
