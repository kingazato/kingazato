package com.kut.bozkirefsanesi;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.Rect;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.util.Collections;
import java.util.List;

/**
 * Oyunun Android kabuğu. Oyun, uygulamanın içindeki dosyalardan (assets/oyun) telefonun kendi WebView'ında açılır.
 * İnternetten hiçbir şey indirilmez, dışarıya istek gönderilmez.
 * Web'de olmayan işler (kayıt aynası, paylaşma, galeriye kaydetme, pano, geri tuşu) Kopru sınıfında.
 */
public final class MainActivity extends Activity {
    static final String TAG = "Kut";
    /** Kayıtlar bu adrese bağlıdır: DEĞİŞTİRME, yoksa oyuncular kayıtlarını kaybeder. */
    /** touch: fare ya da kalem bağlı telefonda da dokunmatik düğmeler görünsün. */
    static final String SAYFA = "https://" + Dosyalar.HOST + "/oyun/index.html?touch=1";
    static final int EN_ESKI_WEBVIEW = 111; // vite derlemesinin hedefi

    private FrameLayout kutu;
    private WebView web;
    private Dosyalar dosyalar;
    private Kopru kopru;
    private boolean onde, oyunda, yenidenAc;
    private long geriAni = -10000, sonCokme = -100000;
    private int cokme;

    @Override
    protected void onCreate(Bundle durum) {
        super.onCreate(durum);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        dosyalar = new Dosyalar(getAssets());
        kopru = new Kopru(this);
        kutu = new FrameLayout(this) {
            @Override
            protected void onLayout(boolean degisti, int l, int t, int r, int b) {
                super.onLayout(degisti, l, t, r, b);
                if (degisti) kenarlar();
            }
        };
        kutu.setBackgroundColor(Color.rgb(12, 9, 6));
        setContentView(kutu);
        pencere();
        int surum = webViewSurumu();
        if (surum > 0 && surum < EN_ESKI_WEBVIEW) eskiWebView(); else oyunuAc();
    }

