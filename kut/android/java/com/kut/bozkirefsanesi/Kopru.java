package com.kut.bozkirefsanesi;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipDescription;
import android.content.ClipboardManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Environment;
import android.os.PowerManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.widget.Toast;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Map;

/** Oyunun (web/uygulama.js) çağırdığı telefon işlevleri. Yöntemler WebView'ın kendi iş parçacığında çalışır. */
final class Kopru {
    static final int DOSYA_SEC = 7;
    private final MainActivity a;
    private final SharedPreferences depo;
    private byte[] bekleyen;

    Kopru(MainActivity a) {
        this.a = a;
        depo = a.getSharedPreferences("kut-kayit", Context.MODE_PRIVATE);
    }

    // ---- kayıt aynası: oyunun yazdığı her değer burada da durur (WebView deposu diske geç yazılır, temizlenebilir)
    @JavascriptInterface
    public String depo() {
        JSONObject o = new JSONObject();
        try {
            for (Map.Entry<String, ?> e : depo.getAll().entrySet()) if (e.getValue() instanceof String) o.put(e.getKey(), e.getValue());
        } catch (JSONException e) { Log.e(MainActivity.TAG, "depo okunamadı", e); }
        return o.toString();
    }

    @JavascriptInterface
    public void yaz(String k, String v) { if (k != null && v != null) depo.edit().putString(k, v).apply(); }

    @JavascriptInterface
    public void sil(String k) { if (k != null) depo.edit().remove(k).apply(); }

    // ---- pano
    @JavascriptInterface
    public void kopyala(final String t) {
        a.runOnUiThread(new Runnable() {
            @Override
            public void run() { ((ClipboardManager) a.getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Kut", t)); }
        });
    }

    @JavascriptInterface
    public String pano() {
        ClipboardManager m = (ClipboardManager) a.getSystemService(Context.CLIPBOARD_SERVICE);
        ClipData c = m.getPrimaryClip();
        if (c == null || c.getItemCount() == 0) return "";
        CharSequence t = c.getItemAt(0).coerceToText(a);
        return t == null ? "" : t.toString();
    }

    // ---- durum
    @JavascriptInterface
    public void durum(final boolean oyunda) {
        a.runOnUiThread(new Runnable() {
            @Override
            public void run() { a.oyunDurumu(oyunda); }
        });
    }

    // ---- hız ve ısı günlüğü (Ayarlar): pil sıcaklığı ve telefonun ısınma durumu. İzin gerekmez, telefondan çıkmaz.
    @JavascriptInterface
    public String isi() {
        JSONObject o = new JSONObject();
        try {
            Intent i = a.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            if (i != null) {
                o.put("c", i.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) / 10.0);
                o.put("p", 100 * i.getIntExtra(BatteryManager.EXTRA_LEVEL, 0) / Math.max(1, i.getIntExtra(BatteryManager.EXTRA_SCALE, 100)));
                o.put("s", i.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0 ? 1 : 0);
            }
            if (Build.VERSION.SDK_INT >= 29) o.put("d", ((PowerManager) a.getSystemService(Context.POWER_SERVICE)).getCurrentThermalStatus());
            o.put("m", Build.MANUFACTURER + " " + Build.MODEL + ", Android " + Build.VERSION.RELEASE);
        } catch (JSONException | RuntimeException e) { Log.e(MainActivity.TAG, "ısı okunamadı", e); }
        return o.toString();
    }

    // ---- paylaşma ve kaydetme
    @JavascriptInterface
    public boolean paylas(String ad, String tur, String b64, String metin) {
        Intent i = new Intent(Intent.ACTION_SEND);
        if (metin != null && !metin.isEmpty()) i.putExtra(Intent.EXTRA_TEXT, metin);
        if (b64 == null || b64.isEmpty()) i.setType(ClipDescription.MIMETYPE_TEXT_PLAIN);
        else {
            try {
                File f = PaylasProvider.dosya(a, ad);
                try (FileOutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(b64, Base64.DEFAULT)); }
                Uri u = PaylasProvider.adres(f);
                i.setType(tur);
                i.putExtra(Intent.EXTRA_STREAM, u);
                i.setClipData(ClipData.newRawUri(ad, u));
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            } catch (IOException | IllegalArgumentException e) {
                Log.e(MainActivity.TAG, "paylaşılamadı", e);
                return false;
            }
        }
        return a.ac(Intent.createChooser(i, a.getString(R.string.paylas)));
    }

    @JavascriptInterface
    public void kaydet(String ad, String tur, String b64) {
        byte[] v;
        try { v = Base64.decode(b64, Base64.DEFAULT); } catch (IllegalArgumentException e) { bildir(false); return; }
        if (Build.VERSION.SDK_INT >= 29) { bildir(galeriye(ad, tur, v)); return; }
        bekleyen = v; // Android 8-9: izin istemeden, oyuncunun seçtiği yere
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(tur).putExtra(Intent.EXTRA_TITLE, ad);
        try { a.startActivityForResult(i, DOSYA_SEC); } catch (ActivityNotFoundException e) { bekleyen = null; bildir(false); }
    }

    private boolean galeriye(String ad, String tur, byte[] v) {
        ContentResolver r = a.getContentResolver();
        ContentValues d = new ContentValues();
        d.put(MediaStore.MediaColumns.DISPLAY_NAME, ad);
        d.put(MediaStore.MediaColumns.MIME_TYPE, tur);
        d.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Kut");
        d.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri u = null;
        try {
            u = r.insert(MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), d);
            if (u == null || !doldur(u, v)) throw new IOException("yazılamadı");
            d.clear();
            d.put(MediaStore.MediaColumns.IS_PENDING, 0);
            r.update(u, d, null, null);
            return true;
        } catch (IOException | RuntimeException e) {
            Log.e(MainActivity.TAG, "galeriye yazılamadı", e);
            if (u != null) try { r.delete(u, null, null); } catch (RuntimeException e2) { /* yarım kalan kayıt zaten görünmez */ }
            return false;
        }
    }

    private boolean doldur(Uri u, byte[] v) throws IOException {
        try (OutputStream o = a.getContentResolver().openOutputStream(u)) {
            if (o == null) return false;
            o.write(v);
            return true;
        }
    }

    void dosyaSecildi(Uri u) {
        byte[] v = bekleyen;
        bekleyen = null;
        if (u == null || v == null) return; // vazgeçti
        boolean ok = false;
        try { ok = doldur(u, v); } catch (IOException | RuntimeException e) { Log.e(MainActivity.TAG, "yazılamadı", e); }
        bildir(ok);
    }

    private void bildir(final boolean ok) {
        a.runOnUiThread(new Runnable() {
            @Override
            public void run() { Toast.makeText(a, ok ? R.string.kaydedildi : R.string.kaydedilemedi, Toast.LENGTH_LONG).show(); }
        });
    }
}
