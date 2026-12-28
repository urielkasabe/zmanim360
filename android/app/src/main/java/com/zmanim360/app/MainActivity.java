package com.zmanim360.app;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Plugins propios de la app (deben registrarse antes de super.onCreate).
        registerPlugin(ZmanimAlarmPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