    // ---------------------------------------------------------------- pencere
    /** Tam ekran, çentiğin altı dahil. Klavye açılınca oyun klavyenin üstünde kalan yere sığar (kayıt kodu yapıştırma). */
    private void pencere() {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = w.getAttributes();
            lp.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                    ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            w.setAttributes(lp);
        }
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            kutu.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override
                public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
                    Insets klavye = in.getInsets(WindowInsets.Type.ime());
                    if (v.getPaddingBottom() != klavye.bottom) {
                        v.setPadding(0, 0, 0, klavye.bottom);
                        if (klavye.bottom == 0) gizle();
                    }
                    return in;
                }
            });
        }
        gizle();
    }

    private void gizle() {
        View d = getWindow().getDecorView();
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = d.getWindowInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else {
            d.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    /** Oynarken ekran kararmaz ve kenardan kaydırma "geri" sayılmaz (yürüme çubuğu kenarda). Menüde ikisi de olağan hâlinde. */
    void oyunDurumu(boolean o) {
        if (oyunda == o) return;
        oyunda = o;
        if (o) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        kenarlar();
    }

    private void kenarlar() {
        if (Build.VERSION.SDK_INT < 29 || kutu == null) return;
        List<Rect> l = oyunda ? Collections.singletonList(new Rect(0, 0, kutu.getWidth(), kutu.getHeight())) : Collections.<Rect>emptyList();
        kutu.setSystemGestureExclusionRects(l);
    }

    // ---------------------------------------------------------------- oyun
    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void oyunuAc() {
        kutu.removeAllViews();
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        try {
            web = new WebView(this);
        } catch (RuntimeException e) { // WebView kapalı ya da o an güncelleniyor
            Log.e(TAG, "WebView açılamadı", e);
            web = null;
            eskiWebView();
            return;
        }
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUseWideViewPort(true); // sayfanın kendi genişlik ayarı geçerli olsun
        s.setTextZoom(100); // telefonun büyük yazı ayarı oyun düğmelerini taşırmasın
        s.setSupportZoom(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setBackgroundColor(Color.rgb(12, 9, 6));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setDefaultFocusHighlightEnabled(false);
        web.addJavascriptInterface(kopru, "KutUygulama");
        web.setWebViewClient(new Istemci());
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR) Log.e(TAG, m.message() + " @" + m.lineNumber());
                return true;
            }
        });
        kutu.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl(cokme >= 2 ? SAYFA + "&q=low" : SAYFA);
        web.requestFocus();
    }

    private final class Istemci extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return dosyalar.ver(r.getUrl()); }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (Dosyalar.HOST.equals(u.getHost())) return false;
            if (r.hasGesture() && "https".equals(u.getScheme())) ac(new Intent(Intent.ACTION_VIEW, u));
            return true;
        }

        /** Telefon belleği boşaltmak için oyunu kapattıysa uygulama çökmez, oyun son kayıttan yeniden açılır. */
        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            Log.e(TAG, "WebView süreci bitti, çöktü mü: " + d.didCrash());
            long t = SystemClock.elapsedRealtime();
            cokme = t - sonCokme < 180000 ? cokme + 1 : 1;
            sonCokme = t;
            oyunDurumu(false);
            kutu.removeAllViews();
            v.destroy();
            if (v == web) web = null;
            if (cokme > 4) eskiWebView();
            else if (onde) yenidenAc(); else yenidenAc = true;
            return true;
        }
    }

    private void yenidenAc() {
        yenidenAc = false;
        Toast.makeText(this, R.string.yenilendi, Toast.LENGTH_LONG).show();
        oyunuAc();
    }

    // ---------------------------------------------------------------- yaşam döngüsü
    @Override
    protected void onResume() {
        super.onResume();
        onde = true;
        gizle();
        if (web != null) web.onResume(); else if (yenidenAc) yenidenAc();
    }

    @Override
    protected void onPause() {
        onde = false;
        if (web != null) web.onPause(); // sayfa "gizlendi" bilgisini alır: oyun durur ve kaydeder
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            kutu.removeAllViews();
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    @Override
    public void onWindowFocusChanged(boolean odak) {
        super.onWindowFocusChanged(odak);
        if (odak) gizle();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("window.kutGeri?kutGeri():false", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String r) { if (!"true".equals(r)) cik(); }
        });
    }

    private void cik() {
        long t = SystemClock.elapsedRealtime();
        if (t - geriAni < 2500) { finish(); return; }
        geriAni = t;
        Toast.makeText(this, R.string.cikis, Toast.LENGTH_SHORT).show();
    }

    @Override
    protected void onActivityResult(int istek, int sonuc, Intent veri) {
        super.onActivityResult(istek, sonuc, veri);
        if (istek == Kopru.DOSYA_SEC) kopru.dosyaSecildi(sonuc == RESULT_OK && veri != null ? veri.getData() : null);
    }

    boolean ac(Intent i) {
        try { startActivity(i); return true; } catch (ActivityNotFoundException e) { return false; }
    }

    // ---------------------------------------------------------------- eski WebView
    private static PackageInfo webViewPaketi() {
        try { return WebView.getCurrentWebViewPackage(); } catch (RuntimeException e) { return null; }
    }

    static int anaSurum(String ad) {
        if (ad == null) return 0;
        int n = 0, i = 0;
        for (; i < ad.length() && i < 6 && Character.isDigit(ad.charAt(i)); i++) n = n * 10 + (ad.charAt(i) - '0');
        return i == 0 ? 0 : n;
    }

    private static int webViewSurumu() {
        PackageInfo p = webViewPaketi();
        return p == null ? 0 : anaSurum(p.versionName);
    }

    private void eskiWebView() {
        kutu.removeAllViews();
        float dp = getResources().getDisplayMetrics().density;
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setGravity(Gravity.CENTER);
        l.setPadding((int) (48 * dp), (int) (16 * dp), (int) (48 * dp), (int) (16 * dp));
        TextView b = new TextView(this), m = new TextView(this);
        b.setText(R.string.eski_baslik);
        b.setTextSize(24);
        b.setTextColor(Color.rgb(227, 185, 92));
        b.setGravity(Gravity.CENTER);
        m.setText(R.string.eski_metin);
        m.setTextSize(16);
        m.setTextColor(Color.rgb(231, 216, 184));
        m.setGravity(Gravity.CENTER);
        m.setPadding(0, (int) (10 * dp), 0, (int) (14 * dp));
        l.addView(b);
        l.addView(m);
        Button g = new Button(this), d = new Button(this);
        g.setText(R.string.eski_ac);
        g.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                PackageInfo p = webViewPaketi();
                String id = p == null ? "com.google.android.webview" : p.packageName;
                if (!ac(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + id))))
                    ac(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + id)));
            }
        });
        d.setText(R.string.eski_dene);
        d.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { cokme = 0; oyunuAc(); }
        });
        l.addView(g);
        l.addView(d);
        kutu.addView(l, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }
}
