package com.kut.bozkirefsanesi;

import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Looper;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.widget.Button;
import android.widget.LinearLayout;

import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.ShadowActivity;
import org.robolectric.shadows.ShadowContentResolver;
import org.robolectric.shadows.ShadowToast;
import org.robolectric.shadows.ShadowWebView;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;

/** Kabuğun Java tarafı, gerçek Android 8, 9, 10, 11 ve 14 sınıflarıyla (Robolectric). WebView'ın kendisi burada sahtedir. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = {26, 28, 29, 30, 34})
public class KabukTest {
    static final byte[] PNG = {(byte) 137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3};
    static final String B64 = Base64.encodeToString(PNG, Base64.NO_WRAP);

    @Before
    public void surum() { webView("131.0.6778.39"); }

    static void webView(String ad) {
        PackageInfo p = new PackageInfo();
        p.packageName = "com.google.android.webview";
        p.versionName = ad;
        ShadowWebView.setCurrentWebViewPackage(p);
    }
    static byte[] oku(InputStream i) throws Exception {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[65536];
        for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n);
        return o.toByteArray();
    }
    static ViewGroup kutu(Activity a) { return (ViewGroup) ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0); }
    static WebView web(Activity a) { return (WebView) kutu(a).getChildAt(0); }
    static void bosalt() { shadowOf(Looper.getMainLooper()).idle(); }

    @Test
    public void acilirDururKapanir() {
        ActivityController<MainActivity> c = Robolectric.buildActivity(MainActivity.class).setup();
        WebView w = web(c.get());
        assertEquals(MainActivity.SAYFA, shadowOf(w).getLastLoadedUrl());
        assertTrue(w.getSettings().getJavaScriptEnabled() && w.getSettings().getDomStorageEnabled());
        assertNotNull(shadowOf(w).getJavascriptInterface("KutUygulama"));
        c.pause();
        assertTrue(shadowOf(w).wasOnPauseCalled());
        c.stop().start().resume();
        assertTrue(shadowOf(w).wasOnResumeCalled());
        c.pause().stop().destroy();
        assertTrue(shadowOf(w).wasDestroyCalled());
    }

    @Test
    public void eskiWebViewUyarirAmaDenetir() {
        webView("95.0.4638.74");
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        LinearLayout l = (LinearLayout) kutu(a).getChildAt(0);
        ((Button) l.getChildAt(2)).performClick();
        assertTrue(shadowOf(a).getNextStartedActivity().getDataString().endsWith("id=com.google.android.webview"));
        ((Button) l.getChildAt(3)).performClick();
        assertEquals(MainActivity.SAYFA, shadowOf(web(a)).getLastLoadedUrl());
        assertEquals(131, MainActivity.anaSurum("131.0.6778.39"));
        assertEquals(0, MainActivity.anaSurum("bilinmiyor"));
        assertEquals(0, MainActivity.anaSurum(null));
    }

    @Test
    public void dosyalarIceridenGelirDisariKapali() throws Exception {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        Dosyalar d = new Dosyalar(a.getAssets());
        WebResourceResponse r = d.ver(Uri.parse(MainActivity.SAYFA + "&q=low"));
        String h = new String(oku(r.getData()), "UTF-8");
        assertEquals(200, r.getStatusCode());
        assertEquals("text/html", r.getMimeType());
        assertTrue(h.contains("KutUygulama") && h.contains("Bozkır Efsanesi"));
        for (String f : a.getAssets().list("oyun/assets")) {
            WebResourceResponse q = d.ver(Uri.parse("https://" + Dosyalar.HOST + "/oyun/assets/" + f));
            assertEquals(f, 200, q.getStatusCode());
            assertEquals(f, f.endsWith("css") ? "text/css" : "text/javascript", q.getMimeType());
        }
        for (String u : new String[]{"https://example.com/oyun/index.html", "https://" + Dosyalar.HOST + "/oyun/../x", "https://" + Dosyalar.HOST + "/oyun/yok.js", "https://" + Dosyalar.HOST + "/favicon.ico"})
            assertEquals(u, 404, d.ver(Uri.parse(u)).getStatusCode());
    }

    @Test
    public void kayitAynasi() throws Exception {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        Kopru k = new Kopru(a);
        k.yaz("kut-kayit", "{\"ad\":\"Yiğit\",\"ş\":\"\\n<&>\"}");
        k.yaz("b", "1");
        k.sil("b");
        k.yaz(null, "x");
        org.json.JSONObject o = new org.json.JSONObject(new Kopru(a).depo());
        assertEquals(1, o.length());
        assertEquals("{\"ad\":\"Yiğit\",\"ş\":\"\\n<&>\"}", o.getString("kut-kayit"));
    }

    @Test
    public void pano() {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        Kopru k = new Kopru(a);
        assertEquals("", k.pano());
        k.kopyala("KUTZ.abc");
        bosalt();
        assertEquals("KUTZ.abc", k.pano());
    }

    @Test
    public void paylas() throws Exception {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        assertTrue(new Kopru(a).paylas("../kut destan.png", "image/png", B64, "Kut!"));
        Intent s = shadowOf(a).getNextStartedActivity();
        assertEquals(Intent.ACTION_CHOOSER, s.getAction());
        Intent i = s.getParcelableExtra(Intent.EXTRA_INTENT);
        Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM);
        assertEquals("image/png", i.getType());
        assertEquals("Kut!", i.getStringExtra(Intent.EXTRA_TEXT));
        assertTrue((i.getFlags() & Intent.FLAG_GRANT_READ_URI_PERMISSION) != 0);
        PaylasProvider p = Robolectric.setupContentProvider(PaylasProvider.class, PaylasProvider.YETKI);
        assertEquals("image/png", p.getType(u));
        try (InputStream in = new android.os.ParcelFileDescriptor.AutoCloseInputStream(p.openFile(u, "r"))) { assertArrayEquals(PNG, oku(in)); }
        try { p.openFile(u, "w"); fail(); } catch (java.io.FileNotFoundException e) { /* beklenen */ }
        try { p.openFile(Uri.parse("content://" + PaylasProvider.YETKI + "/..%2F..%2Fshared_prefs%2Fkut-kayit.xml"), "r"); fail(); } catch (java.io.FileNotFoundException e) { /* beklenen */ }
        assertTrue(new Kopru(a).paylas("", "", "", "yalnız yazı"));
        assertEquals("text/plain", ((Intent) shadowOf(a).getNextStartedActivity().getParcelableExtra(Intent.EXTRA_INTENT)).getType());
    }

    @Test
    public void isi() throws Exception {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        Kopru k = (Kopru) shadowOf(web(a)).getJavascriptInterface("KutUygulama");
        a.sendStickyBroadcast(new Intent(Intent.ACTION_BATTERY_CHANGED).putExtra(android.os.BatteryManager.EXTRA_TEMPERATURE, 364).putExtra(android.os.BatteryManager.EXTRA_LEVEL, 80).putExtra(android.os.BatteryManager.EXTRA_SCALE, 100));
        if (Build.VERSION.SDK_INT >= 29) shadowOf((android.os.PowerManager) a.getSystemService(android.content.Context.POWER_SERVICE)).setCurrentThermalStatus(2);
        org.json.JSONObject o = new org.json.JSONObject(k.isi());
        assertEquals(36.4, o.getDouble("c"), 0.01);
        assertEquals(80, o.getInt("p"));
        assertEquals(0, o.getInt("s"));
        if (Build.VERSION.SDK_INT >= 29) assertEquals(2, o.getInt("d"));
        assertTrue(o.getString("m").contains("Android"));
    }

    @Test
    public void kaydet() {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        Kopru k = (Kopru) shadowOf(web(a)).getJavascriptInterface("KutUygulama");
        ShadowContentResolver r = shadowOf(a.getContentResolver());
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        if (Build.VERSION.SDK_INT < 29) {
            k.kaydet("kut.png", "image/png", B64);
            ShadowActivity.IntentForResult f = shadowOf(a).getNextStartedActivityForResult();
            assertEquals(Intent.ACTION_CREATE_DOCUMENT, f.intent.getAction());
            Uri u = Uri.parse("content://belge/1");
            r.registerOutputStream(u, o);
            shadowOf(a).receiveResult(f.intent, Activity.RESULT_OK, new Intent().setData(u));
            assertArrayEquals(PNG, o.toByteArray());
        } else {
            r.registerOutputStreamSupplier(Uri.parse("content://media/external_primary/images/media/1"), () -> o);
            k.kaydet("kut.png", "image/png", B64);
            assertArrayEquals(PNG, o.toByteArray());
            assertEquals("Pictures/Kut", r.getInsertStatements().get(0).getContentValues().getAsString("relative_path"));
        }
        bosalt();
        assertEquals(a.getString(R.string.kaydedildi), ShadowToast.getTextOfLatestToast());
    }

    @Test
    public void webViewCokerseYenidenAcilir() throws Exception {
        ActivityController<MainActivity> c = Robolectric.buildActivity(MainActivity.class).setup();
        MainActivity a = c.get();
        RenderProcessGoneDetail d = new RenderProcessGoneDetail() {
            @Override public boolean didCrash() { return false; }
            @Override public int rendererPriorityAtExit() { return 0; }
        };
        WebView w = web(a);
        assertTrue(shadowOf(w).getWebViewClient().onRenderProcessGone(w, d));
        assertNotSame(w, web(a));
        assertEquals(MainActivity.SAYFA, shadowOf(web(a)).getLastLoadedUrl());
        // arka plandayken: dönünce açılır, ikinci çökmeden sonra düşük kaliteyle
        c.pause();
        w = web(a);
        assertTrue(shadowOf(w).getWebViewClient().onRenderProcessGone(w, d));
        assertEquals(0, kutu(a).getChildCount());
        c.resume();
        assertEquals(MainActivity.SAYFA + "&q=low", shadowOf(web(a)).getLastLoadedUrl());
        for (int i = 0; i < 3; i++) { w = web(a); shadowOf(w).getWebViewClient().onRenderProcessGone(w, d); }
        assertTrue("sonsuz açma döngüsü yok", kutu(a).getChildAt(0) instanceof LinearLayout);
    }

    @Test
    public void geriTusuVeEkran() {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        a.onBackPressed();
        assertTrue(shadowOf(web(a)).getLastEvaluatedJavascript().contains("kutGeri"));
        shadowOf(web(a)).getLastEvaluatedJavascriptCallback().onReceiveValue("true");
        assertFalse(a.isFinishing());
        for (int i = 0; i < 2; i++) { assertFalse(a.isFinishing()); a.onBackPressed(); shadowOf(web(a)).getLastEvaluatedJavascriptCallback().onReceiveValue("false"); }
        assertTrue(a.isFinishing());
    }

    @Test
    public void oynarkenEkranAcikKalir() {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        int f = WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON;
        a.oyunDurumu(true);
        assertTrue((a.getWindow().getAttributes().flags & f) != 0);
        if (Build.VERSION.SDK_INT >= 29) assertEquals(1, kutu(a).getSystemGestureExclusionRects().size());
        a.oyunDurumu(false);
        assertEquals(0, a.getWindow().getAttributes().flags & f);
        if (Build.VERSION.SDK_INT >= 29) assertEquals(0, kutu(a).getSystemGestureExclusionRects().size());
        if (Build.VERSION.SDK_INT < 30) assertTrue((a.getWindow().getDecorView().getSystemUiVisibility() & View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY) != 0);
    }
}
