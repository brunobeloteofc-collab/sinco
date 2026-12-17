package com.sinco.concurseiro;

import android.os.Bundle;
import android.webkit.CookieManager;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // The bundled app runs at https://localhost while its API is hosted
        // on a different origin. Permit the API's SameSite=None; Secure
        // session cookie in this dedicated WebView so login persists.
        if (bridge != null && bridge.getWebView() != null) {
            CookieManager cookies = CookieManager.getInstance();
            cookies.setAcceptCookie(true);
            cookies.setAcceptThirdPartyCookies(bridge.getWebView(), true);
        }
    }
}
